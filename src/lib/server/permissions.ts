//This file checks whether the currently logged in tailscale user has access to a particular folder

import { db } from '$lib/server/db';
import { folderPermission, folder } from '$lib/server/db/schema';
import { and, eq, isNull, or } from 'drizzle-orm';
import { isSafePath, normalizePath } from '$lib/server/path-utils';
import { assertEditGrantAllowed } from '$lib/server/protected-roots';
import { isAdmin, resolveAccessLevel, type LoadedGrant } from './access-resolution';

export { normalizePath };
export { isAdmin, resolveAccessLevel };
export type { LoadedGrant };

export interface FolderPermissionRow {
	id: number;
	folderId: number;
	tailscaleLogin: string | null;
	createdAt: Date;
	access: string | null;
}

export interface FolderRow {
	id: number;
	path: string;
	label: string;
	createdAt: Date;
}

/** All permission grants, most-recent first. For the admin UI. */
export async function listPermissions(): Promise<FolderPermissionRow[]> {
	return db.query.folderPermission.findMany({
		orderBy: (t, { desc }) => [desc(t.createdAt)]
	});
}

//** List view only permissions, common folders which have view access only*/
export async function listGeneralViewOnlyFolders(): Promise<FolderPermissionRow[]> {
	return db.query.folderPermission.findMany({
		where: and(isNull(folderPermission.tailscaleLogin), eq(folderPermission.access, 'view')) 
	});
}

/**
 * Personal Grants for `login` plus General Grants, each with its folder's normalized path,
 * in a single query. Load once per request and resolve every path with resolveAccessLevel,
 * instead of calling getAccessLevel once per path.
 */
export async function loadGrants(login: string | undefined | null): Promise<LoadedGrant[]> {
	if (!login) return [];
	const rows = await db
		.select({
			folderPath: folder.path,
			tailscaleLogin: folderPermission.tailscaleLogin,
			access: folderPermission.access
		})
		.from(folderPermission)
		.innerJoin(folder, eq(folder.id, folderPermission.folderId))
		.where(
			or(
				eq(folderPermission.tailscaleLogin, login),
				and(isNull(folderPermission.tailscaleLogin), eq(folderPermission.access, 'view'))
			)
		);
	return rows.map((row) => ({
		folderPath: normalizePath(row.folderPath),
		access: row.access,
		general: row.tailscaleLogin === null && row.access === 'view'
	}));
}

//** Get the access level for a particular `login` and `path` */
export async function getAccessLevel(login: string | undefined | null, path: string): Promise<string | null> {
	if (!login || !isSafePath(path)) return null

	//Admins will have edit powers for all folders
	if (isAdmin(login)) {
		return 'edit'
	}

	return resolveAccessLevel(await loadGrants(login), login, path);
}


/** `db` or a transaction handle, so callers can make a grant part of a larger atomic operation. */
type Executor = Pick<typeof db, 'query' | 'insert'>;

export async function grantAccess(
	folderPath: string,
	tailscaleLogin: string,
	access: 'view' | 'edit',
	tx: Executor = db
): Promise<void> {
	const path = normalizePath(folderPath);
	if (access === 'edit') assertEditGrantAllowed(path);
	const login = tailscaleLogin.trim();
	if (!login) throw new Error('tailscaleLogin is required');

  //there should only be one folder per path
	const folderRow = await tx.query.folder.findFirst({
		where: eq(folder.path, path)
	});

	if (!folderRow) throw new Error(`${path} is not a registered Folder`);

	await tx
		.insert(folderPermission)
		.values({ folderId: folderRow.id, tailscaleLogin: login, access })
		.onConflictDoUpdate({
			target: [folderPermission.folderId, folderPermission.tailscaleLogin],
			set: { access }
		});
}

export async function revokeAccess(id: number): Promise<void> {
	await db.delete(folderPermission).where(eq(folderPermission.id, id));
}
