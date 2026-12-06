import { tick } from 'svelte';
import { invalidateAll } from '$app/navigation';
import { computeTransferId, totalChunks, CHUNK_SIZE } from '$lib/upload-constants';

export type UploadPhase = 'idle' | 'uploading' | 'saving' | 'done' | 'error';

/**
 * Drives the chunked upload flow for the files page: sends each file in
 * CHUNK_SIZE pieces, retries failed chunks, and listens over SSE for the
 * server's save progress. All fields are reactive ($state) so the page
 * template can bind to them directly, e.g. `upload.phase`, `upload.percent`.
 */
export class UploadManager {
	phase = $state<UploadPhase>('idle');
	error = $state('');

	// "uploading" phase — client-driven, chunk-by-chunk progress
	percent = $state(0);
	uploadingFilename = $state('');
	uploadingIndex = $state(0);
	uploadingTotal = $state(0);
	speed = $state(0); // smoothed bytes/s, 0 until a chunk has been timed
	eta = $state<number | null>(null); // seconds, null while unknown
	private totalBytes = 0;
	private doneBytes = 0;

	// "saving" phase — server-driven, reported over SSE once all chunks land
	savingFilename = $state('');
	savingWritten = $state(0);
	savingTotal = $state(0);

	//"paused" phase
	controller = new AbortController();
	paused = $state(false);
	private pauseResolve: (() => void) | null = null;

	// batch identity and lifecycle — es/uploadId are live only while an upload runs
	private es: EventSource | null = null;
	private uploadId: string | null = null;
	// cancellation is per run: every start() mints a fresh object and cancel()
	// marks the active one stopped, so a cancelled run can never be revived by a
	// quick restart resetting a flag it shared with the old run
	private runState: { stopped: boolean } | null = null;

	get running(): boolean {
		return this.phase === 'uploading' || this.phase === 'saving';
	}

	dismissError() {
		this.phase = 'idle';
	}

	pause() {
		this.paused = true;
		this.controller.abort();
	}

	resume() {
		this.paused = false;
		this.controller = new AbortController();
		this.pauseResolve?.();
		this.pauseResolve = null;
	}

