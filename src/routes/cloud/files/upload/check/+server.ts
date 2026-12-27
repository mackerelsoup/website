import type { RequestHandler } from './$types';
import { WEBDAV_PASSWORD, WEBDAV_URL } from '$env/static/private';
import { listDirectory } from '$lib/webdav';
import { resolveUploadPath } from '$lib/server/safe-path';
import { getAccessLevel } from '$lib/server/permissions';

const WEBDAV_USERNAME = 'homelab';
const MAX_IN_FLIGHT = 4;

async function namesIn(folder: string): Promise<Set<string>> {
	try {
		const entries = await listDirectory(WEBDAV_URL, WEBDAV_USERNAME, WEBDAV_PASSWORD, folder);
		return new Set(entries.map((e) => e.basename));
	} catch (e) {
		if ((e as { status?: number }).status === 404) return new Set();
		throw e;
	}
}

/** Report which of the upcoming upload's target names already exist. */
export const POST: RequestHandler = async ({ request, locals }) => {
	let body: { destPath?: unknown; filenames?: unknown };
	try {
		body = await request.json();
	} catch {
		return new Response('Invalid JSON', { status: 400 });
	}

	const { destPath, filenames } = body;
	if (
		typeof destPath !== 'string' ||
		!Array.isArray(filenames) ||
		!filenames.length ||
		filenames.some((f) => typeof f !== 'string')
	) {
		return new Response('Invalid request', { status: 400 });
	}

	const targets = filenames.map((filename) => {
		const full = resolveUploadPath(destPath, filename as string);
		if (!full) return null;
		const slash = full.lastIndexOf('/');
		return {
			filename: filename as string,
			folder: slash <= 0 ? '/' : full.slice(0, slash),
			basename: full.slice(slash + 1)
		};
	});
	if (targets.some((t) => !t)) return new Response('Invalid path', { status: 400 });

	if ((await getAccessLevel(locals.tailscaleIdentity?.login, destPath)) !== 'edit') {
		return new Response('Forbidden', { status: 403 });
	}

	// list each target folder once, with a small cap on requests in flight
	const byFolder = new Map<string, Set<string>>();
	const folders = [...new Set(targets.map((t) => t!.folder))];
	let next = 0;
	let failed = false;
	const worker = async () => {
		while (!failed && next < folders.length) {
			const folder = folders[next++];
			try {
				byFolder.set(folder, await namesIn(folder));
			} catch (e) {
				failed = true;
				console.error('[upload check] failed:', e);
			}
		}
	};
	await Promise.all(Array.from({ length: Math.min(MAX_IN_FLIGHT, folders.length) }, worker));
	if (failed) return new Response('Storage failed', { status: 502 });

	const clashes = targets
		.filter((t) => byFolder.get(t!.folder)?.has(t!.basename))
		.map((t) => t!.filename);

	return new Response(JSON.stringify({ clashes }), {
		headers: { 'Content-Type': 'application/json' }
	});
};
