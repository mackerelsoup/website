import type { RequestHandler } from './$types';
import { WEBDAV_PASSWORD, WEBDAV_URL } from '$env/static/private';
import { exists } from '$lib/webdav';
import { resolveUploadPath } from '$lib/server/safe-path';
import { getAccessLevel } from '$lib/server/permissions';

const WEBDAV_USERNAME = 'homelab';

/**
 * Batch pre-check for the upload conflict prompt: which of the batch's target
 * names already exist in destPath. Read-only; the client asks the user once
 * per batch and never sends a clashing file without an explicit choice.
 */
export const POST: RequestHandler = async ({ request, locals }) => {
	const { destPath, filenames } = await request.json();

	if (typeof destPath !== 'string' || !Array.isArray(filenames)) {
		return new Response('Invalid body', { status: 400 });
	}

	if ((await getAccessLevel(locals.tailscaleIdentity?.login, destPath)) !== 'edit') {
		return new Response('Forbidden', { status: 403 });
	}

	const targets: string[] = [];
	for (const filename of filenames) {
		// same validation as init: subpaths are fine, traversal is not
		const full = resolveUploadPath(destPath, filename);
		if (!full) return new Response('Invalid path', { status: 400 });
		targets.push(full);
	}

	const found = await Promise.all(
		targets.map((t) => exists(WEBDAV_URL, WEBDAV_USERNAME, WEBDAV_PASSWORD, t))
	);
	const existing = filenames.filter((_, i) => found[i]);
	return new Response(JSON.stringify({ existing }), {
		headers: { 'Content-Type': 'application/json' }
	});
};
