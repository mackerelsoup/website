import { expect, test } from 'bun:test';
import type { FileStat } from 'webdav';
import { holds, MAX_FOUND, search } from './tree';

const TREE: Record<string, string[]> = {
	'/r': ['notes/', 'secret/', 'broken/', 'a.txt'],
	'/r/notes': ['deep/', 'Notes.md'],
	'/r/notes/deep': ['old notes.txt'],
	'/r/secret': ['notes on you.txt'],
	'/many': Array.from({ length: 400 }, (_, i) => `note ${i}`)
};
const list = async (path: string) => {
	if (!TREE[path]) throw new Error('unreadable');
	return TREE[path].map((n) => {
		const basename = n.replace('/', '');
		const type = n.endsWith('/') ? 'directory' : 'file';
		return { basename, filename: `${path}/${basename}`, type, size: 1, lastmod: '' } as FileStat;
	});
};
const canSee = (p: string) => !p.includes('secret');
const allow = { canSee, canEdit: () => false };
const never = () => false;

test('search covers every level, and neither lists nor enters what may not be seen', async () => {
	const { found, whole } = await search('/r', ' NOTES ', list, allow, never);
	expect(found.map((e) => e.filename).sort()).toEqual([
		'/r/notes',
		'/r/notes/Notes.md',
		'/r/notes/deep/old notes.txt'
	]);
	expect(whole).toBe(false); // one folder could not be read
});

test('search stops at its limit and says that there is more', async () => {
	const { found, whole } = await search('/many', 'note', list, allow, never);
	expect(found.length).toBe(MAX_FOUND);
	expect(whole).toBe(false);
});

test('search fails when its own folder cannot be read, and ends when told to stop', async () => {
	expect(search('/r/broken', 'x', list, allow, never)).rejects.toThrow();
	expect(await search('/r', 'notes', list, allow, () => true)).toEqual({ found: [], whole: false });
});

test('holds counts one level, or everything below', async () => {
	expect(await holds('/r', false, list, canSee, never)).toEqual({
		folders: 2,
		files: 1,
		whole: true
	});
	expect(await holds('/r/notes', true, list, canSee, never)).toEqual({
		folders: 1,
		files: 2,
		whole: true
	});
	expect((await holds('/r', true, list, canSee, never)).whole).toBe(false);
});
