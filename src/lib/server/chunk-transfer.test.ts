import { test, expect, afterEach } from 'bun:test';
import { rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import {
	createChunkTransfer,
	getTransfer,
	canWriteChunk,
	markDone,
	writeChunk,
	claimFinalize,
	releaseFinalize,
	cleanupStaleTransfers
} from './chunk-transfer';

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
const stale = () => Date.now() - 31 * 60 * 1000;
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

test('a transfer started over 30 minutes ago that received a chunk recently survives cleanup', async () => {
	const t = await createChunkTransfer(meta({ transferId: 'aa12bb34' }));
	dirs.push(t!.dir);
	t!.createdAt = stale();
	t!.lastActivity = stale();

	await writeChunk(t!, 0, Buffer.from('x'));
	await cleanupStaleTransfers();

	expect(getTransfer('aa12bb34')).toBe(t!);
	expect(existsSync(t!.dir)).toBe(true);
});

test('a resume init counts as activity for cleanup', async () => {
	const t = await createChunkTransfer(meta({ transferId: 'bb12cc34' }));
	dirs.push(t!.dir);
	t!.createdAt = stale();
	t!.lastActivity = stale();

	const again = await createChunkTransfer(meta({ transferId: 'bb12cc34' }));
	await cleanupStaleTransfers();

	expect(again).toBe(t!);
	expect(getTransfer('bb12cc34')).toBe(t!);
	expect(existsSync(t!.dir)).toBe(true);
});

test('a resume recreates a missing chunk folder', async () => {
	const t = await createChunkTransfer(meta({ transferId: 'ee12ff34' }));
	dirs.push(t!.dir);
	await rm(t!.dir, { recursive: true });

	const again = await createChunkTransfer(meta({ transferId: 'ee12ff34' }));
	await writeChunk(again!, 0, Buffer.from('x'));

	expect(again).toBe(t!);
	expect(existsSync(t!.dir)).toBe(true);
});

test('a transfer being saved to storage survives cleanup', async () => {
	const t = await createChunkTransfer(meta({ transferId: 'cc12dd34' }));
	dirs.push(t!.dir);
	t!.createdAt = stale();
	t!.lastActivity = stale();
	expect(claimFinalize(t!)).toBe(true);

	await cleanupStaleTransfers();

	expect(getTransfer('cc12dd34')).toBe(t!);
	expect(existsSync(t!.dir)).toBe(true);
});

test('a transfer whose save failed after over 30 minutes survives the next cleanup', async () => {
	const t = await createChunkTransfer(meta({ transferId: 'aa34bb56' }));
	dirs.push(t!.dir);
	await writeChunk(t!, 0, Buffer.from('x'));
	t!.createdAt = stale();
	t!.lastActivity = stale();
	expect(claimFinalize(t!)).toBe(true);

	releaseFinalize(t!);
	await cleanupStaleTransfers();

	expect(getTransfer('aa34bb56')).toBe(t!);
	expect(existsSync(t!.dir)).toBe(true);

	t!.lastActivity = stale();
	await cleanupStaleTransfers();

	expect(getTransfer('aa34bb56')).toBeUndefined();
	expect(existsSync(t!.dir)).toBe(false);
});

test('a finished transfer saved after over 30 minutes survives the next cleanup', async () => {
	const t = await createChunkTransfer(meta({ transferId: 'bb34cc56' }));
	dirs.push(t!.dir);
	t!.createdAt = stale();
	t!.lastActivity = stale();
	expect(claimFinalize(t!)).toBe(true);

	await markDone(t!);
	await cleanupStaleTransfers();

	expect(getTransfer('bb34cc56')).toBe(t!);
	expect(t!.done).toBe(true);

	t!.lastActivity = stale();
	await cleanupStaleTransfers();

	expect(getTransfer('bb34cc56')).toBeUndefined();
});

test('a transfer idle for over 30 minutes is removed with its chunk folder', async () => {
	const t = await createChunkTransfer(meta({ transferId: 'dd12ee34' }));
	dirs.push(t!.dir);
	await writeChunk(t!, 0, Buffer.from('x'));
	t!.lastActivity = stale();
	expect(existsSync(t!.dir)).toBe(true);

	await cleanupStaleTransfers();

	expect(getTransfer('dd12ee34')).toBeUndefined();
	expect(existsSync(t!.dir)).toBe(false);
});
