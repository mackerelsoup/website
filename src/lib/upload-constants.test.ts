import { test, expect } from 'bun:test';
import { CHUNK_SIZE, computeTransferId, isValidUploadInit, totalChunks } from './upload-constants';

const ok = { size: CHUNK_SIZE + 1, totalChunks: 2, fileIndex: 0, totalFiles: 3 };

test('isValidUploadInit accepts consistent fields', () => {
	expect(isValidUploadInit(ok)).toBe(true);
	expect(isValidUploadInit({ size: CHUNK_SIZE, totalChunks: 1, fileIndex: 2, totalFiles: 3 })).toBe(
		true
	);
});

test('isValidUploadInit rejects non-integer, negative or non-numeric fields', () => {
	for (const field of ['size', 'totalChunks', 'fileIndex', 'totalFiles'] as const) {
		for (const bad of [-1, 1.5, NaN, Infinity, '2', null, undefined]) {
			expect([field, bad, isValidUploadInit({ ...ok, [field]: bad })]).toEqual([field, bad, false]);
		}
	}
});

test('isValidUploadInit needs fileIndex < totalFiles', () => {
	expect(isValidUploadInit({ ...ok, fileIndex: 3 })).toBe(false);
	expect(isValidUploadInit({ ...ok, fileIndex: 2, totalFiles: 2 })).toBe(false);
	expect(isValidUploadInit({ ...ok, totalFiles: 0 })).toBe(false);
});

test('isValidUploadInit ties totalChunks to ceil(size / CHUNK_SIZE)', () => {
	expect(isValidUploadInit({ ...ok, totalChunks: 1 })).toBe(false);
	expect(isValidUploadInit({ ...ok, totalChunks: 3 })).toBe(false);
	expect(totalChunks(CHUNK_SIZE + 1)).toBe(2);
	expect(totalChunks(0)).toBe(1);
});

test('isValidUploadInit treats an empty file as one chunk', () => {
	expect(isValidUploadInit({ size: 0, totalChunks: 1, fileIndex: 0, totalFiles: 1 })).toBe(true);
	expect(isValidUploadInit({ size: 0, totalChunks: 0, fileIndex: 0, totalFiles: 1 })).toBe(false);
});

test('computeTransferId is deterministic per login and separates users', async () => {
	const mine = await computeTransferId('alice', '/mine', 'a.txt', 10, 20);
	expect(await computeTransferId('alice', '/mine', 'a.txt', 10, 20)).toBe(mine);
	expect(await computeTransferId('bob', '/mine', 'a.txt', 10, 20)).not.toBe(mine);
	expect(await computeTransferId('alice', '/theirs', 'a.txt', 10, 20)).not.toBe(mine);
});
