/**
 * Pure model behind the file cabinet: how folders are split into drawers, which render each one
 * gets, and where it sits in perspective. Numbers and hashing are ported from the v19 design.
 */
import type { FileStat } from 'webdav';

/** What the cabinet needs to know up front about a folder inside a drawer. */
export interface IndexFolder {
	name: string;
	/** Last-modified date, as storage reports it. */
	modified: string;
	/** Names of the folders directly inside it. */
	folders: string[];
	/** Number of files directly inside it. */
	files: number;
}

export interface IndexDrawer extends Omit<IndexFolder, 'folders'> {
	folders: IndexFolder[];
}

export interface CabinetIndex {
	name: string;
	/** Storage path of the cabinet's root folder. */
	path: string;
	modified: string;
	files: number;
	drawers: IndexDrawer[];
}

export interface Entry extends Pick<
	FileStat,
	'basename' | 'filename' | 'type' | 'size' | 'lastmod'
> {
	/** May be renamed, moved and deleted by whoever is looking. */
	edit: boolean;
}

/** What a folder holds. `whole` is false when not all of it could be counted. */
export interface Holds {
	folders: number;
	files: number;
	whole: boolean;
}

/**
 * Contents of the open folder; `error` when storage could not list it. `locked` names the folders
 * in `/cloud` that whoever is looking may not open.
 */
export type Contents =
	| { entries: Entry[]; locked?: string[]; error?: false }
	| { entries?: undefined; locked?: undefined; error: true };

export const LOOSE = 'Loose files';
export const UNFILED = 'Unfiled';

export interface Bay {
	label: string;
	/** Index of the drawer label this bay belongs to. */
	group: number;
	/** 1-based position among the bays sharing this label. */
	part: number;
	of: number;
	unfiled: boolean;
}

export interface Folder {
	/** Unique, and its URL relative to the cabinet. */
	key: string;
	/** `label/name`: the seed for every hash. Not unique, use `key` to identify a folder. */
	id: string;
	name: string;
	/** Path below the cabinet root. For loose files, the folder that holds them. */
	path: string[];
	loose: boolean;
	bay: number;
	group: number;
	modified: string;
	folders: string[];
	files: number;
	/** Accordion pockets it needs, 0 for a plain folder. */
	pockets: number;
	cls: string;
	/** Which `open0..4` stock it shows when opened as a plain folder. */
	sheet: number;
}

export function hash(s: string): number {
	let h = 7;
	for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
	return h;
}

/** URL of a folder below `base`. `?loose` marks the loose files of a folder, which have no path. */
export function cabinetHref(base: string, path: readonly string[], loose = false): string {
	return [base, ...path.map(encodeURIComponent)].join('/') + (loose ? '?loose' : '');
}

/**
 * Names directly below `/cloud` that belong to other pages. A storage folder with one of these
 * names has no cabinet and stays in the explorer.
 */
export const RESERVED: readonly string[] = ['files', 'file', 'admin', 'api', 'no-access'];

/** URL of the cabinet for a storage path, or null when it is not a cabinet's root folder. */
export function cabinetFor(storagePath: string): string | null {
	const name = /^\/cloud\/([^/]+)\/?$/.exec(storagePath)?.[1];
	return name && !RESERVED.includes(name) ? cabinetHref('/cloud', [name]) : null;
}

/**
 * URL that shows a folder: its cabinet, the cabinet's full list, the explorer for `/cloud`, or a
 * plain list for anything without a cabinet.
 */
export function folderHref(path: string, list = false): string {
	if (path === '/cloud') return path;
	const [, top, root, ...rest] = path.split('/');
	if (top !== 'cloud' || !root || RESERVED.includes(root))
		return `/cloud/files?path=${encodeURIComponent(path)}`;
	return cabinetHref('/cloud', [root, ...rest]) + (list ? '?view=list' : '');
}

export const parentOf = (path: string) => path.slice(0, path.lastIndexOf('/')) || '/';
export const nameOf = (path: string) => path.slice(path.lastIndexOf('/') + 1);
/** Something in `path` with this name. */
export const inside = (path: string, name: string) => `${path === '/' ? '' : path}/${name}`;