	cancel() {
		if (!this.running) return;
		if (this.runState) this.runState.stopped = true;
		this.runState = null;
		this.controller.abort();
		this.controller = new AbortController(); // re-arm for the next upload
		this.es?.close();
		this.es = null;
		const uploadId = this.uploadId;
		this.uploadId = null;
		this.paused = false;
		this.pauseResolve?.();
		this.pauseResolve = null;
		this.phase = 'idle';
		if (uploadId) {
			// fire and forget: the server deletes the batch's chunk dirs and ends its SSE session
			fetch('/cloud/files/upload/cancel', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ uploadId })
			}).catch(() => {});
		}
	}

	generateUUID(): string {
		if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
			return crypto.randomUUID();
		}
		//bc its not fuck ass https
		return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
			const r = (Math.random() * 16) | 0;
			const v = c === 'x' ? r : (r & 0x3) | 0x8;
			return v.toString(16);
		});
	}

	async start(destPath: string, files: FileList, useRelativePaths = false) {
		// one upload at a time — every entry point (keys, toolbar, drop) funnels through here
		if (this.phase !== 'idle' && this.phase !== 'error') return;
		const runState = { stopped: false };
		this.runState = runState;
		this.paused = false;
		const uploadId = this.generateUUID(); // ephemeral, SSE-only — not the transferId
		this.uploadId = uploadId;
		// open SSE before init so no progress event is missed; the server creates the session on demand
		const es = new EventSource(`/cloud/files/upload-progress?id=${uploadId}`);
		this.es = es;
		try {
			await this.run(runState, uploadId, es, destPath, files, useRelativePaths);
		} catch (e) {
			// callers fire this off without awaiting it — an uncaught throw here would
			// otherwise vanish as an unhandled rejection and leave the UI stuck "uploading"
			if (!runState.stopped) {
				this.phase = 'error';
				this.error = e instanceof Error ? e.message : 'Upload failed';
			}
			es.close();
		} finally {
			if (this.es === es) this.es = null;
			if (this.uploadId === uploadId) this.uploadId = null;
		}
	}

	private async run(
		runState: { stopped: boolean },
		uploadId: string,
		es: EventSource,
		destPath: string,
		files: FileList,
		useRelativePaths: boolean
	) {
		const fileList = [...files];
		this.totalBytes = fileList.reduce((sum, f) => sum + f.size, 0);
		this.doneBytes = 0;
		this.speed = 0;
		this.eta = null;

		es.onmessage = (e) => {
			const ev = JSON.parse(e.data);
			if (ev.type === 'error') {
				this.phase = 'error';
				this.error = ev.message;
				es.close();
				return;
			} else if (ev.type === 'saving') {
				this.phase = 'saving';
				this.savingFilename = ev.filename;
				this.savingWritten = ev.written;
				this.savingTotal = ev.total;
			}
			else if (ev.type === 'complete') {
				// close as soon as the server signals completion — waiting for drainQueue's
				// animation delay leaves the connection open after the server ends the stream,
				// which makes EventSource auto-reconnect and replay the whole event history
				this.phase = 'done';
					es.close();
					setTimeout(() => {
						this.phase = 'idle';
						invalidateAll();
					}, 1200);
			}
		};

		this.phase = 'uploading';
		await tick();

		this.uploadingTotal = fileList.length;

		for (let f = 0; f < fileList.length; f++) {
			if (runState.stopped) return; // cancelled between files
			const file = fileList[f];
			const filename = useRelativePaths ? file.webkitRelativePath || file.name : file.name;
			this.phase = 'uploading';
			this.uploadingFilename = filename;
			this.uploadingIndex = f + 1;
			this.percent = 0;

			const transferId = await computeTransferId(destPath, filename, file.size, file.lastModified);
			const total = totalChunks(file.size);

			// idempotent init → which chunks the server already has (e.g. from a retry);
			// carries the abort signal so a cancel or pause during the request bites at once
			let initRes: Response;
			for (;;) {
				if (runState.stopped) return; // cancelled before sending init
				try {
					initRes = await fetch('/cloud/files/upload/init', {
						method: 'POST',
						headers: { 'Content-Type': 'application/json' },
						body: JSON.stringify({
							uploadId,
							transferId,
							destPath,
							filename,
							size: file.size,
							totalChunks: total,
							fileIndex: f,
							totalFiles: fileList.length
						}),
						signal: this.controller.signal
					});
					break;
				} catch (e) {
					if (e instanceof DOMException && e.name === 'AbortError') {
						if (runState.stopped) return; // cancelled mid-init: the server side is
						// covered by the batch tombstone, so no chunk dir can survive either
						if (this.paused) {
							await new Promise<void>((resolve) => (this.pauseResolve = resolve));
							continue; // paused, not cancelled — send init again after resume
						}
					}
					throw e;
				}
			}
			if (runState.stopped) return; // cancelled while init was in flight

			if (!initRes.ok) {
				this.phase = 'error';
				this.error = `Upload failed: could not start ${filename} (HTTP ${initRes.status})`;
				es.close();
				return;
			}

			const init = await initRes.json();
			if (init.done) {
				// server already had every chunk and finalized this file — nothing to send
				this.percent = 100;
				this.doneBytes += file.size;
				continue;
			}

			const have = new Set<number>(init.received);
			let confirmed = have.size;
			this.doneBytes += Math.min(file.size, have.size * CHUNK_SIZE);
			this.percent = Math.round((confirmed / total) * 100);

			const MAX_ATTEMPTS = 3;
			for (let i = 0; i < total; i++) {
				if (runState.stopped) return; // cancelled between chunks
				if (have.has(i)) continue;
				const blob = file.slice(i * CHUNK_SIZE, (i + 1) * CHUNK_SIZE);
				const params = new URLSearchParams({
					transferId,
					index: String(i),
					uploadId,
					fileIndex: String(f),
					totalFiles: String(fileList.length)
				});

				const startedAt = performance.now();
				let sent = false;
				for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
					if (runState.stopped) return; // cancelled during a retry backoff
					try {
						const res = await fetch(`/cloud/files/upload/chunk?${params}`, {
							method: 'PUT',
							body: blob,
							signal: this.controller.signal,
							headers: { 'Content-Type': 'application/octet-stream' }
						});
						if (!res.ok) throw new Error(`HTTP ${res.status}`);
						sent = true;
						break;
					} catch (e) {
						if (e instanceof DOMException && e.name === 'AbortError') {
							break; //dont' retry, an intentional pause and caught with the use of the abort controller
						}
						if (attempt < MAX_ATTEMPTS) await new Promise((r) => setTimeout(r, 500 * attempt));
					}
				}

				if (runState.stopped) return; // cancelled mid-chunk: the abort above must not surface as an error
				if (this.paused) {
					await new Promise<void>((resolve) => (this.pauseResolve = resolve));
					if (runState.stopped) return; // cancelled while paused
					--i; //roll back the particular chunk
					continue;
				}

				if (!sent) {
					// don't silently drop the chunk and leave a half-written file — surface it
					this.phase = 'error';
					this.error = `Upload failed: chunk ${i + 1}/${total} of ${filename}`;
					es.close();
					return; // abort the whole upload
				}

				confirmed++;
				this.doneBytes += blob.size;
				const seconds = (performance.now() - startedAt) / 1000;
				if (seconds > 0) {
					const instant = blob.size / seconds;
					this.speed = this.speed ? this.speed * 0.7 + instant * 0.3 : instant;
					this.eta = (this.totalBytes - this.doneBytes) / this.speed;
				}
				this.percent = Math.round((confirmed / total) * 100);
			}
		}
	}
}
