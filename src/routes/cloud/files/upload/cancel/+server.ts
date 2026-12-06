import type { RequestHandler } from './$types';
import { cancelTransfersForUpload } from '$lib/server/chunk-transfer';
import { getAccessLevel } from '$lib/server/permissions';
import { emitUploadEvent, uploads } from '$lib/server/upload-state';

export const POST: RequestHandler = async ({ request, locals }) => {
	const { uploadId } = await request.json();

	if (typeof uploadId !== 'string' || !uploadId) {
		return new Response('Invalid uploadId', { status: 400 });
	}

	const cancelled = await cancelTransfersForUpload(
		uploadId,
		async (destPath) => (await getAccessLevel(locals.tailscaleIdentity?.login, destPath)) === 'edit'
	);

	// end the SSE session: a live stream gets one final event (which closes it and
	// removes its listener) and the session record is dropped with its event log
	if (uploads.has(uploadId)) {
		emitUploadEvent(uploadId, { type: 'error', message: 'upload cancelled' });
		uploads.delete(uploadId);
	}

	return new Response(JSON.stringify({ cancelled }), {
		headers: { 'Content-Type': 'application/json' }
	});
};
