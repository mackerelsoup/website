import type { PageServerLoad } from './$types';
import type { Contents } from '$lib/cabinet/model';
import { list, requireAccess } from '$lib/server/cabinet-access';
import { loadContents } from '$lib/server/cabinet-index';

export const load: PageServerLoad = async ({ params, url, locals }) => {
	const path = params.path ? params.path.split('/') : [];
	const loose = url.searchParams.has('loose');
	const here = ['/cloud', params.root, ...path].join('/');
	const { level, canSee } = await requireAccess(locals, here);

	// not awaited, so the folder opens at once and its papers follow
	const contents: Contents | Promise<Contents> =
		path.length > 1 || loose
			? loadContents(here, loose, list, canSee).then(
					(entries) => ({ entries }),
					(e) => {
						console.error('cabinet folder failed', e);
						return { error: true as const };
					}
				)
			: { entries: [] };
	return { path, loose, contents, canEdit: level === 'edit' };
};
