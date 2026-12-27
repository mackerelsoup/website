import type { FileStat } from 'webdav';
import type { CabinetIndex, Entry, IndexFolder } from '$lib/cabinet/model';

type List = (path: string) => Promise<FileStat[]>;
type CanSee = (path: string) => boolean;

/** Requests one index may have open at a time. */
export const MAX_REQUESTS = 6;

/** Runs jobs in order, at most `max` at once. */
export function limiter(max: number) {
	let free = max;
	const waiting: (() => void)[] = [];
	return async <T>(job: () => Promise<T>): Promise<T> => {
		if (free > 0) free--;
		else await new Promise<void>((go) => waiting.push(go));
		try {
			return await job();
		} finally {
			// hand the slot straight to the next job, or give it back
			const next = waiting.shift();
			if (next) next();
			else free++;
		}
	};
}

const byName = (a: { basename: string }, b: { basename: string }) =>
	a.basename.localeCompare(b.basename);

/**
 * Everything a cabinet shows before a folder is opened: its drawers, their folders, and the names
 * inside those. Folders `canSee` rejects are neither listed nor sent to the client.
 *
 * ponytail: lists every folder on each load. If that is slow on real storage, keep a folder's
 * listing until its modified date changes; drawers must still be listed, because a change inside a
 * folder does not touch the drawer's own date.
 */
export async function loadCabinetIndex(
	root: string,
	list: List,
	canSee: CanSee
): Promise<CabinetIndex> {
	const limit = limiter(MAX_REQUESTS);
	const read = async (path: string) => {
		const entries = (await limit(() => list(path))).filter((e) => canSee(e.filename)).sort(byName);
		return {
			dirs: entries.filter((e) => e.type === 'directory'),
			files: entries.filter((e) => e.type === 'file')
		};
	};
	// a folder that vanished or that storage may not read must not take the cabinet down with it;
	// opening it shows the error
	const readInside = (path: string) =>
		read(path).catch((e: { status?: number }) => {
			if (e.status === 403 || e.status === 404) return { dirs: [], files: [] };
			throw e;
		});
	const inside = async (dir: FileStat): Promise<IndexFolder> => {
		const { dirs, files } = await readInside(dir.filename);
		return {
			name: dir.basename,
			modified: dir.lastmod,
			folders: dirs.map((d) => d.basename),
			files: files.length
		};
	};

	const top = await read(root);
	const drawers = await Promise.all(
		top.dirs.map(async (drawer) => {
			const { dirs, files } = await readInside(drawer.filename);
			return {
				name: drawer.basename,
				modified: drawer.lastmod,
				folders: await Promise.all(dirs.map(inside)),
				files: files.length
			};
		})
	);
	return {
		name: root.slice(root.lastIndexOf('/') + 1),
		path: root,
		// a listing leaves out the folder's own date; only the loose files here show it
		modified: top.files.reduce(
			(latest, f) => (new Date(f.lastmod) > new Date(latest || 0) ? f.lastmod : latest),
			''
		),
		files: top.files.length,
		drawers
	};
}

/** What the client gets to know about a file or folder. */
export const toEntry = (
	{ basename, filename, type, size, lastmod }: FileStat,
	canEdit: CanSee
): Entry => ({ basename, filename, type, size, lastmod, edit: canEdit(filename) });

/**
 * The entries of the open folder, or only its loose files, by name. Everyone's own folder is in
 * `/cloud`, so there the folders `canSee` rejects are listed too, by name and nothing else.
 */
export async function loadContents(
	path: string,
	loose: boolean,
	list: List,
	{ canSee, canEdit }: { canSee: CanSee; canEdit: CanSee }
): Promise<{ entries: Entry[]; locked: string[] }> {
	const all = (await list(path)).sort(byName);
	return {
		entries: all
			.filter((e) => (!loose || e.type === 'file') && canSee(e.filename))
			.map((e) => toEntry(e, canEdit)),
		locked:
			path === '/cloud'
				? all.filter((e) => e.type === 'directory' && !canSee(e.filename)).map((e) => e.basename)
				: []
	};
}
