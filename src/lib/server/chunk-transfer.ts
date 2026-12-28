import { mkdir, writeFile, readdir, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createReadStream } from 'node:fs';
import { Readable } from 'node:stream';
import type { ConflictChoice } from '../upload-conflict';

const ROOT = join(tmpdir(), 'cloud-uploads');

export interface ChunkTransfer {
	transferId: string;
	owner: string; // login that started the transfer; others get 409 (init) / 403 (chunk)
	destPath: string;
	filename: string;
	size: number;
	totalChunks: number;
	createdAt: number;
	lastActivity: number;
	dir: string;
	conflict: ConflictChoice; // what to do when the target name already exists
	finalizing: boolean; // claimed by the first finalize attempt
	done: boolean; // file written to WebDAV; chunk dir already removed
}

const transfers = new Map<string, ChunkTransfer>();

/** The client-supplied id names a directory that is later rm -rf'd, so only hex gets through. */
export function isValidTransferId(id: unknown): id is string {
	return typeof id === 'string' && /^[0-9a-f]{8,64}$/.test(id);
}

/**
 * Idempotent per owner: an existing entry for the same login is returned as-is
 * (resume), a finished transfer is recreated fresh (re-upload), and another
 * login's id is refused with null so the caller can answer 409.
 * The map slot is claimed before the mkdir await — the single-threaded event
 * loop makes that check-and-set atomic, so two concurrent first inits end with
 * one record (and one chunk dir) instead of the later write silently winning.
 */
export async function createChunkTransfer(meta: {
	transferId: string;
	owner: string;
	destPath: string;
	filename: string;
	size: number;
	totalChunks: number;
	conflict: ConflictChoice;
}): Promise<ChunkTransfer | null> {
	const existing = transfers.get(meta.transferId);
	if (existing) {
		if (existing.owner !== meta.owner) return null;
		if (!existing.done) {
			existing.lastActivity = Date.now(); // init/resume counts as activity
			await mkdir(existing.dir, { recursive: true }); // the folder may have gone missing
			return existing;
		}
	}

	const dir = join(ROOT, meta.transferId);
	const now = Date.now();
	const transfer: ChunkTransfer = {
		...meta,
		createdAt: now,
		lastActivity: now,
		dir,
		finalizing: false,
		done: false
	};
	transfers.set(meta.transferId, transfer);
	try {
		await mkdir(dir, { recursive: true });
	} catch (e) {
		transfers.delete(meta.transferId); // never keep a record without its chunk dir
		throw e;
	}
	return transfer;
}

export function getTransfer(id: string) {
	return transfers.get(id);
}

/** A chunk PUT may only be written by the login that started the transfer. */
export function canWriteChunk(t: ChunkTransfer, login: string | undefined): boolean {
	return t.owner === login;
}

// for resume: which chunk indices are already on disk
export async function receivedChunks(t: ChunkTransfer): Promise<number[]> {
	if (!existsSync(t.dir)) return [];
	const files = await readdir(t.dir);
	return files
		.filter((f) => f.startsWith('chunk.'))
		.map((f) => Number(f.slice('chunk.'.length)))
		.filter((n) => Number.isInteger(n))
		.sort((a, b) => a - b);
}

export async function writeChunk(t: ChunkTransfer, index: number, data: Buffer) {
	// reject garbage indices: an out-of-range chunk.N would inflate the count
	// isComplete relies on and corrupt assembly.
	if (!Number.isInteger(index) || index < 0 || index >= t.totalChunks) {
		throw new Error(`chunk index ${index} out of range [0, ${t.totalChunks})`);
	}
	await writeFile(join(t.dir, `chunk.${index}`), data);
	t.lastActivity = Date.now();
}

export async function isComplete(t: ChunkTransfer): Promise<boolean> {
	const got = await receivedChunks(t); // sorted ascending, one entry per index on disk
	if (got.length !== t.totalChunks) return false;
	for (let i = 0; i < t.totalChunks; i++) {
		if (got[i] !== i) return false; // a hole at i, even if the count happens to match
	}
	return true;
}

// stream chunk.0..chunk.{n-1} in order, reading directly off disk —
// no combined file is ever written; bytes flow straight through to the caller.
export function streamChunksInOrder(t: ChunkTransfer): Readable {
	async function* chunks() {
		for (let i = 0; i < t.totalChunks; i++) {
			for await (const piece of createReadStream(join(t.dir, `chunk.${i}`))) {
				yield piece;
			}
		}
	}
	// Readable.from defaults to objectMode: true even when the generator yields
	// Buffers — that breaks fetch's handling of the stream as a binary body, so
	// force it off explicitly.
	return Readable.from(chunks(), { objectMode: false });
}

// claim the exclusive right to finalize; sync check-and-set is atomic under
// Node's single-threaded event loop, so two concurrent "last chunk" requests
// can't both write.
export function claimFinalize(t: ChunkTransfer): boolean {
	if (t.finalizing) return false;
	t.finalizing = true;
	return true;
}

// release the claim after a failed save; the save ending counts as activity so a
// retry does not race cleanup and lose the chunks.
export function releaseFinalize(t: ChunkTransfer) {
	t.finalizing = false;
	t.lastActivity = Date.now();
}

// mark finalized: free the chunk files from disk but KEEP a lightweight record,
// so a retried last chunk (whose success response was lost in transit) gets
// answered with finalized:true instead of a confusing 404.
export async function markDone(t: ChunkTransfer) {
	t.done = true;
	t.lastActivity = Date.now();
	await rm(t.dir, { recursive: true, force: true }).catch(() => {});
}

export async function cleanupStaleTransfers() {
	const cutoff = Date.now() - 30 * 60 * 1000; // 30 min since last activity
	for (const [id, t] of transfers) {
		if (t.finalizing && !t.done) continue; // never drop a file being saved to storage
		if (t.lastActivity < cutoff) {
			transfers.delete(id);
			await rm(t.dir, { recursive: true, force: true }).catch(() => {});
		}
	}
}