/** A cabinet itself, not something inside one. Access goes by its name, so that has to stay. */
export const isRootFolder = (path: string) => parentOf(path) === '/cloud';

/** False when `item` is already in `dest`, or `dest` is the item itself or inside it. */
export function canMoveInto(item: string, dest: string): boolean {
	return item.slice(0, item.lastIndexOf('/')) !== dest && !`${dest}/`.startsWith(`${item}/`);
}

/**
 * Storage paths the items can be moved to. `nearby` adds folders the index does not reach.
 *
 * ponytail: the index knows three levels, so a deeper folder is only offered from its parent or
 * from inside it. Browse storage from the dialog if that is not enough.
 */
export function moveTargets(
	index: CabinetIndex | undefined,
	items: readonly string[],
	nearby: readonly string[]
): string[] {
	const all = index ? [index.path] : [];
	for (const d of index?.drawers ?? []) {
		const drawer = `${index!.path}/${d.name}`;
		all.push(drawer);
		for (const f of d.folders)
			all.push(`${drawer}/${f.name}`, ...f.folders.map((n) => `${drawer}/${f.name}/${n}`));
	}
	return [...new Set([...all, ...nearby])].filter((dest) =>
		items.every((item) => canMoveInto(item, dest))
	);
}

/**
 * Tick `items` as well. One that holds, or is inside, something already ticked replaces it, so no
 * action ever gets a folder and its own contents.
 */
export function addPicks<T extends { path: string }>(
	picked: readonly T[],
	items: readonly T[]
): T[] {
	const holds = (a: T, b: T) => `${b.path}/`.startsWith(`${a.path}/`);
	return [...picked.filter((p) => !items.some((i) => holds(i, p) || holds(p, i))), ...items];
}

/** Where the folder at `path` is after an action; its closest remaining parent if it was deleted. */
export function follow(
	c: {
		renamed?: [from: string, to: string];
		moved?: { from: string[]; to: string };
		deleted?: string[];
	},
	path: string
): string {
	const holds = (p: string) => `${path}/`.startsWith(`${p}/`);
	const gone = c.deleted?.find(holds);
	if (gone) return parentOf(gone);
	const pairs = [
		...(c.renamed ? [c.renamed] : []),
		...(c.moved?.from.map((from) => [from, inside(c.moved!.to, nameOf(from))]) ?? [])
	];
	const pair = pairs.find(([from]) => holds(from));
	return pair ? pair[1] + path.slice(pair[0].length) : path;
}

/** Pockets for a folder: one per subfolder, plus one for loose files if there are any. */
export function pocketCount(f: { folders: readonly string[]; files: number }): number {
	return f.folders.length ? f.folders.length + (f.files > 0 ? 1 : 0) : 0;
}

/**
 * 0 oxblood, 1 green, 2 kraft. Twelve-pocket files exist in oxblood and green, six-pocket ones in
 * green and kraft, so this decides both the folder in the drawer and the opened accordion.
 */
export function binding(id: string, pockets: number): number {
	return pockets > 6 ? hash(id) % 2 : 1 + (hash(id) % 2);
}

const byName = (a: { name: string }, b: { name: string }) =>
	a.name.toLowerCase() < b.name.toLowerCase() ? -1 : 1;

/**
 * Split the cabinet into drawers. Each holds 16 to 20 folders, a number fixed by its label and
 * position; extra folders run on into another drawer with the same label.
 */
