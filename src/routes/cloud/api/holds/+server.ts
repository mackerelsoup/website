import { error, json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { accessOf, list } from '$lib/server/cabinet-access';
import { limiter, MAX_REQUESTS } from '$lib/server/cabinet-index';
import { holds } from '$lib/server/tree';

const MAX_PATHS = 100;
const MAX_MS = 10_000;

/** What each posted folder holds, in order; null for one that cannot be read. */
export const POST: RequestHandler = async ({ request, locals }) => {
	const { paths, deep } = await request.json().catch(() => ({}));
	if (
		!Array.isArray(paths) ||
		paths.length > MAX_PATHS ||
		!paths.every((p) => typeof p === 'string')
	)
		error(400, 'Invalid paths');
	const { canSee } = await accessOf(locals);
	if (!paths.every(canSee)) error(403, 'Forbidden');

	const until = Date.now() + MAX_MS;
	const stop = () => request.signal.aborted || Date.now() > until;
	// a deep count already runs as many requests as storage should get
	const limit = limiter(deep ? 1 : MAX_REQUESTS);
	return json(
		await Promise.all(
			paths.map((path) => limit(() => holds(path, !!deep, list, canSee, stop)).catch(() => null))
		)
	);
};
