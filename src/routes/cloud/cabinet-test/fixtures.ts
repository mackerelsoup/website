/** Temporary: fixed data for comparing the cabinet with the v19 design. Delete with this route. */
import { hash, type CabinetIndex, type Entry, type IndexDrawer } from '$lib/cabinet/model';

const w = (t: string) => t.split(' ');
const range = <T>(n: number, f: (i: number) => T) => Array.from({ length: n }, (_, i) => f(i));
const pad = (n: number) => String(n).padStart(2, '0');

// v19 shows month and day only
const modified = (h: number) => `2025-${pad(1 + (h % 12))}-${pad(1 + ((h >>> 4) % 28))}T12:00:00`;

// --- zt: v19's own sample data, so the two can be compared folder by folder ---
const ZT: [string, string[]][] = [
	['Japan2024', w('Tokyo Kyoto Osaka Nara Hakone Receipts')],
	['Muffin', w('Vet Puppy Videos Park Birthday Food Training Beach Naps')],
	[
		'NZ2024',
		w(
			'Auckland Queenstown Rotorua Wanaka Milford Tekapo Hobbiton Campervan Flights Bookings Receipts RAW'
		)
	],
	['Photos', range(120, (i) => `${2017 + Math.floor(i / 12)}-${pad(1 + (i % 12))}`)],
	[
		'Projects',
		w(
			'Alarm Archive Audio Backups Blog Cabinet Chess Configs Crawler Datasets Discord dotfiles Drafts Exchange Exports Finance Fonts Games Homelab ' +
				'Icons Imports Keyboard Logs Maps Models Notes OCR Parser Photobooth Pihole Quant Renders Resume Scripts Shaders Tailscale Templates Uploader WebDAV Whisp'
		)
	],
	['test', []]
];
const ZT_SUBS: Record<string, string[]> = {
	'Projects/Homelab': w('Backups Caddy Docker Keys Monitoring Network Pihole Scripts Tailscale'),
	'Projects/Homelab/Docker': w('compose images volumes'),
	'Projects/Homelab/Docker/volumes': w('postgres webdav'),
	'Projects/Homelab/Docker/volumes/postgres': w('2025 2026'),
	'Projects/Cabinet': w('Assets Components Docs Renders Tests'),
	'Projects/Datasets': w(
		'Air Books Census Crime Flights Forex Games Housing Images Maps Movies News Sensors Speech Tides Transit Weather'
	),
	'Projects/Uploader': w('chunks daemon proto web'),
	'Projects/Quant': w('Backtests Data Notes Signals'),
	'Projects/Resume': w('2024 2025 2026'),
	'Projects/WebDAV': w('conf logs tests'),
	'Japan2024/Tokyo': w('Akihabara Asakusa Ginza Shibuya Shinjuku'),
	'Japan2024/Kyoto': w('Arashiyama Fushimi Gion'),
	'NZ2024/RAW': w('Auckland Milford Queenstown Rotorua Tekapo Wanaka'),
	'Muffin/Vet': w('Bills Vaccines')
};

function ztSubs(path: string[]): string[] {
	const known = ZT_SUBS[path.join('/')];
	if (known) return known;
	if (path.length < 3 || path.length > 5) return [];
	const h = hash(path.join('|'));
	return h % 3 ? [] : w('archive drafts exports shared').slice(h % 2, 2 + (h % 3));
}

function ztFiles(name: string): { name: string; size: number }[] {
	const h = hash(name);
	const trip = /^(Japan|NZ|Travel|Photos|Family|Concerts|CameraRoll|Muffin|RAW|Garden)/.test(name);
	const n = 6 + (h % 5);
	const docs = [
		'Notes.md',
		'Summary.pdf',
		'Budget.xlsx',
		'Scan 01.pdf',
		'Scan 02.pdf',
		'Draft.docx',
		'Checklist.txt',
		'Contacts.csv',
		'Readme.md',
		'Archive.zip'
	];
	return range(n, (i) =>
		trip
			? i === n - 1
				? `Clip ${1 + (hash(i + name + i) % 9)}.mp4`
				: `IMG_${2100 + (h % 700) + i * 3}.jpg`
			: docs[(h + i) % docs.length]
	).map((file, i) => {
		const k = hash(i + name + i);
		const MB = 1024 * 1024;
		if (file.endsWith('.mp4')) return { name: file, size: (40 + (k % 160)) * MB };
		if (/\.(jpg|zip)$/.test(file)) return { name: file, size: (1 + (k % 70) / 16) * MB };
		return { name: file, size: (4 + (k % 900)) * 1024 };
	});
}

