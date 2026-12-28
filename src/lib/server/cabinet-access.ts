import { redirect } from '@sveltejs/kit';
import { loadGrants, resolveAccessLevel, type LoadedGrant } from '$lib/server/permissions';
import { loadContents } from '$lib/server/cabinet-index';
import { getCachedDiskSpace } from '$lib/server/disk-space';
import { canModify } from '$lib/server/protected-roots';
import type { Contents } from '$lib/cabinet/model';
import { listDirectory } from '$lib/webdav';
import { WEBDAV_PASSWORD, WEBDAV_URL, WEBDAV_USERNAME } from '$lib/server/webdav-config';

// the index and the open folder load side by side; `locals` lives as long as the request
const grantsOf = new WeakMap<App.Locals, Promise<LoadedGrant[]>>();

export const list = (path: string) =>
	listDirectory(WEBDAV_URL, WEBDAV_USERNAME, WEBDAV_PASSWORD, path);

/** Every access question of one request, answered from a single grant load. */
export async function accessOf(locals: App.Locals) {
	const login = locals.tailscaleIdentity?.login;
	let grants = grantsOf.get(locals);
	if (!grants) grantsOf.set(locals, (grants = loadGrants(login)));
	const loaded = await grants;
	const level = (path: string) => resolveAccessLevel(loaded, login, path);
	return {
		level,
		canSee: (path: string) => !!level(path),
		/** Rename, move and delete. */
		canEdit: (path: string) => canModify(level(path), path)
	};
}

/** Resolves access for one request, or redirects to the no-access page if `path` is denied. */
export async function requireAccess(locals: App.Locals, path: string) {
	const access = await accessOf(locals);
	const level = access.level(path);
	if (!level) redirect(303, `/cloud/no-access?path=${encodeURIComponent(path)}`);
	return { ...access, level };
}

type Access = Pick<Awaited<ReturnType<typeof accessOf>>, 'canSee' | 'canEdit'>;

/** The entries of a folder; a storage fault comes back as a state the page can show. */
export async function openFolder(path: string, loose: boolean, access: Access): Promise<Contents> {
	try {
		return await loadContents(path, loose, list, access);
	} catch (e) {
		console.error('folder could not be listed', e);
		return { error: true };
	}
}

export function diskUse() {
	const space = getCachedDiskSpace();
	return space && { used: space.usedBytes, free: space.freeBytes, total: space.totalBytes };
}
