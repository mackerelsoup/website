import { describe, expect, test } from 'bun:test';
import {
	addPicks,
	binding,
	canMoveInto,
	moveTargets,
	buildCabinet,
	cabinetFor,
	cabinetHref,
	fileKind,
	flattenLabel,
	placeFolders,
	pocketCount,
	stagger,
	type CabinetIndex,
	type IndexFolder
} from './model';
import { ACCORDIONS } from './accordion-geometry';

const folder = (name: string, folders: string[] = [], files = 1): IndexFolder => ({
	name,
	modified: '',
	folders,
	files
});
const cabinet = (drawers: CabinetIndex['drawers'], files = 0): CabinetIndex => ({
	name: 'zt',
	path: '/cloud/zt',
	modified: '',
	files,
	drawers
});
const many = (n: number) => Array.from({ length: n }, (_, i) => folder(`f${i}`));

describe('buildCabinet', () => {
	test('an empty root has no drawers, an empty drawer still exists', () => {
		expect(buildCabinet(cabinet([])).bays).toEqual([]);
		const { bays, folders } = buildCabinet(
			cabinet([{ name: 'a', modified: '', folders: [], files: 0 }])
		);
		expect(bays.length).toBe(1);
		expect(folders).toEqual([]);
	});

	test('45 folders run on into drawers of 16 to 20, the same way every time', () => {
		const index = cabinet([{ name: 'big', modified: '', folders: many(45), files: 2 }]);
		const { bays, folders } = buildCabinet(index);
		expect(folders.length).toBe(46);
		expect(bays.map((b) => b.part)).toEqual([1, 2, 3]);
		expect(bays.every((b) => b.of === 3 && b.group === 0)).toBe(true);
		for (const d of [0, 1]) {
			const n = folders.filter((f) => f.bay === d).length;
			expect(n).toBeGreaterThanOrEqual(16);
			expect(n).toBeLessThanOrEqual(20);
		}
		expect(folders[45]).toMatchObject({ loose: true, path: ['big'], key: '/big?loose', bay: 2 });
		expect(buildCabinet(index)).toEqual({ bays, folders });
	});

	test('root files get an Unfiled drawer at the end; real lookalike names stay distinct', () => {
		const { bays, folders } = buildCabinet(
			cabinet([{ name: 'Unfiled', modified: '', folders: [folder('Loose files')], files: 3 }], 1)
		);
		expect(bays.map((b) => b.unfiled)).toEqual([false, true]);
		expect(new Set(folders.map((f) => f.key)).size).toBe(3);
	});
});

test('every binding a pocket count can produce has matching accordion art', () => {
	for (let subs = 1; subs <= 30; subs++) {
		for (const files of [0, 1]) {
			const n = pocketCount({ folders: Array(subs).fill('x'), files });
			for (const id of ['a/a', 'a/b']) {
				expect(ACCORDIONS[`a${n > 6 ? 12 : 6}_${binding(id, n)}`]).toBeDefined();
			}
		}
	}
	expect(pocketCount({ folders: [], files: 9 })).toBe(0);
});

test('awkward names survive the URL', () => {
	const path = ['a b', '50% #1?', 'x&y=z', 'é/'.slice(0, 1)];
	const url = new URL(cabinetHref('/cloud/zt', path, true), 'http://x');
	expect(url.pathname.split('/').slice(3).map(decodeURIComponent)).toEqual(path);
	expect(url.searchParams.has('loose')).toBe(true);
	expect(url.hash).toBe('');
});

test('placement: nearer is larger, the selected folder lifts, misses dim', () => {
	const { folders } = buildCabinet(
		cabinet([{ name: 'a', modified: '', folders: many(12), files: 0 }])
	);
	const rest = placeFolders(folders, { selected: null, hovered: null });
	expect(rest[11].scale).toBeGreaterThan(rest[0].scale);
	const up = placeFolders(folders, {
		selected: folders[11].key,
		hovered: null,
		hit: (f) => f !== folders[0]
	});
	expect(up[11].y).toBe(rest[11].y - 30);
	expect(up[0].brightness).toBe(0.38);
});