// --- edge: the awkward cases. A tree of folders; a number is that many files. ---
type Tree = { files?: number; [name: string]: Tree | number | undefined };
const LONG =
	'A very long folder name that somebody really did type out in full, including the year 2024 and a (final) (v2) suffix';
const EDGE: Tree = {
	files: 3,
	'45 folders': Object.fromEntries(range(45, (i) => [`Folder ${pad(i + 1)}`, { files: i % 4 }])),
	'Loose only': { files: 8 },
	Accordions: {
		files: 2,
		'17 subfolders': {
			files: 4,
			...Object.fromEntries(range(17, (i) => [`Section ${pad(i + 1)}`, { files: 2 }]))
		},
		'6 and no files': Object.fromEntries(range(6, (i) => [`Part ${i + 1}`, { files: 1 }])),
		'5 and files': {
			files: 2,
			...Object.fromEntries(range(5, (i) => [`Part ${i + 1}`, { files: 1 }]))
		},
		'Loose files': { files: 1, 'Loose files': { files: 5 } }
	},
	Deep: {
		One: {
			files: 1,
			Two: { files: 2, Three: { files: 3, Four: { files: 4, Five: { files: 5, Six: {} } } } }
		},
		Envelopes: { Pocket: { files: 1, 'Sixty files': { files: 60 }, Empty: {} } }
	},
	[LONG]: { files: 1, [LONG]: { files: 3, [LONG]: { files: 2, [LONG]: { files: 1 } } } },
	'100% #1? a&b=c': { '50% off #2?': { files: 2, 'q? #%41': { files: 2 } } }
};

function node(path: string[]): Tree | undefined {
	return path.reduce<Tree | undefined>((t, name) => {
		const next = t && Object.hasOwn(t, name) ? t[name] : undefined;
		return typeof next === 'object' ? next : undefined;
	}, EDGE);
}
const kids = (t: Tree) => Object.keys(t).filter((k) => typeof t[k] === 'object');

// --- what the routes ask for ---
export function fixtureIndex(root: string): CabinetIndex | null {
	const index = (files: number, drawers: IndexDrawer[]): CabinetIndex => ({
		name: root,
		path: `/cloud/${root}`,
		modified: modified(hash('UnfiledLoose files')),
		files,
		drawers
	});
	if (root === 'empty') return index(0, []);
	if (root === 'zt')
		return index(
			7,
			ZT.map(([label, names]) => ({
				name: label,
				modified: modified(hash(label)),
				files: 0,
				folders: names.map((name) => ({
					name,
					modified: modified(hash(label + name)),
					folders: ztSubs([label, name]),
					files: ztFiles(name).length
				}))
			}))
		);
	if (root === 'edge')
		return index(
			EDGE.files ?? 0,
			kids(EDGE).map((label) => {
				const a = node([label])!;
				return {
					name: label,
					modified: modified(hash(label)),
					files: a.files ?? 0,
					folders: kids(a).map((name) => {
						const b = node([label, name])!;
						return {
							name,
							modified: modified(hash(label + name)),
							folders: kids(b),
							files: b.files ?? 0
						};
					})
				};
			})
		);
	return null;
}

export function fixtureEntries(root: string, path: string[], loose: boolean): Entry[] | null {
	const at = `/cloud/${root}/${path.join('/')}`;
	const entry = (name: string, type: 'file' | 'directory', size = 0): Entry => ({
		basename: name,
		filename: `${at}/${name}`,
		type,
		size,
		lastmod: modified(hash(at + name))
	});
	if (root === 'zt') {
		const last = path.at(-1) ?? 'Loose files';
		const deep = path.length > 2 || (loose && path.length === 2);
		const name = !deep ? last : loose ? `${last}loose` : path.join('/');
		const files = ztFiles(deep && /^(Japan|NZ)/.test(path[0]) ? path[0] + name : name);
		const subs = loose || path.length < 3 ? [] : ztSubs(path);
		return [
			...subs.map((s) => entry(s, 'directory')),
			// the sample trims its papers next to envelopes; real folders show every file
			...files
				.slice(0, subs.length ? 10 - Math.min(5, subs.length) : undefined)
				.map((f) => entry(f.name, 'file', f.size))
		];
	}
	const t = root === 'edge' ? node(path) : undefined;
	if (!t) return null;
	return [
		...(loose ? [] : kids(t).map((name) => entry(name, 'directory'))),
		...range(t.files ?? 0, (i) => `Document ${pad(i + 1)}.pdf`).map((name, i) =>
			entry(name, 'file', (i + 1) * 77_000)
		)
	];
}
