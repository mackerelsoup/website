import type { FileStat } from 'webdav';
import type { Entry, Holds } from '$lib/cabinet/model';
import { limiter, MAX_REQUESTS, toEntry } from './cabinet-index';

type List = (path: string) => Promise<FileStat[]>;
type Allow = (path: string) => boolean;

/** Results one search returns. */
export const MAX_FOUND = 150;

/**
 * Calls `visit` for everything below `root` that `canSee` allows, nearest folders first. Folders it
 * rejects are not entered. Ends early once `stop` says so; true when nothing was left out.
 *
 * ponytail: storage has no index, so this lists every folder. Keep an index of names if searches
 * get slow.
 */
export async function walk(
	root: string,
	list: List,
	canSee: Allow,
	visit: (e: FileStat) => void,
	stop: () => boolean
): Promise<boolean> {
	const limit = limiter(MAX_REQUESTS);
	let whole = true;
	const read = async (dir: string) => {
		if (stop()) {
			whole = false;
			return [];
		}
		let entries: FileStat[];
		try {
			entries = await list(dir);
		} catch (e) {
			// one unreadable folder must not hide what the others hold
			if (dir === root) throw e;
			whole = false;
			return [];
		}
		const inside: string[] = [];
		for (const e of entries) {
			if (!canSee(e.filename)) continue;
			if (stop()) {
				whole = false;
				break;
			}
			visit(e);
			if (e.type === 'directory') inside.push(e.filename);
		}
		return inside;
	};
	for (let level = [root]; level.length; )
		level = (await Promise.all(level.map((dir) => limit(() => read(dir))))).flat();
	return whole;
}

/** Everything below `root` whose name contains `query`, up to MAX_FOUND. */
export async function search(
	root: string,
	query: string,
	list: List,
	allow: { canSee: Allow; canEdit: Allow },
	stop: () => boolean
): Promise<{ found: Entry[]; whole: boolean }> {
	const q = query.trim().toLowerCase();
	const found: Entry[] = [];
	const whole = await walk(
		root,
		list,
		allow.canSee,
		(e) => {
			if (e.basename.toLowerCase().includes(q)) found.push(toEntry(e, allow.canEdit));
		},
		() => found.length >= MAX_FOUND || stop()
	);
	return { found, whole };
}

/** How much `root` holds: directly, or with everything below it when `deep`. */
export async function holds(
	root: string,
	deep: boolean,
	list: List,
	canSee: Allow,
	stop: () => boolean
): Promise<Holds> {
	const n = { folders: 0, files: 0 };
	const count = (e: FileStat) => void (e.type === 'directory' ? n.folders++ : n.files++);
	let whole = true;
	if (deep) whole = await walk(root, list, canSee, count, stop);
	else for (const e of await list(root)) if (canSee(e.filename)) count(e);
	return { ...n, whole };
}
