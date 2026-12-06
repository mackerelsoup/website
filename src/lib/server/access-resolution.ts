//Pure access-resolution rules, shared by getAccessLevel and per-request grant loads.
//No database imports: everything here runs on grants already loaded by loadGrants.

import { isSafePath } from './path-utils';

/**
 * Hardcoded allowlist: these Tailscale logins get edit on every folder, bypassing Grants.
 * Unrelated to the /cloud/admin dashboard (Basic auth, ADR 0002). Slated for removal.
 */
const ADMIN_LOGINS = new Set<string>([
	//'mackerelsoup@github'
]);

export function isAdmin(login: string | undefined | null): boolean {
	if (!login) return false;
	return ADMIN_LOGINS.has(login);
}

/** Higher number wins when multiple grants cover the same folder at the same specificity. */
const ACCESS_RANK: Record<string, number> = { edit: 2, view: 1 };

/**
 * One grant with its folder's path, as loaded by loadGrants: everything needed to resolve
 * any number of paths in memory.
 */
export interface LoadedGrant {
	/** Normalized path of the granted folder. */
	folderPath: string;
	access: string | null;
	/** True for General Grants (view-only, no login): they do not cascade to subfolders. */
	general: boolean;
}

/**
 * True if `granted` covers `target`, using segment-aware prefix matching so a grant on
 * '/family' does not also match '/familyphotos'. A grant on '/' covers everything.
 */
function pathCovers(granted: string, target: string): boolean {
	if (granted === '/') return true;
	if (granted === target) return true;
	return target.startsWith(`${granted}/`);
}

/**
 * Resolve `path` against grants already loaded by loadGrants, with the same rules as
 * getAccessLevel: no login or an unsafe path gives null, before the admin check; admins
 * get edit; personal grants cascade to descendants; General Grants match the exact folder
 * only; the longest covering folder path wins regardless of rank, and rank breaks ties.
 */
export function resolveAccessLevel(
	grants: readonly LoadedGrant[],
	login: string | undefined | null,
	path: string
): string | null {
	if (!login || !isSafePath(path)) return null;

	//Admins will have edit powers for all folders
	if (isAdmin(login)) {
		return 'edit';
	}

	// not normalizePath: it trims, but storage receives the untrimmed name
	const requestFolder = path.length > 1 ? path.replace(/\/$/, '') : path;

	// Prefer the most specific covering folder (longest path); break ties by access rank.
	// Eg. /cloud is 'view' only but 'xxx' has 'edit' access on cloud
	let best: { path: string; access: string } | null = null;
	for (const grant of grants) {
		if (!grant.access) continue;

		// General grants only apply to the exact folder they're on, they don't cascade to
		// subfolders (e.g. a general view grant on '/cloud' doesn't cover '/cloud/temp').
		// Personal grants keep the ancestor-covers-descendant behavior.
		const matches = grant.general
			? grant.folderPath === requestFolder
			: pathCovers(grant.folderPath, requestFolder);
		if (!matches) continue;

		//the reason why the folder can be checked by length is because
		const isMoreSpecific = !best || grant.folderPath.length > best.path.length;
		const isSameSpecificityHigherRank =
			best &&
			grant.folderPath.length === best.path.length &&
			(ACCESS_RANK[grant.access] ?? 0) > (ACCESS_RANK[best.access] ?? 0);

		if (isMoreSpecific || isSameSpecificityHigherRank) {
			best = { path: grant.folderPath, access: grant.access };
		}
	}

	return best?.access ?? null;
}
