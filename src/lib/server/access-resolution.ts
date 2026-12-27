//Pure access-resolution rules, shared by getAccessLevel and per-request grant loads.
//No database imports: everything here runs on grants already loaded by loadGrants.

import { isSafePath } from './path-utils';
import { PROTECTED_ROOTS } from './protected-roots';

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
 * getAccessLevel: no login or an unsafe path gives null; personal grants cascade to
 * descendants; every logged-in identity has a built-in view on the Protected Roots
 * ('/' and '/cloud', exact folder only); the longest covering folder path wins
 * regardless of rank, and rank breaks ties.
 */
export function resolveAccessLevel(
	grants: readonly LoadedGrant[],
	login: string | undefined | null,
	path: string
): string | null {
	if (!login || !isSafePath(path)) return null;

	// not normalizePath: it trims, but storage receives the untrimmed name
	const requestFolder = path.length > 1 ? path.replace(/\/$/, '') : path;

	// Prefer the most specific covering folder (longest path); break ties by access rank.
	// Eg. /cloud is 'view' only but 'xxx' has 'edit' access on cloud
	let best: { path: string; access: string } | null = null;
	for (const grant of grants) {
		if (!grant.access) continue;

		if (!pathCovers(grant.folderPath, requestFolder)) continue;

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

	if (best) return best.access;

	// Built-in view on the Protected Roots: every logged-in identity can see the top-level
	// listings without a Grant row, and it does not cascade below them.
	return PROTECTED_ROOTS.has(requestFolder) ? 'view' : null;
}
