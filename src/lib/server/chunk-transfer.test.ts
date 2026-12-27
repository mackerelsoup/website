import { test, expect, afterEach } from 'bun:test';
import { rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { createChunkTransfer, getTransfer, canWriteChunk, markDone } from './chunk-transfer';

type Meta = Parameters<typeof createChunkTransfer>[0];

const meta = (over: Partial<Meta> = {}): Meta => ({
	transferId: 'ab12cd34',
	owner: 'alice',
	destPath: '/mine',
	filename: 'a.txt',
	size: 10,
	totalChunks: 1,
	conflict: 'skip',
	...over
});

const dirs: string[] = [];
afterEach(async () => {
	while (dirs.length) await rm(dirs.pop()!, { recursive: true, force: true });
});

test('two concurrent first inits end with one record and one chunk dir', async () => {
	const [a, b] = await Promise.all([
		createChunkTransfer(meta({ transferId: 'aa11bb22' })),
		createChunkTransfer(meta({ transferId: 'aa11bb22', destPath: '/other', filename: 'b.txt' }))
	]);
	dirs.push(a!.dir);

	// one record: the second init got the first one's entry instead of overwriting it
	expect(a).toBe(b);
	expect(getTransfer('aa11bb22')).toBe(a!);
	// the winner's metadata survived, and both inits point at the single chunk dir
	expect(a!.destPath).toBe('/mine');
	expect(a!.filename).toBe('a.txt');
	expect(b!.dir).toBe(a!.dir);
	expect(existsSync(a!.dir)).toBe(true);
});

test("another login's init is refused with null (409), leaving the record intact", async () => {
	const t = await createChunkTransfer(meta({ transferId: 'cc33dd44' }));
	dirs.push(t!.dir);

	expect(await createChunkTransfer(meta({ transferId: 'cc33dd44', owner: 'bob' }))).toBeNull();
	expect(
		await createChunkTransfer(meta({ transferId: 'cc33dd44', owner: 'bob', destPath: '/x' }))
	).toBeNull();

	// still alice's transfer, untouched
	expect(getTransfer('cc33dd44')?.owner).toBe('alice');
	expect(getTransfer('cc33dd44')?.filename).toBe('a.txt');
});

test('a chunk PUT by another login is forbidden (403)', async () => {
	const t = await createChunkTransfer(meta({ transferId: 'ee55ff66' }));
	dirs.push(t!.dir);

	expect(canWriteChunk(t!, 'alice')).toBe(true);
	expect(canWriteChunk(t!, 'bob')).toBe(false);
	expect(canWriteChunk(t!, undefined)).toBe(false);
});

test('a finished transfer keeps its owner; the same login may start over', async () => {
	const t = await createChunkTransfer(meta({ transferId: 'fa77bc01' }));
	dirs.push(t!.dir);
	await markDone(t!);

	// the tombstone still belongs to alice
	expect(await createChunkTransfer(meta({ transferId: 'fa77bc01', owner: 'bob' }))).toBeNull();

	// same owner re-uploading starts a fresh transfer
	const again = await createChunkTransfer(meta({ transferId: 'fa77bc01' }));
	dirs.push(again!.dir);
	expect(again!.done).toBe(false);
	expect(again!.owner).toBe('alice');
	expect(existsSync(again!.dir)).toBe(true);
});
