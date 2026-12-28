import { WEBDAV_PASSWORD, WEBDAV_URL } from '$env/static/private';
import { createDirectory, exists, listDirectory, writeFileStream } from '$lib/webdav';
import {
	type ChunkTransfer,
	claimFinalize,
	markDone,
	releaseFinalize,
	streamChunksInOrder
} from '$lib/server/chunk-transfer';
import { emitUploadEvent } from '$lib/server/upload-state';
import { keepBothName } from '$lib/upload-conflict';

const WEBDAV_USERNAME = 'homelab';

interface FinalizeCtx {
	uploadId: string;
	fileIndex: number;
	totalFiles: number;
}

function targetOf(t: ChunkTransfer) {
	const dir = t.destPath.replace(/\/$/, '');
	const uploadPath = `${dir}/${t.filename}`;
	const parentDir = uploadPath.substring(0, uploadPath.lastIndexOf('/'));
	return { dir, uploadPath, parentDir };
}

async function existingNames(folder: string): Promise<Set<string>> {
	try {
		const entries = await listDirectory(
			WEBDAV_URL,
			WEBDAV_USERNAME,
			WEBDAV_PASSWORD,
			folder || '/'
		);
		return new Set(entries.map((e) => e.basename));
	} catch (e) {
		if ((e as { status?: number }).status === 404) return new Set();
		throw e;
	}
}

/** Skip a transfer whose target already exists, before any chunks make a round trip. */
export async function skipExisting(t: ChunkTransfer, ctx: FinalizeCtx): Promise<boolean> {
	if (t.conflict !== 'skip') return false;
	if (!(await exists(WEBDAV_URL, WEBDAV_USERNAME, WEBDAV_PASSWORD, targetOf(t).uploadPath))) {
		return false;
	}
	if (!claimFinalize(t)) return true;
	await markDone(t);
	if (ctx.fileIndex === ctx.totalFiles - 1) {
		emitUploadEvent(ctx.uploadId, { type: 'complete', skipped: true });
	}
	return true;
}

/**
 * Assemble a fully-received transfer and write it to WebDAV exactly once.
 * Callable from both the chunk handler and init — claimFinalize() ensures only
 * the first caller does the work. Failures are reported over SSE, never thrown
 * back into the route (which would 500 and leave the client retrying blindly).
 */
export async function finalizeFile(t: ChunkTransfer, ctx: FinalizeCtx): Promise<void> {
	if (!claimFinalize(t)) return; // someone else already finalized / is finalizing

	try {
		const { dir, uploadPath, parentDir } = targetOf(t);
		if (parentDir !== dir) {
			await createDirectory(WEBDAV_URL, WEBDAV_USERNAME, WEBDAV_PASSWORD, parentDir);
		}

		let lastEmit = 0;
		const progress = (written: number) => {
			const now = Date.now();
			if (now - lastEmit > 250 || written >= t.size) {
				lastEmit = now;
				emitUploadEvent(ctx.uploadId, {
					type: 'saving',
					filename: t.filename,
					written: written,
					total: t.size
				});
			}
		};

		let skipped = false;
		if (t.conflict === 'keep-both') {
			const taken = await existingNames(parentDir);
			for (;;) {
				const name = keepBothName(t.filename, taken);
				const wrote = await writeFileStream(
					WEBDAV_URL,
					WEBDAV_USERNAME,
					WEBDAV_PASSWORD,
					`${dir}/${name}`,
					streamChunksInOrder(t),
					progress,
					false
				);
				if (wrote) break;
				// another upload took that name between listing and writing: try the next one
				taken.add(name.slice(name.lastIndexOf('/') + 1));
			}
		} else {
			// only an explicit overwrite may replace a file; false here means skip
			skipped = !(await writeFileStream(
				WEBDAV_URL,
				WEBDAV_USERNAME,
				WEBDAV_PASSWORD,
				uploadPath,
				streamChunksInOrder(t),
				progress,
				t.conflict === 'overwrite'
			));
		}

		await markDone(t); // frees chunk files but keeps the record for late duplicates

		if (ctx.fileIndex === ctx.totalFiles - 1) {
			emitUploadEvent(ctx.uploadId, skipped ? { type: 'complete', skipped } : { type: 'complete' });
		}
	} catch (e) {
		releaseFinalize(t); // release so a genuine retry could try again
		emitUploadEvent(ctx.uploadId, { type: 'error', message: 'failed to save file' });
		console.error('[finalize] failed:', e);
	}
}
