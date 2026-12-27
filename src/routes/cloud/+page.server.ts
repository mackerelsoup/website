import type { PageServerLoad } from './$types';
import { diskUse, openFolder, requireAccess } from '$lib/server/cabinet-access';
import { folderRequestState } from '$lib/server/folder-admin';

export const load: PageServerLoad = async ({ locals }) => {
	const path = '/cloud';
	const access = await requireAccess(locals, path);
	const [contents, requestState] = await Promise.all([
		openFolder(path, false, access),
		folderRequestState(locals.tailscaleIdentity?.login)
	]);
	return { path, contents, requestState, canEdit: access.level === 'edit', space: diskUse() };
};
