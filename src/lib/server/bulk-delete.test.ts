import { test, expect } from 'bun:test';
import { deleteManyItems } from './bulk-delete';

/** Fake WebDAV delete: records every call and fails for the paths named in `broken`. */
function storage(broken: string[] = []) {
	const calls: { path: string; isDirectory: boolean }[] = [];
	const del = async (path: string, isDirectory: boolean) => {
		calls.push({ path, isDirectory });
		if (broken.includes(path)) throw new Error('503 Service Unavailable');
	};
	return { del, calls };
}

test('every item is deleted when storage is healthy', async () => {
	const { del, calls } = storage();
	expect(await deleteManyItems(['/a/x.txt', '/a/sub'], [false, true], del)).toEqual([]);
	expect(calls).toEqual([
		{ path: '/a/x.txt', isDirectory: false },
		{ path: '/a/sub', isDirectory: true }
	]);
});

test('one failing item names it and the rest stay deleted', async () => {
	const { del, calls } = storage(['/a/gone.txt']);
	const failed = await deleteManyItems(
		['/a/keep.txt', '/a/gone.txt', '/a/also-kept.txt'],
		[false, false, false],
		del
	);
	expect(failed).toEqual(['gone.txt']);
	expect(calls.map((c) => c.path)).toEqual(['/a/keep.txt', '/a/gone.txt', '/a/also-kept.txt']);
});

test('several failing items are all named, in input order', async () => {
	const { del } = storage(['/a/1', '/a/3']);
	expect(
		await deleteManyItems(['/a/1', '/a/2', '/a/3', '/a/4'], [true, false, true, false], del)
	).toEqual(['1', '3']);
});

test('a batch where everything fails names every item', async () => {
	const { del } = storage(['/a/x', '/a/y']);
	expect(await deleteManyItems(['/a/x', '/a/y'], [false, false], del)).toEqual(['x', 'y']);
});

test('paths without a directory part report the whole name', async () => {
	const { del } = storage(['x.txt']);
	expect(await deleteManyItems(['x.txt'], [false], del)).toEqual(['x.txt']);
});

test('an empty selection deletes nothing and fails nothing', async () => {
	const { del, calls } = storage();
	expect(await deleteManyItems([], [], del)).toEqual([]);
	expect(calls).toEqual([]);
});
