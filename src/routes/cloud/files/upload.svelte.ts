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

	async start(destPath: string, files: FileList, login: string, useRelativePaths = false) {
		const uploadId = this.generateUUID(); // ephemeral, SSE-only — not the transferId
		// open SSE before init so no progress event is missed; the server creates the session on demand
		const es = new EventSource(`/cloud/files/upload-progress?id=${uploadId}`);
		try {
			await this.run(uploadId, es, destPath, files, login, useRelativePaths);
		} catch (e) {
			// callers fire this off without awaiting it — an uncaught throw here would
			// otherwise vanish as an unhandled rejection and leave the UI stuck "uploading"
			this.phase = 'error';
			this.error = e instanceof Error ? e.message : 'Upload failed';
			es.close();
		}
	}

	private async run(
		uploadId: string,
		es: EventSource,
		destPath: string,
		files: FileList,
		login: string,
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
			const file = fileList[f];
			const filename = useRelativePaths ? file.webkitRelativePath || file.name : file.name;
			this.phase = 'uploading';
			this.uploadingFilename = filename;
			this.uploadingIndex = f + 1;
			this.percent = 0;

			// the login is part of the hash so two users never derive the same transferId
			const transferId = await computeTransferId(login, destPath, filename, file.size, file.lastModified);
			const total = totalChunks(file.size);

			// idempotent init → which chunks the server already has (e.g. from a retry)
			const initRes = await fetch('/cloud/files/upload/init', {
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
				})
			});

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

				if (this.paused) {
					await new Promise<void>((resolve) => (this.pauseResolve = resolve));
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
