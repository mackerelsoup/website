import type { RequestHandler } from './$types'
import {
	createChunkTransfer, receivedChunks, isComplete, cleanupStaleTransfers, isValidTransferId
} from '$lib/server/chunk-transfer'
import { createUploadSession, cleanupStaleSessions } from '$lib/server/upload-state'
import { finalizeFile } from '$lib/server/finalize-upload'
import { resolveUploadPath } from '$lib/server/safe-path'
import { getAccessLevel } from '$lib/server/permissions'
import { WEBDAV_PASSWORD, WEBDAV_URL } from '$env/static/private'
import { exists } from '$lib/webdav'

const WEBDAV_USERNAME = 'homelab'

export const POST: RequestHandler = async ({ request, locals }) => {
	await cleanupStaleTransfers()
	cleanupStaleSessions()

	const { uploadId, transferId, destPath, filename, size, totalChunks, fileIndex, totalFiles, overwrite } =
		await request.json()

	if (!isValidTransferId(transferId)) {
		return new Response('Invalid transferId', { status: 400 })
	}

	const target = resolveUploadPath(destPath, filename)
	if (!target) {
		return new Response('Invalid path', { status: 400 })
	}

	if (await getAccessLevel(locals.tailscaleIdentity?.login, destPath) != 'edit') {
		return new Response('Forbidden', { status: 403 })
	}

	// an existing target is only ever replaced when the client explicitly chose
	// overwrite (the conflict prompt resolves this before any chunk is sent)
	if (overwrite !== true && (await exists(WEBDAV_URL, WEBDAV_USERNAME, WEBDAV_PASSWORD, target))) {
		return new Response('target exists', { status: 409 })
	}

	createUploadSession(uploadId)
	const transfer = await createChunkTransfer({
		transferId, destPath, filename, size, totalChunks, overwrite: overwrite === true
	})

	// an existing transfer keeps its own destination, and access was only checked on this one
	if (transfer.destPath !== destPath || transfer.filename !== filename) {
		return new Response('transferId already in use', { status: 409 })
	}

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