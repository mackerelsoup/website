import { deserialize } from '$app/forms';
import { goto, invalidateAll, preloadData } from '$app/navigation';
import { page } from '$app/state';
import { untrack } from 'svelte';
import { SvelteSet } from 'svelte/reactivity';
import { addPicks, folderHref, inside, nameOf, parentOf, type Entry, type Holds } from './model';

export interface Item {
	/** Storage path. */
	path: string;
	directory: boolean;
	/** May be renamed, moved and deleted. */
	edit: boolean;
	size?: number;
	lastmod?: string;
}

/** What an action did, in storage paths. Empty when it only partly worked. */
export interface Change {
	created?: string;
	renamed?: [from: string, to: string];
	moved?: { from: string[]; to: string };
	deleted?: string[];
}

/** Where a menu opens in the explorer. The panel always shows it as a sheet from below. */
export type Spot = { x: number; y: number };

export type Sheet =
	| { kind: 'menu'; items: Item[]; drawer?: boolean; spot?: Spot }
	/** `drawer` is offered as well as `to`; `root` offers a new drawer. */
	| { kind: 'add'; to: string; drawer?: string; root?: string; spot?: Spot }
	| { kind: 'delete'; items: Item[] }
	| { kind: 'places'; title: string; sub?: string; places: Place[] };

export interface Place {
	name: string;
	icon: string;
	note?: string;
	go: () => void;
}

/** A name being typed: for something that exists, or for a new folder in `parent`. */
export type Edit = ({ item: Item } | { parent: string }) & {
	value: string;
	problem: string;
	busy: boolean;
};

export const itemOf = (e: Entry): Item => ({
	path: e.filename,
	directory: e.type === 'directory',
	edit: e.edit,
	size: e.size,
	lastmod: e.lastmod
});

const FAILED = 'Something went wrong. Try again.';

/** Post to one of the file actions. `partly` means storage may have changed regardless. */
async function post(
	action: string,
	fields: [string, string][]
): Promise<{ error: string; partly?: boolean; offline?: boolean }> {
	const body = new FormData();
	for (const [k, v] of fields) body.append(k, v);
	try {
		const res = await fetch(`/cloud/files?/${action}`, {
			method: 'POST',
			body,
			headers: { accept: 'application/json', 'x-sveltekit-action': 'true' }
		});
		const result = deserialize<Record<string, unknown>, Record<string, unknown>>(await res.text());
		if (result.type === 'redirect')
			// the actions answer with a redirect both when they worked and when access was denied
			return result.location.startsWith('/cloud/no-access')
				? { error: 'You do not have permission to do that.' }
				: { error: '' };
		if (result.type === 'success' && result.data?.success !== false) return { error: '' };
		if (result.type === 'error') return { error: FAILED };
		return { error: String(result.data?.message ?? FAILED), partly: result.type === 'success' };
	} catch {
		return { error: 'The server could not be reached.', offline: true };
	}
}

const itemFields = (items: Item[]) =>
	items.flatMap((i): [string, string][] => [
		['path', i.path],
		['isDirectory', String(i.directory)]
	]);

export const count = (items: { path: string }[]) =>
	items.length === 1 ? nameOf(items[0].path) : `${items.length} items`;

/** Where the person is; follows the URL and the window. */
export interface View {
	/** Folder the list shows. */
	readonly at: string;
	/** The explorer's table is on screen, not the panel. */
	readonly full: boolean;
	/** The panel shows a whole cabinet: its drawers and the folders in them. */
	readonly rooted: boolean;
	/** Cabinet that is open as a full list, so its folders open as lists too. */
	readonly listRoot: string | null;
}

/**
 * What the explorer and the panel share: one selection, one search and one set of actions. They
 * only lay it out differently.
 */
export class Files {
	constructor(readonly view: View) {}

	/** Ticking: a click ticks, and ticks stay while moving between folders. */
	selecting = $state(false);
	picked = $state.raw<Item[]>([]);
	readonly paths = $derived(new Set(this.picked.map((i) => i.path)));

	query = $state('');
	/** Results for the current query, null until they are in. */
	found = $state.raw<{ entries: Entry[]; whole: boolean } | null>(null);
	searchFailed = $state(false);

	sheet = $state.raw<Sheet | null>(null);
	edit = $state<Edit | null>(null);
	note = $state.raw<{ text: string; bad: boolean } | null>(null);
	/** When the connection was lost, the list on screen is from `loadedAt`. */
	offline = $state(false);
	loadedAt = $state(0);

