import { error } from '@sveltejs/kit';
import type { LayoutServerLoad } from './$types';
import { list, requireAccess } from '$lib/server/cabinet-access';
import { loadCabinetIndex } from '$lib/server/cabinet-index';
import { getCachedDiskSpace } from '$lib/server/disk-space';

// must not read `params.path` or `url`: the index would reload on every click
export const load: LayoutServerLoad = async ({ params, locals }) => {
	const root = `/cloud/${params.root}`;
	const { canSee } = await requireAccess(locals, root);
	const space = getCachedDiskSpace();
	try {
		return {
			index: await loadCabinetIndex(root, list, canSee),
			space: space && { used: space.usedBytes, total: space.totalBytes }
		};
	} catch (e) {
		if ((e as { status?: number }).status === 404) error(404, 'There is no such folder');
		console.error('cabinet index failed', e);
		error(502, 'Storage could not be reached');
	}
};
