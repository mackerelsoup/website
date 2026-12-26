import { WEBDAV_PASSWORD, WEBDAV_URL } from '$env/static/private';
import type { PageServerLoad, Actions } from './$types';
import { listDirectory, moveItem, deleteItem, exists, createDirectory,  } from '$lib/webdav';
import { redirect, fail, isActionFailure } from '@sveltejs/kit';
import { getAccessLevel, loadGrants, resolveAccessLevel, isAdmin } from '$lib/server/permissions';
import { isSafePath, isValidItemName, validateFolderName } from '$lib/server/path-utils';
import { canModify } from '$lib/server/protected-roots';
import { canMoveInto } from '$lib/cabinet/model';
import { visibleSiblings } from '$lib/server/siblings';
import { deleteManyItems } from '$lib/server/bulk-delete';
import { db } from '$lib/server/db';
import { folderPermission, folderRequest } from '$lib/server/db/schema';
import { and, eq } from 'drizzle-orm';


const WEBDAV_USERNAME: string = 'homelab';

/** Redirect to the no-access page for a denied path, carrying the path along for context. */
function denyRedirect(path: string): never {
	throw redirect(303, `/cloud/no-access?path=${encodeURIComponent(path)}`);
}

async function requireModify(login: string | undefined | null, path: string) {
	if (!canModify(await getAccessLevel(login, path), path)) {
		denyRedirect(path);
	}
}

/** Shared tail for every action: send the user back to where they were. */
function backToPath(returnPath: string): never {
	throw redirect(303, `/cloud/files?path=${encodeURIComponent(returnPath)}`);
}

/**
 * What the Folder Request UI should show for this identity on the top-level listing:
 * 'pending' — they already asked and it's unresolved; 'eligible' — they may ask; null — neither.
 * "Has a Personal Folder" is detected as "holds any edit Grant of their own": a Personal Folder
 * is exactly the Folder its identity holds `edit` on, and General Grants are view-only by
 * definition, so an edit row with their login is the only thing that can represent one.
 */
async function folderRequestState(
	login: string | undefined | null
): Promise<'pending' | 'eligible' | null> {
	if (!login || isAdmin(login)) return null; // admins already have edit everywhere

	const pending = await db.query.folderRequest.findFirst({
		where: and(eq(folderRequest.tailscaleLogin, login), eq(folderRequest.status, 'pending'))
	});
	if (pending) return 'pending';

	const ownEditGrant = await db.query.folderPermission.findFirst({
		where: and(eq(folderPermission.tailscaleLogin, login), eq(folderPermission.access, 'edit'))
	});
	return ownEditGrant ? null : 'eligible';
}