	/** What folders on screen hold, null where that could not be read. */
	held = $state.raw<Map<string, Holds | null>>(new Map());
	/** The same with everything below them. */
	heldDeep = $state.raw<Map<string, Holds | null>>(new Map());

	/** Goes up when storage has changed, so counts and results are out of date. */
	epoch = $state(0);

	/** Set by the layout on screen: load what an action changed and follow it. */
	onchange: (c: Change) => Promise<void> = async () => {};
	/** The parts that need elements in the page. */
	tools!: {
		upload: (dest: string, folder: boolean) => void;
		download: (paths: string[]) => void;
		move: (items: Item[]) => void;
		/** Asks for a name in a dialog, for something that is not in the list. */
		rename: (item: Item) => void;
	};

	// --- selection ---
	toggle(item: Item) {
		this.picked = this.paths.has(item.path)
			? this.picked.filter((i) => i.path !== item.path)
			: addPicks(this.picked, [item]);
	}
	/** Tick all of `items`, or untick them if they all were. */
	toggleAll(items: Item[]) {
		const all = new Set(items.map((i) => i.path));
		this.picked = items.every((i) => this.paths.has(i.path))
			? this.picked.filter((i) => !all.has(i.path))
			: addPicks(this.picked, items);
	}
	stopSelecting() {
		this.selecting = false;
		this.picked = [];
	}

	// --- going places ---
	private turn = 0;
	/** Go to a page of ours, but stay on this one if the server cannot be reached. */
	async go(href: string, opts: Parameters<typeof goto>[1] = {}): Promise<boolean> {
		const turn = ++this.turn;
		let failed = false;
		try {
			const next = await preloadData(href);
			// a load that failed comes back as the page we are on, data and all
			failed =
				next.type === 'loaded' &&
				(next.status >= 400 || next.data === page.data) &&
				new URL(href, location.href).href !== location.href;
		} catch {
			failed = true;
		}
		if (turn !== this.turn) return false; // somewhere else was chosen meanwhile
		if (failed) {
			if (await this.reachable()) this.tell('That could not be opened. Try again.', true);
			return false;
		}
		await goto(href, { keepFocus: true, noScroll: true, ...opts });
		return true;
	}

	/** Asks the server for a sign of life, and notes the answer. */
	async reachable(): Promise<boolean> {
		try {
			await fetch('/cloud/api/disk-space', { cache: 'no-store' });
			this.offline = false;
		} catch {
			this.offline = true;
		}
		return !this.offline;
	}
	async reconnect() {
		if (!(await this.reachable())) return;
		await invalidateAll();
		this.tell('Back online');
	}

	hrefOf(path: string) {
		const { listRoot } = this.view;
		return folderHref(path, !!listRoot && `${path}/`.startsWith(`${listRoot}/`));
	}
	fileHref = (path: string) => `/cloud/file?path=${encodeURIComponent(path)}`;

	open(item: Pick<Item, 'path' | 'directory'>) {
		this.sheet = null;
		if (item.directory) this.go(this.hrefOf(item.path));
		else window.open(this.fileHref(item.path), '_blank', 'noopener');
	}

	// --- messages ---
	private fade: ReturnType<typeof setTimeout> | undefined;
	tell(text: string, bad = false) {
		clearTimeout(this.fade);
		this.note = { text, bad };
		if (!bad) this.fade = setTimeout(() => (this.note = null), 4000);
	}

	/** Undo the innermost thing. False when there is nothing left but to go up a folder. */
	escape(): boolean {
		if (this.sheet) this.sheet = null;
		else if (this.picked.length || this.selecting) this.stopSelecting();
		else if (this.query) this.query = '';
		else return false;
		return true;
	}

	// --- names ---
	/** Whether something in `parent` has a row in the list. */
	private lists(parent: string) {
		const { at, rooted } = this.view;
		return parent === at || (rooted && parentOf(parent) === at);
	}
	startRename(item: Item) {
		this.sheet = null;
		const visible = this.query.trim()
			? this.found?.entries.some((e) => e.filename === item.path)
			: this.lists(parentOf(item.path));
		if (!visible) return this.tools.rename(item);
		this.edit = { item, value: nameOf(item.path), problem: '', busy: false };
	}
	async startCreate(parent: string) {
		this.sheet = null;
		// a new folder is named in the list it will be in
		if (!this.lists(parent) && !(await this.go(this.hrefOf(parent)))) return;
		this.query = '';
		this.edit = { parent, value: 'New folder', problem: '', busy: false };
	}

