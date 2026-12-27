import type { PageServerLoad } from './$types';
import { openFolder, requireAccess } from '$lib/server/cabinet-access';

export const load: PageServerLoad = async ({ params, url, locals }) => {
	const path = params.path ? params.path.split('/') : [];
	const listed = url.searchParams.get('view') === 'list';
	const loose = !listed && url.searchParams.has('loose');
	const here = ['/cloud', params.root, ...path].join('/');
	const access = await requireAccess(locals, here);
	return {
		path,
		loose,
		listed,
		// not awaited, so the folder opens at once and its papers follow
		contents:
			listed || path.length > 1 || loose ? openFolder(here, loose, access) : { entries: [] },
		canEdit: access.level === 'edit'
	};
};
