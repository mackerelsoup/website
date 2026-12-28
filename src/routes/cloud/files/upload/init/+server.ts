import type { RequestHandler } from './$types';
import {
	createChunkTransfer,
	receivedChunks,
	isComplete,
	cleanupStaleTransfers,
	isValidTransferId
} from '$lib/server/chunk-transfer';
import { getOrCreateUploadSession, cleanupStaleSessions } from '$lib/server/upload-state';
import { finalizeFile, skipExisting } from '$lib/server/finalize-upload';
import { resolveUploadPath } from '$lib/server/safe-path';
import { getAccessLevel } from '$lib/server/permissions';
import { isValidUploadInit } from '$lib/upload-constants';
import { parseConflictChoice } from '$lib/upload-conflict';

export const POST: RequestHandler = async ({ request, locals }) => {
	await cleanupStaleTransfers();
	cleanupStaleSessions();

	const login = locals.tailscaleIdentity?.login;
	const {
		uploadId,
		transferId,
		destPath,
		filename,
		size,
		totalChunks,
		fileIndex,
		totalFiles,
		conflict: rawConflict
	} = await request.json();
	const conflict = parseConflictChoice(rawConflict);

	if (!isValidTransferId(transferId)) {
		return new Response('Invalid transferId', { status: 400 });
	}

	if (!isValidUploadInit({ size, totalChunks, fileIndex, totalFiles })) {
		return new Response('Invalid size, totalChunks, fileIndex or totalFiles', { status: 400 });
	}

	if (!resolveUploadPath(destPath, filename)) {
		return new Response('Invalid path', { status: 400 });
	}

	if ((await getAccessLevel(login, destPath)) != 'edit') {
		return new Response('Forbidden', { status: 403 });
	}

	// binds this login to the session unless the SSE stream already bound another one
	const session = getOrCreateUploadSession(uploadId, login ?? '');
	if (!session) return new Response('Forbidden', { status: 403 });
	const transfer = await createChunkTransfer({
		transferId,
		owner: login ?? '',
		destPath,
		filename,
		size,
		totalChunks,
		conflict
	});

	// null: the transferId belongs to another login. Otherwise an existing
	// transfer keeps its own destination, and access was only checked on this one.
	if (!transfer || transfer.destPath !== destPath || transfer.filename !== filename) {
		return new Response('transferId already in use', { status: 409 });
	}

	// a resume can carry a new choice: update the long-lived transfer before it finishes
	transfer.conflict = conflict;

	if (await skipExisting(transfer, { uploadId, fileIndex, totalFiles })) {
		return new Response(JSON.stringify({ received: [], done: true }), {
			headers: { 'Content-Type': 'application/json' }
		});
	}

	// resume edge case: server already has every chunk, so no chunk PUT will come
	// to trigger assembly. Finalize here and tell the client to skip this file.
	if (transfer.done || (await isComplete(transfer))) {
		await finalizeFile(transfer, { uploadId, fileIndex, totalFiles });
		return new Response(JSON.stringify({ received: [], done: true }), {
			headers: { 'Content-Type': 'application/json' }
		});
	}

	const received = await receivedChunks(transfer);
	return new Response(JSON.stringify({ received, done: false }), {
		headers: { 'Content-Type': 'application/json' }
	});
};