test('60 items have all started within about 700ms', () => {
	expect(stagger(9)).toBe(405);
	expect(260 + stagger(59)).toBeLessThanOrEqual(710);
});

test('fileKind', () => {
	expect(['a.JPG', 'b.xlsx', 'c.tar.gz', 'd.svelte', 'Makefile', '.env'].map(fileKind)).toEqual([
		'Photo',
		'Sheet',
		'Archive',
		'File',
		'File',
		'File'
	]);
});

test('flattened labels stay within 1.4px of the perspective ones across the lettering', () => {
	const nums = (s: string) =>
		s
			.slice(s.indexOf('(') + 1, -1)
			.split(',')
			.map(Number);
	let worst = 0;
	for (const { m } of Object.values(ACCORDIONS)) {
		for (const [part, matrix] of Object.entries(m)) {
			const [w, h] = part === 'front' ? [400, 104] : [256, 73];
			const p = nums(matrix);
			const f = nums(flattenLabel(matrix, w, h));
			// the text box: 14px padding each side, letters in the middle half
			for (const x of [14, w / 2, w - 14]) {
				for (const y of [h / 4, h / 2, (h * 3) / 4]) {
					const depth = p[3] * x + p[7] * y + 1;
					const dx = (p[0] * x + p[4] * y + p[12]) / depth - (f[0] * x + f[2] * y + f[4]);
					const dy = (p[1] * x + p[5] * y + p[13]) / depth - (f[1] * x + f[3] * y + f[5]);
					worst = Math.max(worst, Math.hypot(dx, dy));
				}
			}
		}
	}
	expect(worst).toBeLessThan(1.4);
});

test('only unreserved folders one level below /cloud are cabinets', () => {
	expect(cabinetFor('/cloud/zt')).toBe('/cloud/zt');
	expect(cabinetFor('/cloud/a #1? 50%/')).toBe('/cloud/a%20%231%3F%2050%25');
	for (const p of [
		'/',
		'/cloud',
		'/cloud/',
		'/cloud/zt/a',
		'/other/zt',
		'/cloud/files',
		'/cloud/api'
	])
		expect(cabinetFor(p)).toBeNull();
});

test('an item cannot move into itself, below itself or to where it is', () => {
	expect(canMoveInto('/cloud/zt/a', '/cloud/zt/a')).toBe(false);
	expect(canMoveInto('/cloud/zt/a', '/cloud/zt/a/b')).toBe(false);
	expect(canMoveInto('/cloud/zt/a', '/cloud/zt')).toBe(false);
	expect(canMoveInto('/cloud/zt/a', '/cloud/zt/ab')).toBe(true);
	expect(canMoveInto('/cloud/zt/a/b', '/cloud/zt')).toBe(true);
});

test('ticking a folder replaces what is inside it, and the other way round', () => {
	const at = (...paths: string[]) => paths.map((path) => ({ path }));
	expect(addPicks(at('/r/A/x', '/r/B/x'), at('/r/A'))).toEqual(at('/r/B/x', '/r/A'));
	expect(addPicks(at('/r/A', '/r/B'), at('/r/A/x'))).toEqual(at('/r/B', '/r/A/x'));
	expect(addPicks(at('/r/A'), at('/r/Ab', '/r/A'))).toEqual(at('/r/Ab', '/r/A'));
});

test('move targets leave out every folder that one of the items rules out', () => {
	const x = { modified: '', files: 0 };
	const index = {
		...x,
		name: 'zt',
		path: '/cloud/zt',
		drawers: [
			{ ...x, name: 'A', folders: [{ ...x, name: 'one', folders: ['deep'] }] },
			{ ...x, name: 'B', folders: [] }
		]
	};
	expect(
		moveTargets(index, ['/cloud/zt/A/one'], ['/cloud/zt/A/one/deep/er', '/cloud/zt/B'])
	).toEqual(['/cloud/zt', '/cloud/zt/B']);
	expect(moveTargets(index, ['/cloud/zt/A/one/deep/f.txt'], [])).toEqual([
		'/cloud/zt',
		'/cloud/zt/A',
		'/cloud/zt/A/one',
		'/cloud/zt/B'
	]);
});
