import { error } from '@sveltejs/kit';
import type { LayoutServerLoad } from './$types';
import { diskUse, list, requireAccess } from '$lib/server/cabinet-access';
import { loadCabinetIndex } from '$lib/server/cabinet-index';

// must not read `params.path` or `url`: the index would reload on every click
export const load: LayoutServerLoad = async ({ params, locals }) => {
	const root = `/cloud/${params.root}`;
	const { canSee } = await requireAccess(locals, root);
	try {
		return {
			index: await loadCabinetIndex(root, list, canSee),
			space: diskUse()
		};
	} catch (e) {
		if ((e as { status?: number }).status === 404) error(404, 'There is no such folder');
		console.error('cabinet index failed', e);
		error(502, 'Storage could not be reached');
	}
};
