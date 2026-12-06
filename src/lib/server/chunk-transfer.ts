import { mkdir, writeFile, readdir, rm } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createReadStream } from 'node:fs'
import { Readable } from 'node:stream'

const ROOT = join(tmpdir(), 'cloud-uploads')

export interface ChunkTransfer {
	transferId: string
	uploadId: string      // batch the transfer belongs to; groups it for SSE and cancel
	destPath: string
	filename: string
	size: number
	totalChunks: number
	createdAt: number
	dir: string
	finalizing: boolean   // claimed by the first finalize attempt
	done: boolean         // file written to WebDAV; chunk dir already removed
}

const transfers = new Map<string, ChunkTransfer>()

// cancelled upload batches (uploadId → when): stops an init that was still in
// flight when the cancel swept the batch from registering a transfer — and its
// chunk dir — behind the sweep. Batch ids are never reused (the client mints a
// fresh one per run), so entries are pure garbage once expired.
const cancelledBatches = new Map<string, number>()

/** Pure: what an init must do when its batch was cancelled while the request was
 * in flight. `cancelledAt` is the batch's tombstone timestamp (undefined = batch
 * alive); `madeDir` says a fresh chunk dir was already created for this init and
 * must be removed again on refusal. */
export function initCancelVerdict(
	cancelledAt: number | undefined,
	madeDir: boolean
): { refuse: boolean; removeDir: boolean } {
	const refuse = cancelledAt !== undefined
	return { refuse, removeDir: refuse && madeDir }
}

/** The client-supplied id names a directory that is later rm -rf'd, so only hex gets through. */
export function isValidTransferId(id: unknown): id is string {
	return typeof id === 'string' && /^[0-9a-f]{8,64}$/.test(id)
}

// idempotent: returns existing entry if transferId already seen; null when the
// batch was cancelled and nothing may be (re)registered for it
export async function createChunkTransfer(meta: {
	uploadId: string
	transferId: string; destPath: string; filename: string
	size: number; totalChunks: number
}): Promise<ChunkTransfer | null> {
	// sync check next to the registration below: Node's single-threaded event loop
	// makes the pair atomic against the cancel handler's equally sync tombstone,
	// so an init either runs entirely before the cancel (which then sweeps it) or
	// sees the tombstone here
	if (initCancelVerdict(cancelledBatches.get(meta.uploadId), false).refuse) return null

	const existing = transfers.get(meta.transferId)
	if (existing && !existing.done) {
		if (existing.destPath === meta.destPath && existing.filename === meta.filename) {
			existing.uploadId = meta.uploadId
		}
		return existing
	}

	const dir = join(ROOT, meta.transferId)
	await mkdir(dir, { recursive: true })

	// re-check after the mkdir await — the cancel may have tombstoned the batch in
	// between; the fresh dir only goes if no other init registered the same
	// transferId meanwhile (it would then own the dir)
	const verdict = initCancelVerdict(cancelledBatches.get(meta.uploadId), true)
	if (verdict.refuse) {
		if (verdict.removeDir && !transfers.has(meta.transferId)) {
			await rm(dir, { recursive: true, force: true }).catch(() => {})
		}
		return null
	}

	const transfer: ChunkTransfer = { ...meta, createdAt: Date.now(), dir, finalizing: false, done: false }
	transfers.set(meta.transferId, transfer)
	return transfer
}

export function getTransfer(id: string) {
	return transfers.get(id)
}

// for resume: which chunk indices are already on disk
export async function receivedChunks(t: ChunkTransfer): Promise<number[]> {
	if (!existsSync(t.dir)) return []
	const files = await readdir(t.dir)
	return files
		.filter((f) => f.startsWith('chunk.'))
		.map((f) => Number(f.slice('chunk.'.length)))
		.filter((n) => Number.isInteger(n))
		.sort((a, b) => a - b)
}

export async function writeChunk(t: ChunkTransfer, index: number, data: Buffer) {
	// reject garbage indices: an out-of-range chunk.N would inflate the count
	// isComplete relies on and corrupt assembly.
	if (!Number.isInteger(index) || index < 0 || index >= t.totalChunks) {
		throw new Error(`chunk index ${index} out of range [0, ${t.totalChunks})`)
	}
	await writeFile(join(t.dir, `chunk.${index}`), data)
}

export async function isComplete(t: ChunkTransfer): Promise<boolean> {
	const got = await receivedChunks(t) // sorted ascending, one entry per index on disk
	if (got.length !== t.totalChunks) return false
	for (let i = 0; i < t.totalChunks; i++) {
		if (got[i] !== i) return false // a hole at i, even if the count happens to match
	}
	return true
}

// stream chunk.0..chunk.{n-1} in order, reading directly off disk —
// no combined file is ever written; bytes flow straight through to the caller.
export function streamChunksInOrder(t: ChunkTransfer): Readable {
	async function* chunks() {
		for (let i = 0; i < t.totalChunks; i++) {
			for await (const piece of createReadStream(join(t.dir, `chunk.${i}`))) {
				yield piece
			}
		}
	}
	// Readable.from defaults to objectMode: true even when the generator yields
	// Buffers — that breaks fetch's handling of the stream as a binary body, so
	// force it off explicitly.
	return Readable.from(chunks(), { objectMode: false })
}

// claim the exclusive right to finalize; sync check-and-set is atomic under
// Node's single-threaded event loop, so two concurrent "last chunk" requests
// can't both write.
export function claimFinalize(t: ChunkTransfer): boolean {
	if (t.finalizing) return false
	t.finalizing = true
	return true
}

// mark finalized: free the chunk files from disk but KEEP a lightweight record,
// so a retried last chunk (whose success response was lost in transit) gets
// answered with finalized:true instead of a confusing 404.
export async function markDone(t: ChunkTransfer) {
	t.done = true
	await rm(t.dir, { recursive: true, force: true }).catch(() => {})
}

export async function cleanupStaleTransfers() {
	const cutoff = Date.now() - 30 * 60 * 1000 // 30 min, longer than a stalled upload
	for (const [id, t] of transfers) {
		if (t.createdAt < cutoff) {
			transfers.delete(id)
			await rm(t.dir, { recursive: true, force: true }).catch(() => { })
		}
	}
	for (const [id, at] of cancelledBatches) {
		if (at < cutoff) cancelledBatches.delete(id)
	}
}

/** Pure: the transfers of one upload batch that a cancel may still delete —
 * never ones already saving to WebDAV or done (their chunk dir is finalize's business). */
export function cancellableTransfers(
	all: Iterable<ChunkTransfer>,
	uploadId: string
): ChunkTransfer[] {
	return [...all].filter((t) => t.uploadId === uploadId && !t.finalizing && !t.done)
}

/** Cancel one upload batch: drop every still-receiving transfer's record and chunk dir.
 * `canEdit` gates each transfer on the caller's access to its destination. */
export async function cancelTransfersForUpload(
	uploadId: string,
	canEdit: (destPath: string) => Promise<boolean>
): Promise<number> {
	// tombstone first, synchronously: an init racing this cancel checks the
	// tombstone in the same sync block that registers its transfer, so it cannot
	// slip a new transfer (and chunk dir) in behind this sweep
	cancelledBatches.set(uploadId, Date.now())
	let cancelled = 0
	for (const t of cancellableTransfers(transfers.values(), uploadId)) {
		if (!(await canEdit(t.destPath))) continue
		transfers.delete(t.transferId)
		await rm(t.dir, { recursive: true, force: true }).catch(() => { })
		cancelled++
	}
	return cancelled
}