import { error, json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { loadGrants, resolveAccessLevel } from '$lib/server/permissions';
import { prepareDownload, type Download } from '$lib/server/download';
import { listDirectory, readFileStream } from '$lib/webdav';
import { WEBDAV_PASSWORD, WEBDAV_URL, WEBDAV_USERNAME } from '$lib/server/webdav-config';

const WEBDAV = [WEBDAV_URL, WEBDAV_USERNAME, WEBDAV_PASSWORD] as const;

/**
 * Download the posted `path` fields. With `?check` it only reports whether that would be refused, so
 * the file browser can show a refusal before handing the download to the browser.
 */
export const POST: RequestHandler = async ({ request, url, locals }) => {
	const paths = (await request.formData()).getAll('path').map(String);
	if (!paths.length) error(400, 'Nothing selected');

	const login = locals.tailscaleIdentity?.login;
	let download: Download;
	try {
		// one grant load for every selected path and listed child, not one query set per path
		const grants = await loadGrants(login);
		download = await prepareDownload(
			paths,
			{
				list: (dir) => listDirectory(...WEBDAV, dir),
				read: (path, signal) => readFileStream(...WEBDAV, path, signal)
			},
			async (path) => !!resolveAccessLevel(grants, login, path)
		);
	} catch (e) {
		console.error('download failed', e);
		error(502, 'Could not read from storage');
	}

	if (!download.ok) return json({ refused: download.refused }, { status: 403 });
	if (url.searchParams.has('check')) return new Response(null, { status: 204 });

	// RFC 5987: encodeURIComponent leaves these four alone, but they are not allowed here
	const filename = encodeURIComponent(download.name).replace(
		/['()*]/g,
		(c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`
	);
	const headers: Record<string, string> = {
		'Content-Type': 'application/octet-stream',
		'Content-Disposition': `attachment; filename*=UTF-8''${filename}`,
		'Cache-Control': 'no-store'
	};
	if (download.size !== undefined) headers['Content-Length'] = String(download.size);
	return new Response(download.stream, { headers });
};