export const actions: Actions = {
	/** Record a pending Folder Request. Provisioning happens on approval, not here. */
	requestFolder: async ({ request, locals }) => {
		const login = locals.tailscaleIdentity?.login;
		if (!login) return fail(401, { message: 'No Tailscale identity' });

		const form = await request.formData();
		const result = validateFolderName(form.get('name'));
		if (!result.ok) return fail(400, { message: result.message });

		if ((await folderRequestState(login)) !== 'eligible') {
			return fail(409, { message: 'You already have a pending request or a personal folder' });
		}

		try {
			await db.insert(folderRequest).values({ tailscaleLogin: login, requestedName: result.name });
		} catch (e) {
			// The partial unique index is what actually settles two concurrent submits.
			// drizzle wraps driver errors in DrizzleQueryError, so the pg code is on `cause`.
			const code = ((e as { cause?: { code?: string } }).cause ?? (e as { code?: string })).code;
			if (code !== '23505') throw e;
			return fail(409, { message: 'You already have a pending folder request' });
		}

		return { success: true, message: 'Folder request submitted — waiting for approval' };
	},

	rename: async ({ request, locals }) => {
		const form = await request.formData();
		const path = form.get('path') as string;
		const newName = form.get('newName') as string;
		const returnPath = form.get('returnPath') as string;
		const isDirectory = form.get('isDirectory') === 'true';

		await requireModify(locals.tailscaleIdentity?.login, path);
		if (!isValidItemName(newName)) return fail(400, { message: 'Invalid name' });

		const dir = path.substring(0, path.lastIndexOf('/'));
		const newPath = `${dir}/${newName}`;

		try {
			await moveItem(WEBDAV_URL, WEBDAV_USERNAME, WEBDAV_PASSWORD, path, newPath, isDirectory);
		} catch (e) {
			console.error('rename failed', e);
			return fail(502, { message: 'rename failed' });
		}

		backToPath(returnPath);
	},

	delete: async ({ request, locals }) => {
		const form = await request.formData();
		const path = form.get('path') as string;
		const returnPath = form.get('returnPath') as string;
		const isDirectory = form.get('isDirectory') === 'true';

		await requireModify(locals.tailscaleIdentity?.login, path);

		try {
			await deleteItem(WEBDAV_URL, WEBDAV_USERNAME, WEBDAV_PASSWORD, path, isDirectory);
		} catch (e) {
			console.error('delete failed', e);
			return fail(502, { message: 'delete failed' });
		}

		backToPath(returnPath);
	},

	deleteMany: async ({ request, locals }) => {
		const form = await request.formData();
		const paths = form.getAll('path') as string[];
		const isDirectoryType = form.getAll('isDirectory') as string[];
		const returnPath = form.get('returnPath') as string;
		const login = locals.tailscaleIdentity?.login;

		// check every path before deleting any of them — a partial bulk-delete where
		// some files vanish and others silently don't (due to a denied path) is worse
		// than failing the whole batch up front.
		const grants = await loadGrants(login);
		const accessLevels = paths.map((p) => resolveAccessLevel(grants, login, p));
		if (accessLevels.some((level, i) => !canModify(level, paths[i]))) {
			return fail(403, { message: 'Forbidden: no access to one or more selected items' });
		}

		// storage errors are per-item: what succeeded stays deleted, the rest is reported
		const failed = await deleteManyItems(
			paths,
			isDirectoryType.map((d) => d === 'true'),
			(p, dir) => deleteItem(WEBDAV_URL, WEBDAV_USERNAME, WEBDAV_PASSWORD, p, dir)
		);
		if (failed.length) {
			// success-shaped so enhance invalidates and the listing drops the deleted items,
			// while !form.success still colours the report as an error
			return {
				success: false,
				message: `deleted ${paths.length - failed.length} of ${paths.length}; failed: ${failed.join(', ')}`
			};
		}

		backToPath(returnPath);
	},

	/** Move the posted items into the folder `dest`. Nothing already there is overwritten. */
	move: async ({ request, locals }) => {
		const form = await request.formData();
		const paths = form.getAll('path').map(String);
		const isDirectoryType = form.getAll('isDirectory').map(String);
		const dest = String(form.get('dest') ?? '');
		const login = locals.tailscaleIdentity?.login;

		if (
			!paths.length ||
			paths.length !== isDirectoryType.length ||
			![dest, ...paths].every((p) => isSafePath(p) && !p.endsWith('/'))
		) {
			return fail(400, { message: 'Invalid path' });
		}
		if (!paths.every((p) => canMoveInto(p, dest))) {
			return fail(400, { message: 'An item cannot be moved into itself or where it already is' });
		}
		// the moves run at the same time, so storage might let one replace the other
		const names = paths.map((p) => p.slice(p.lastIndexOf('/') + 1));
		const twice = names.find((n, i) => names.indexOf(n) !== i);
		if (twice) {
			return fail(400, { message: `More than one item is called “${twice}”. Move them separately.` });
		}

		// like deleteMany: refuse the whole batch before moving any of it
		const grants = await loadGrants(login);
		if (resolveAccessLevel(grants, login, dest) !== 'edit') {
			return fail(403, { message: 'You cannot change the destination folder' });
		}
		// grants go by path, so moving a folder would lift a view-only grant somewhere inside it
		const holdsViewOnly = (path: string) =>
			grants.some(
				(g) => !g.general && g.access !== 'edit' && g.folderPath.startsWith(`${path}/`)
			);
		if (
			paths.some((p) => !canModify(resolveAccessLevel(grants, login, p), p) || holdsViewOnly(p))
		) {
			return fail(403, { message: 'You cannot move one or more of these items' });
		}

		const taken: string[] = [];
		const failed = await deleteManyItems(
			paths,
			isDirectoryType.map((d) => d === 'true'),
			async (path, isDirectory) => {
				const name = path.slice(path.lastIndexOf('/') + 1);
				try {
					const to = `${dest}/${name}`;
					await moveItem(WEBDAV_URL, WEBDAV_USERNAME, WEBDAV_PASSWORD, path, to, isDirectory);
				} catch (e) {
					if ((e as { status?: number }).status === 412) taken.push(name);
					else console.error('move failed', e);
					throw e;
				}
			}
		);
		if (!failed.length) return { success: true };
		const other = failed.filter((name) => !taken.includes(name));
		return {
			success: false,
			message: [
				`Moved ${paths.length - failed.length} of ${paths.length}.`,
				taken.length ? `Already in that folder: ${taken.join(', ')}.` : '',
				other.length ? `Failed: ${other.join(', ')}.` : ''
			]
				.filter(Boolean)
				.join(' ')
		};
	},

  createFolder: async ({ request, locals }) => {
          const form = await request.formData();
          const parent = form.get('returnPath') as string;

          const result = validateFolderName(form.get('name'));
          if (!result.ok) return fail(400, { message: result.message });

          // access is checked against the parent, never trusting the client for anything else
          if ((await getAccessLevel(locals.tailscaleIdentity?.login, parent)) !== 'edit') {
                  return fail(403, { message: 'Forbidden' });
          }

		const path = `${parent === '/' ? '' : parent}/${result.name}`;
		try {
			if (await exists(WEBDAV_URL, WEBDAV_USERNAME, WEBDAV_PASSWORD, path)) {
				return fail(409, { message: `${result.name} already exists` });
			}

			await createDirectory(WEBDAV_URL, WEBDAV_USERNAME, WEBDAV_PASSWORD, path);
		} catch (e) {
			console.error('folder creation failed', e);
			return fail(502, { message: 'could not create the folder' });
		}
		return { success: true };
  },

};