export function buildCabinet(index: CabinetIndex): { bays: Bay[]; folders: Folder[] } {
	const bays: Bay[] = [];
	const folders: Folder[] = [];
	let previous = '';

	const file = (label: string, items: IndexFolder[], looseAt: number, path: string[]) => {
		const group = bays.length ? bays[bays.length - 1].group + 1 : 0;
		const first = bays.length;
		let from = 0;
		do {
			const room = 16 + (hash(label + (bays.length - first) * 7) % 5);
			items.slice(from, from + room).forEach((item, i) => {
				const loose = from + i === looseAt;
				const id = `${label}/${item.name}`;
				const at = loose ? path : [...path, item.name];
				const pockets = pocketCount(item);
				const h = hash(id);
				let cls = `f-acc${binding(id, pockets)}`;
				let sheet = 0;
				if (!pockets) {
					let n = (h >>> 5) % 4;
					// never two identical renders in a row
					if (`f-press${n}` === previous) n = (n + 1) % 4;
					cls = `f-press${n}`;
					sheet = [2, 3, 4, 0][n];
				}
				previous = cls;
				folders.push({
					key: cabinetHref('', at, loose),
					id,
					name: item.name,
					path: at,
					loose,
					bay: bays.length,
					group,
					modified: item.modified,
					folders: item.folders,
					files: item.files,
					pockets,
					cls,
					sheet
				});
			});
			bays.push({ label, group, part: bays.length - first + 1, of: 1, unfiled: !path.length });
			from += room;
		} while (from < items.length);
		for (let k = first; k < bays.length; k++) bays[k].of = bays.length - first;
	};

	const loose = (x: { modified: string; files: number }): IndexFolder[] =>
		x.files ? [{ name: LOOSE, modified: x.modified, folders: [], files: x.files }] : [];

	for (const d of index.drawers) {
		const items = [...[...d.folders].sort(byName), ...loose(d)];
		file(d.name, items, d.files ? items.length - 1 : -1, [d.name]);
	}
	if (index.files) file(UNFILED, loose(index), 0, []);
	return { bays, folders };
}

export interface Placed {
	folder: Folder;
	top: number;
	scale: number;
	x: number;
	y: number;
	/** Centre of the tab, from the middle of the drawer. */
	tab: number;
	/** How much taller the tab stands in a tightly filled drawer. */
	rise: number;
	flip: boolean;
	brightness: number;
}

/**
 * Real perspective for one drawer: distance from the eye sets both size and height on screen.
 * `folders` are front-to-back reversed, as in the DOM: the last one is nearest.
 */
export function placeFolders(
	folders: readonly Folder[],
	look: {
		selected: string | null;
		hovered: string | null;
		hit?: (f: Folder) => boolean;
		picked?: (f: Folder) => boolean;
	}
): Placed[] {
	const n = folders.length;
	// up to 16 folders sit at full spacing; 17 to 20 share the same length of drawer
	const step = Math.min(0.35, 5.25 / Math.max(1, n - 1));
	const rise = Math.max(0, Math.min(16, (0.35 - step) * 60));
	const out = folders.map((folder, j): Placed => {
		const h = hash(folder.id);
		const deep = step * (n - 1 - j);
		const dist = 32.0 - 6.2 + 0.65 + deep + (((h >>> 9) % 5) - 2) * 0.01;
		const selected = look.picked ? look.picked(folder) : folder.key === look.selected;
		const hovered = folder.key === look.hovered;
		const hit = look.hit?.(folder);
		// accordions are thicker, so they sit a touch lower
		let y = folder.pockets ? 16 : ((h >>> 11) % 4) - 1;
		if (selected) y -= 30;
		else if (hovered) y -= 13;
		if (hit && !selected) y -= 12;
		const shade = 1 - 0.24 * Math.max(0, (deep / 0.35 - 6) / 9);
		return {
			folder,
			top: -2030 + 68595.2 / dist,
			scale: 28.9 / dist,
			x: ((h >>> 19) % 5) - 2,
			y,
			tab: -503 + ((j % 6) * 1006) / 5 + ((h >>> 13) % 9) - 4,
			rise,
			flip: (h >>> 17) % 2 === 1,
			brightness: hit === false ? 0.38 : (selected || hovered ? 1.1 : 1) * shade
		};
	});
	// files behind a raised one lift a little too, so no label is ever covered
	for (let j = n - 2; j >= 0; j--) out[j].y = Math.min(out[j].y, out[j + 1].y + 4);
	// the cabinet opening hides anything above its top edge, so nothing rises past it
	for (const f of out) f.y = Math.max(f.y, Math.min(0, (98 - f.top) / f.scale - (-32 - f.rise)));
	return out;
}

/**
 * A label's matrix3d as a flat matrix() that matches it at the centre of a w by h label.
 * Firefox clips the letters of text drawn in perspective; the tilt is slight enough that dropping
 * the perspective moves the lettering by 1.4px at most, at the far corners.
 */
