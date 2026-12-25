import { WEBDAV_PASSWORD, WEBDAV_URL } from '$env/static/private';
import { redirect } from '@sveltejs/kit';
import { loadGrants, resolveAccessLevel, type LoadedGrant } from '$lib/server/permissions';
import { listDirectory } from '$lib/webdav';

// the index and the open folder load side by side; `locals` lives as long as the request
const grantsOf = new WeakMap<App.Locals, Promise<LoadedGrant[]>>();

export const list = (path: string) => listDirectory(WEBDAV_URL, 'homelab', WEBDAV_PASSWORD, path);

/** Resolves access for one request, or redirects to the no-access page if `path` is denied. */
export async function requireAccess(locals: App.Locals, path: string) {
	const login = locals.tailscaleIdentity?.login;
	let grants = grantsOf.get(locals);
	if (!grants) grantsOf.set(locals, (grants = loadGrants(login)));
	const loaded = await grants;

	const level = resolveAccessLevel(loaded, login, path);
	if (!level) redirect(303, `/cloud/no-access?path=${encodeURIComponent(path)}`);
	return { level, canSee: (p: string) => !!resolveAccessLevel(loaded, login, p) };
}