export const load: PageServerLoad = async ({ url, locals }) => {
	const path = url.searchParams.get('path') ?? '/';
	const login = locals.tailscaleIdentity?.login;

	// one grant load for the page path, the parent pane and every sibling check in it
	const grants = await loadGrants(login);
	const accessLevel = resolveAccessLevel(grants, login, path);
	if (!accessLevel) {
		denyRedirect(path);
	}

	// Only the landing listing carries the Folder Request action — asking for a Personal Folder
	// from three directories deep makes no sense, and it keeps the extra queries off every load.
	const requestState = path === '/' ? await folderRequestState(login) : null;

	const here = { basename: path.split('/').pop() ?? '', filename: path };

	// Parent pane: sibling Folders, filtered through the same access check as everything else
	// so folder names the Grants don't cover are never sent to the client.
	const loadSiblings = async () => {
		if (path === '/') return [];
		const parent = path.replace(/\/$/, '').split('/').slice(0, -1).join('/') || '/';
		try {
			if (!resolveAccessLevel(grants, login, parent)) return [here];
			const entries = await listDirectory(WEBDAV_URL, WEBDAV_USERNAME, WEBDAV_PASSWORD, parent);
			return await visibleSiblings(entries, here, async (p) => !!resolveAccessLevel(grants, login, p));
		} catch {
			return [here];
		}
	};

	try {
		const contents = await listDirectory(WEBDAV_URL, WEBDAV_USERNAME, WEBDAV_PASSWORD, path);
		return { files: contents, path, accessLevel, requestState, siblings: await loadSiblings() };
	} catch {
		return { files: [], path, accessLevel, requestState, siblings: [here], error: true };
	}
};