export function flattenLabel(matrix3d: string, w: number, h: number): string {
	const m = matrix3d.slice('matrix3d('.length, -1).split(',').map(Number);
	const [a, b, , g, c, d, , k] = m;
	const [x, y] = [w / 2, h / 2];
	const depth = g * x + k * y + 1;
	const X = (a * x + c * y + m[12]) / depth;
	const Y = (b * x + d * y + m[13]) / depth;
	const [A, B] = [(a - X * g) / depth, (b - Y * g) / depth];
	const [C, D] = [(c - X * k) / depth, (d - Y * k) / depth];
	const out = [A, B, C, D, X - A * x - C * y, Y - B * x - D * y];
	return `matrix(${out.map((n) => +n.toFixed(6)).join(', ')})`;
}

/** v19's 45ms stagger for the first ten items; the rest arrive together. */
export const stagger = (i: number) => Math.min(i, 10) * 45;

const KINDS: [string, RegExp][] = [
	['Photo', /^(jpe?g|png|gif|webp|avif|heic|bmp|svg|tiff?|raw|cr2|nef|arw|dng)$/],
	['Video', /^(mp4|mov|mkv|webm|avi|m4v)$/],
	['Audio', /^(mp3|flac|wav|m4a|ogg|opus|aac)$/],
	['PDF', /^pdf$/],
	['Text', /^(md|txt|log|rtf)$/],
	['Table', /^(csv|tsv)$/],
	['Sheet', /^(xlsx?|ods)$/],
	['Slides', /^(pptx?|odp|key)$/],
	['Document', /^(docx?|odt|pages)$/],
	['Archive', /^(zip|rar|7z|gz|tar|tgz|xz|bz2)$/]
];

/** 'Cabinet', 'Folder', or what sort of file it is. */
export function kindOf(e: Pick<Entry, 'type' | 'basename' | 'filename'>): string {
	if (e.type === 'file') return fileKind(e.basename);
	return cabinetFor(e.filename) ? 'Cabinet' : 'Folder';
}

const some = (n: number, what: string) => `${n} ${what}${n === 1 ? '' : 's'}`;

/** '3 folders, 9 files'; a cabinet's folders are its drawers. */
export function inWords(h: Omit<Holds, 'whole'>, cabinet = false): string {
	const parts = [
		h.folders ? some(h.folders, cabinet ? 'drawer' : 'folder') : '',
		h.files ? some(h.files, 'file') : ''
	];
	return parts.filter(Boolean).join(', ') || 'Empty';
}

/** Where a result lives, as 'in zt / … / volumes'. Everything is in `/cloud`, so that is left out. */
export function whereIs(path: string): string {
	const above = path.split('/').slice(1, -1);
	const names = above[0] === 'cloud' && above.length > 1 ? above.slice(1) : above;
	return `in ${(names.length > 3 ? [names[0], '…', names[names.length - 1]] : names).join(' / ')}`;
}

export type SortBy = 'name' | 'kind' | 'size' | 'date';

/** Folders always come before files; equal ones go by name. */
export function sortEntries(
	entries: readonly Entry[],
	by: SortBy,
	down: boolean,
	held: ReadonlyMap<string, Holds | null>
): Entry[] {
	const size = (e: Entry) => {
		if (e.type === 'file') return e.size;
		const h = held.get(e.filename);
		return h ? h.folders + h.files : -1;
	};
	const name = (a: Entry, b: Entry) => a.basename.localeCompare(b.basename);
	const compare = {
		name,
		kind: (a: Entry, b: Entry) => kindOf(a).localeCompare(kindOf(b)),
		size: (a: Entry, b: Entry) => size(a) - size(b),
		date: (a: Entry, b: Entry) => (Date.parse(a.lastmod) || 0) - (Date.parse(b.lastmod) || 0)
	}[by];
	return [...entries].sort(
		(a, b) =>
			Number(a.type === 'file') - Number(b.type === 'file') ||
			(down ? -1 : 1) * compare(a, b) ||
			name(a, b)
	);
}

export function fileKind(name: string): string {
	const ext = /[^.]\.([^.]+)$/.exec(name)?.[1].toLowerCase() ?? '';
	return (
		KINDS.find(([, re]) => re.test(ext))?.[0] ??
		(ext && ext.length <= 5 ? ext.toUpperCase() : 'File')
	);
}