	async save() {
		const e = this.edit;
		if (!e || e.busy) return;
		const name = e.value.trim();
		if (!name) return void (e.problem = 'It needs a name.');
		if ('item' in e && name === nameOf(e.item.path)) return void (this.edit = null);
		e.busy = true;
		const problem =
			'item' in e ? await this.rename(e.item, name) : await this.create(e.parent, name);
		e.busy = false;
		if (problem) e.problem = problem;
	}

	/** Both answer with what went wrong, or nothing. */
	private async create(parent: string, name: string): Promise<string> {
		const { error } = await post('createFolder', [
			['returnPath', parent],
			['name', name]
		]);
		if (error) return error;
		this.edit = null;
		await this.change({ created: inside(parent, name) });
		return '';
	}
	async rename(item: Item, name: string): Promise<string> {
		const { error } = await post('rename', [
			['path', item.path],
			['newName', name],
			['isDirectory', String(item.directory)],
			['returnPath', '/']
		]);
		if (error)
			return error === 'rename failed'
				? 'It could not be renamed. That name may already be taken.'
				: error;
		this.edit = null;
		this.tell(`Renamed to ${name}`);
		await this.change({ renamed: [item.path, inside(parentOf(item.path), name)] });
		return '';
	}

	// --- move and delete ---
	async remove(items: Item[]) {
		this.sheet = null;
		this.tell(`Deleting ${count(items)}…`);
		const { error, partly } = await post('deleteMany', [['returnPath', '/'], ...itemFields(items)]);
		this.tell(error || `Deleted ${count(items)}`, !!error);
		if (!error) await this.change({ deleted: items.map((i) => i.path) });
		else if (partly) await this.change({});
	}
	async move(items: Item[], to: string): Promise<string> {
		const { error, partly } = await post('move', [['dest', to], ...itemFields(items)]);
		if (error && !partly) return error;
		this.tell(error || `Moved ${count(items)} to ${nameOf(to)}`, !!error);
		await this.change(error ? {} : { moved: { from: items.map((i) => i.path), to } });
		return '';
	}

	/** Ask an admin for a folder of one's own. */
	async request(name: string): Promise<string> {
		const { error } = await post('requestFolder', [['name', name]]);
		if (error) return error;
		await invalidateAll();
		return '';
	}

	private async change(c: Change) {
		this.outdate();
		await this.onchange(c);
	}
	private outdate() {
		this.epoch++;
		this.held = new Map();
		this.heldDeep = new Map();
	}
	/** Something arrived in storage without an action here. */
	async refresh() {
		this.outdate();
		await invalidateAll();
	}

	async copyLink(path: string) {
		this.sheet = null;
		const url = location.origin + this.fileHref(path);
		try {
			await navigator.clipboard.writeText(url);
		} catch {
			// the clipboard needs https, and this site may be served without it
			const area = document.createElement('textarea');
			area.value = url;
			document.body.append(area);
			area.select();
			document.execCommand('copy');
			area.remove();
		}
		this.tell('Link copied');
	}

	// --- what folders hold ---
	private asked = new SvelteSet<string>();
	/** Whether everything below `path` is being counted right now. */
	counting(path: string) {
		return this.asked.has(`true${path}`);
	}
	async count(paths: string[], deep: boolean, signal?: AbortSignal) {
		const key = (p: string) => `${deep}${p}`;
		const known = () => (deep ? this.heldDeep : this.held);
		// untracked: an effect that counts must not run again just because a count failed
		const want = paths.filter((p) => !known().has(p) && !untrack(() => this.asked.has(key(p))));
		if (!want.length) return;
		const release = () => want.forEach((p) => this.asked.delete(key(p)));
		want.forEach((p) => this.asked.add(key(p)));
		// at once, so that whoever dropped this request can ask again
		signal?.addEventListener('abort', release);
		const { epoch } = this;
		try {
			const res = await fetch('/cloud/api/holds', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ paths: want, deep }),
				signal
			});
			const got: (Holds | null)[] = res.ok ? await res.json() : want.map(() => null);
			// an action in between made the answer out of date
			if (epoch !== this.epoch) return;
			const next = new Map(known());
			want.forEach((p, i) => next.set(p, got[i]));
			if (deep) this.heldDeep = next;
			else this.held = next;
		} catch {
			// not worth a message: the list only lacks its counts
		} finally {
			if (!signal?.aborted) release();
		}
	}
}
