import { error, json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { accessOf, list } from '$lib/server/cabinet-access';
import { search } from '$lib/server/tree';

const MAX_MS = 15_000;

/** Everything below `path` whose name contains `q`. */
export const GET: RequestHandler = async ({ url, locals, request }) => {
	const path = url.searchParams.get('path') ?? '';
	const q = url.searchParams.get('q')?.trim();
	if (!q) error(400, 'Nothing to search for');
	const access = await accessOf(locals);
	if (!access.canSee(path)) error(403, 'Forbidden');

	const until = Date.now() + MAX_MS;
	try {
		// the page drops the request when more is typed, which ends the search
		return json(
			await search(path, q, list, access, () => request.signal.aborted || Date.now() > until)
		);
	} catch (e) {
		console.error('search failed', e);
		error(502, 'Storage could not be read');
	}
};
