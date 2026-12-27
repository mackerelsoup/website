import { computeTransferId, totalChunks, CHUNK_SIZE } from '$lib/upload-constants';
import type { UploadEvent } from '$lib/server/upload-state';
import { type ConflictChoice } from '$lib/upload-conflict';

export type FileState = 'waiting' | 'sending' | 'saving' | 'done' | 'skipped' | 'failed';

export interface UploadFile {
	name: string;
	/** 0 to 1: how much of it the server has. */
	sent: number;
	state: FileState;
	/** Why it failed. */
	problem: string;
	file: File;
}

const MAX_ATTEMPTS = 3;
/** Longest the server may stay silent while it saves a file. */
const SILENCE = 120_000;

/** Ends the file being sent without counting as a failure. */
class Stopped extends Error {}

/**
 * Sends files one after another in CHUNK_SIZE pieces. A file that fails stays in the list for a
 * retry and does not hold up the others. Each file is its own upload to the server, which reports
 * over SSE whether it was saved. All fields are reactive.
 */
export class UploadManager {
	files = $state<UploadFile[]>([]);
	/** Folder the files go into. */
	dest = $state('');
	paused = $state(false);
	speed = $state(0); // smoothed bytes/s, 0 until a chunk has been timed

	/** Files that are neither saved nor failed. */
	readonly left = $derived(
		this.files.filter((f) => !['done', 'skipped', 'failed'].includes(f.state)).length
	);
	/** Files left out because their name was taken. */
	readonly skipped = $derived(this.files.filter((f) => f.state === 'skipped').length);
	readonly failed = $derived(this.files.filter((f) => f.state === 'failed').length);
	readonly percent = $derived(
		this.files.length
			? Math.round((100 * this.files.reduce((n, f) => n + f.sent, 0)) / this.files.length)
			: 0
	);
	/** Seconds, null while unknown. */
	readonly eta = $derived(
		this.speed
			? this.files.reduce(
					(n, f) => n + (f.state === 'failed' ? 0 : f.file.size * (1 - f.sent)),
					0
				) / this.speed
			: null
	);

	/** Called when nothing is left to send; `saved` and `skipped` count since the last call. */
	onsettled: ((saved: number, failed: number, skipped: number) => void) | null = null;

	private controller = new AbortController();
	private wake: (() => void) | null = null;
	private running = false;
	private saved = 0;
	private passed = 0; // skipped since the last onsettled
	private login = '';
	private conflict: ConflictChoice = 'skip';

	/** `login` is whoever uploads, so that two people never share an upload on the server. */
	start(dest: string, files: File[], login: string, conflict: ConflictChoice = 'skip') {
		if (this.left) return;
		this.dest = dest;
		this.login = login;
		this.conflict = conflict;
		this.files = files.map((file) => ({
			name: file.webkitRelativePath || file.name,
			sent: 0,
			state: 'waiting' as const,
			problem: '',
			file
		}));
		this.run();
	}

	retry(f: UploadFile) {
		f.state = 'waiting';
		f.sent = 0;
		f.problem = '';
		this.run();
	}

	pause() {
		this.paused = true;
		this.controller.abort();
	}

	resume() {
		this.paused = false;
		this.controller = new AbortController();
		this.wake?.();
		this.wake = null;
	}

	/** Drop everything that is not saved yet. What was saved stays. */
	stop() {
		const saved = this.saved;
		this.saved = 0;
		this.passed = 0;
		this.files = [];
		this.speed = 0;
		this.resumeWith(new AbortController());
		if (saved) this.onsettled?.(saved, 0, 0);
	}

	private resumeWith(next: AbortController) {
		const old = this.controller;
		this.controller = next;
		this.paused = false;
		old.abort();
		this.wake?.();
		this.wake = null;
	}

	private async run() {
		if (this.running) return;
		this.running = true;
		for (;;) {
			// read again every time: stopping and starting anew replaces the list
			const f = this.files.find((x) => x.state === 'waiting');
			if (!f) break;
			f.state = 'sending';
			try {
				const skipped = await this.send(f);
				f.sent = 1;
				f.state = skipped ? 'skipped' : 'done';
				if (skipped) this.passed++;
				else this.saved++;
			} catch (e) {
				if (e instanceof Stopped) continue;
				f.state = 'failed';
				f.problem = e instanceof Error ? e.message : 'Upload failed';
			}
		}
		this.running = false;
		this.speed = 0;
		const { saved, failed, passed } = this;
		this.saved = 0;
		this.passed = 0;
		if (!failed) this.files = [];
		if (saved || failed || passed) this.onsettled?.(saved, failed, passed);
	}

