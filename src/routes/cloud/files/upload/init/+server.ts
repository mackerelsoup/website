import type { RequestHandler } from './$types'
import {
	createChunkTransfer, receivedChunks, isComplete, cleanupStaleTransfers, isValidTransferId
} from '$lib/server/chunk-transfer'
import { createUploadSession, cleanupStaleSessions } from '$lib/server/upload-state'
import { finalizeFile } from '$lib/server/finalize-upload'
import { resolveUploadPath } from '$lib/server/safe-path'
import { getAccessLevel } from '$lib/server/permissions'

export const POST: RequestHandler = async ({ request, locals }) => {
	await cleanupStaleTransfers()
	cleanupStaleSessions()

	const { uploadId, transferId, destPath, filename, size, totalChunks, fileIndex, totalFiles } =
		await request.json()

	if (!isValidTransferId(transferId)) {
		return new Response('Invalid transferId', { status: 400 })
	}

	if (!resolveUploadPath(destPath, filename)) {
		return new Response('Invalid path', { status: 400 })
	}

	if (await getAccessLevel(locals.tailscaleIdentity?.login, destPath) != 'edit') {
		return new Response('Forbidden', { status: 403 })
	}

	const transfer = await createChunkTransfer({
		uploadId, transferId, destPath, filename, size, totalChunks
	})

	// the batch was cancelled while this request was in flight — the sweep
	// deleted (or is about to delete) everything of it; register nothing
	if (!transfer) {
		return new Response('upload batch cancelled', { status: 409 })
	}

	// an existing transfer keeps its own destination, and access was only checked on this one
	if (transfer.destPath !== destPath || transfer.filename !== filename) {
		return new Response('transferId already in use', { status: 409 })
	}

	// only once the transfer is kept: a refused init (cancelled batch, or a
	// transferId already pointed elsewhere) must not leave a session behind
	createUploadSession(uploadId)

	// resume edge case: server already has every chunk, so no chunk PUT will come
	// to trigger assembly. Finalize here and tell the client to skip this file.
	if (transfer.done || (await isComplete(transfer))) {
		await finalizeFile(transfer, { uploadId, fileIndex, totalFiles })
		return new Response(JSON.stringify({ received: [], done: true }), {
			headers: { 'Content-Type': 'application/json' }
		})
	}

	const received = await receivedChunks(transfer)
	return new Response(JSON.stringify({ received, done: false }), {
		headers: { 'Content-Type': 'application/json' }
	})
}