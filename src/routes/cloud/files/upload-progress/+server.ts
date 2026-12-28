import type { RequestHandler } from './$types';
import { getOrCreateUploadSession } from '$lib/server/upload-state';
import { progressStream } from '$lib/server/upload-progress';

export const GET: RequestHandler = ({ url, locals }) => {
	const id = url.searchParams.get('id') ?? '';
	const session = getOrCreateUploadSession(id, locals.tailscaleIdentity?.login ?? '');
	// null means the id is already bound to another login (stream or init created it first)
	if (!session) return new Response('Forbidden', { status: 403 });

	return new Response(progressStream(session), {
		headers: {
			'Content-Type': 'text/event-stream',
			'Cache-Control': 'no-cache'
		}
	});
};