	/** Whether `f` still belongs to the upload on screen. */
	private check(f: UploadFile) {
		if (!this.files.includes(f)) throw new Stopped();
	}

	/** Resolves to whether the server skipped it because the name was taken. */
	private async send(f: UploadFile): Promise<boolean> {
		const { file, name } = f;
		const { dest } = this;
		const uploadId = uuid();
		const events = new EventSource(`/cloud/files/upload-progress?id=${uploadId}`);
		let heard = Date.now();
		let skipped = false;
		let settle: (problem: string) => void;
		const saved = new Promise<string>((r) => (settle = r));
		events.onmessage = (e) => {
			heard = Date.now();
			const event: UploadEvent = JSON.parse(e.data);
			if (event.type === 'saving') f.state = 'saving';
			else {
				// closed here, or EventSource would connect again and replay everything
				events.close();
				skipped = event.type === 'complete' && !!event.skipped;
				settle(event.type === 'error' ? 'It could not be saved' : '');
			}
		};
		try {
			const { size, lastModified } = file;
			const transferId = await computeTransferId(this.login, dest, name, size, lastModified);
			const total = totalChunks(file.size);
			// tells which chunks the server already has, for example from before a stop
			const init = await fetch('/cloud/files/upload/init', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					uploadId,
					transferId,
					destPath: dest,
					filename: name,
					size: file.size,
					totalChunks: total,
					fileIndex: 0,
					totalFiles: 1,
					conflict: this.conflict
				})
			}).catch(() => null);
			this.check(f);
			if (!init) throw new Error('The server could not be reached');
			if (init.status === 403) throw new Error('No permission to add files here');
			if (!init.ok) throw new Error('The server refused it');

			const { done, received }: { done: boolean; received: number[] } = await init.json();
			const have = new Set(received);
			if (!done) {
				f.sent = have.size / total;
				for (let i = 0; i < total; i++) {
					if (have.has(i)) continue;
					await this.chunk(f, i, { transferId, uploadId });
					have.add(i);
					f.sent = have.size / total;
				}
			}
			f.state = 'saving';
			heard = Date.now();
			const silent = setInterval(() => {
				if (Date.now() - heard > SILENCE) settle('The server did not say whether it was saved');
				if (!this.files.includes(f)) settle('');
			}, 1000);
			const problem = await saved;
			clearInterval(silent);
			this.check(f);
			if (problem) throw new Error(problem);
			return skipped;
		} finally {
			events.close();
		}
	}

	private async chunk(f: UploadFile, i: number, ids: { transferId: string; uploadId: string }) {
		const blob = f.file.slice(i * CHUNK_SIZE, (i + 1) * CHUNK_SIZE);
		const query = new URLSearchParams({
			...ids,
			index: String(i),
			fileIndex: '0',
			totalFiles: '1'
		});
		for (let attempt = 1; ; attempt++) {
			while (this.paused) await new Promise<void>((resolve) => (this.wake = resolve));
			this.check(f);
			const started = performance.now();
			try {
				const res = await fetch(`/cloud/files/upload/chunk?${query}`, {
					method: 'PUT',
					body: blob,
					signal: this.controller.signal,
					headers: { 'Content-Type': 'application/octet-stream' }
				});
				if (!res.ok) throw new Error(`HTTP ${res.status}`);
				const seconds = (performance.now() - started) / 1000;
				if (seconds > 0 && blob.size) {
					const now = blob.size / seconds;
					this.speed = this.speed ? this.speed * 0.7 + now * 0.3 : now;
				}
				return;
			} catch {
				this.check(f);
				// a pause aborts the request; that is not an attempt
				if (this.paused) attempt--;
				else if (attempt >= MAX_ATTEMPTS) throw new Error('The connection failed');
				else await new Promise((r) => setTimeout(r, 500 * attempt));
			}
		}
	}
}

function uuid(): string {
	if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
		return crypto.randomUUID();
	}
	// randomUUID needs https, and this site may be served without it
	return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
		const r = (Math.random() * 16) | 0;
		const v = c === 'x' ? r : (r & 0x3) | 0x8;
		return v.toString(16);
	});
}

/** One queue for the whole site, so an upload carries on while moving between pages. */
export const uploads = new UploadManager();
