import { describe, expect, test } from 'bun:test';
import type { FileStat } from 'webdav';
import { limiter, loadCabinetIndex, loadContents } from './cabinet-index';

const TREE: Record<string, string[]> = {
	'/cloud/zt': ['b/', 'A/', 'secret/', 'note.txt'],
	'/cloud/zt/A': ['two/', 'one/', 'x.txt'],
	'/cloud/zt/A/one': ['sub/', 'hidden/', 'y.txt'],
	'/cloud/zt/A/two': [],
	'/cloud/zt/b': [],
	'/cloud/zt/secret': ['plans/']
};
const listed: string[] = [];
const list = async (path: string) => {
	listed.push(path);
	if (!TREE[path]) throw Object.assign(new Error('gone'), { status: 404 });
	return TREE[path].map((n) => {
		const basename = n.replace('/', '');
		return {
			basename,
			filename: `${path}/${basename}`,
			type: n.endsWith('/') ? 'directory' : 'file',
			size: 1,
			lastmod: 'Tue, 01 Dec 2026 10:00:00 GMT',
			etag: 'e'
		} as FileStat;
	});
};
const canSee = (p: string) => !/secret|hidden/.test(p);

describe('loadCabinetIndex', () => {
	test('sorts by name and never lists or names a denied folder', async () => {
		listed.length = 0;
		const index = await loadCabinetIndex('/cloud/zt', list, canSee);
		expect(index).toMatchObject({ name: 'zt', path: '/cloud/zt', files: 1 });
		expect(index.drawers.map((d) => d.name)).toEqual(['A', 'b']);
		expect(index.drawers[0]).toMatchObject({
			files: 1,
			folders: [
				{ name: 'one', folders: ['sub'], files: 1 },
				{ name: 'two', folders: [], files: 0 }
			]
		});
		expect(JSON.stringify(index)).not.toMatch(/secret|hidden|plans/);
		expect(listed).not.toContain('/cloud/zt/secret');
	});

	test('a folder that vanished is shown empty; a missing root or a storage fault is an error', async () => {
		const failing = (at: string, status?: number) => (p: string) =>
			p === at ? Promise.reject(Object.assign(new Error(), { status })) : list(p);
		const index = await loadCabinetIndex('/cloud/zt', failing('/cloud/zt/A/one', 404), canSee);
		expect(index.drawers[0].folders[0]).toMatchObject({ name: 'one', folders: [], files: 0 });
		expect(
			loadCabinetIndex('/cloud/zt', failing('/cloud/zt/A/one', 500), canSee)
		).rejects.toThrow();
		expect(loadCabinetIndex('/cloud/nope', list, canSee)).rejects.toThrow('gone');
	});
});

test('loadContents: loose leaves out folders, and only the shown fields are sent', async () => {
	const allow = { canSee, canEdit: (p: string) => p.endsWith('y.txt') };
	const names = async (loose: boolean) =>
		(await loadContents('/cloud/zt/A/one', loose, list, allow)).entries.map((e) => e.basename);
	expect(await names(false)).toEqual(['sub', 'y.txt']);
	expect(await names(true)).toEqual(['y.txt']);
	const [file] = (await loadContents('/cloud/zt/A/one', true, list, allow)).entries;
	expect(file).not.toHaveProperty('etag');
	expect(file.edit).toBe(true);
});

test('loadContents: only /cloud names the folders one may not open', async () => {
	const entry = (filename: string, type: string) => ({
		filename,
		type,
		basename: filename.slice(filename.lastIndexOf('/') + 1),
		size: 7,
		lastmod: 'then'
	});
	const some = async (path: string) =>
		[
			entry(`${path}/secret b`, 'directory'),
			entry(`${path}/mine`, 'directory'),
			entry(`${path}/hidden a`, 'directory'),
			entry(`${path}/secret.txt`, 'file')
		] as never;
	const load = (path: string) => loadContents(path, false, some, { canSee, canEdit: canSee });
	const top = await load('/cloud');
	expect(top.entries.map((e) => e.basename)).toEqual(['mine']);
	expect(top.locked).toEqual(['hidden a', 'secret b']);
	expect(JSON.stringify(await load('/cloud/zt'))).not.toMatch(/secret|hidden/);
});

test('limiter never runs more than its maximum, and a failure frees the slot', async () => {
	const limit = limiter(2);
	let running = 0;
	let most = 0;
	const results = await Promise.allSettled(
		Array.from({ length: 9 }, (_, i) =>
			limit(async () => {
				most = Math.max(most, ++running);
				await new Promise((r) => setTimeout(r, 2));
				running--;
				if (i % 3 === 0) throw new Error();
				return i;
			})
		)
	);
	expect(most).toBe(2);
	expect(results.filter((r) => r.status === 'fulfilled').length).toBe(6);
});
