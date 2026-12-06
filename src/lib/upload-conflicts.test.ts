import { test, expect } from 'bun:test';
import { keepBothRenames, renameCandidate } from './upload-conflicts';

/** Fake server folder: `probe` answers which of the asked names exist there. */
function server(...names: string[]) {
	const files = new Set(names);
	return async (probes: string[]) => probes.filter((p) => files.has(p));
}

test('renameCandidate inserts the counter before the extension', () => {
	expect(renameCandidate('a.txt', 1)).toBe('a (1).txt');
	expect(renameCandidate('a.txt', 12)).toBe('a (12).txt');
	expect(renameCandidate('photos/report.docx', 2)).toBe('photos/report (2).docx');
	expect(renameCandidate('archive.tar.gz', 1)).toBe('archive.tar (1).gz');
});

test('renameCandidate suffixes extensionless names and dotfiles', () => {
	expect(renameCandidate('README', 1)).toBe('README (1)');
	expect(renameCandidate('sub/.gitignore', 3)).toBe('sub/.gitignore (3)');
	expect(renameCandidate('a.', 1)).toBe('a. (1)');
});

test('no clash renames nothing and never probes', async () => {
	let called = 0;
	const probe = async (names: string[]) => {
		called++;
		return names;
	};
	const final = await keepBothRenames(['a.txt', 'b/c.txt'], [], probe);
	expect(final).toEqual([undefined, undefined]);
	expect(called).toBe(0);
});

test('one clash becomes name (1).ext', async () => {
	const final = await keepBothRenames(['a.txt', 'b.txt'], ['a.txt'], server('a.txt'));
	expect(final).toEqual(['a (1).txt', undefined]);
});

test('relative paths keep their folder when renamed', async () => {
	const final = await keepBothRenames(
		['sub/readme.md'],
		['sub/readme.md'],
		server('sub/readme.md')
	);
	expect(final).toEqual(['sub/readme (1).md']);
});

test('a proposal that also exists on the server bumps to (2)', async () => {
	// server has the original and the first candidate from an earlier keep-both
	const final = await keepBothRenames(['a.txt'], ['a.txt'], server('a.txt', 'a (1).txt'));
	expect(final).toEqual(['a (2).txt']);
});

test('a rename never lands on another batch target', async () => {
	// 'a (1).txt' is itself in the batch (and free on the server), so the
	// clashing 'a.txt' must move past it
	const final = await keepBothRenames(['a.txt', 'a (1).txt'], ['a.txt'], server('a.txt'));
	expect(final).toEqual(['a (2).txt', undefined]);
});

test('two clashing files with the same name get distinct renames', async () => {
	const final = await keepBothRenames(['a.txt', 'a.txt'], ['a.txt'], server('a.txt'));
	expect(final).toEqual(['a (1).txt', 'a (2).txt']);
});

test('several clashes resolve independently in their own folders', async () => {
	const onServer = server('x/f.txt', 'y/f.txt');
	const final = await keepBothRenames(
		['x/f.txt', 'y/f.txt', 'z/f.txt'],
		['x/f.txt', 'y/f.txt'],
		onServer
	);
	expect(final).toEqual(['x/f (1).txt', 'y/f (1).txt', undefined]);
});
