import { test, expect } from 'bun:test';
import { cancellableTransfers, initCancelVerdict, type ChunkTransfer } from './chunk-transfer';

function transfer(over: Partial<ChunkTransfer>): ChunkTransfer {
	return {
		transferId: 'aaaa0000',
		uploadId: 'batch-1',
		destPath: '/docs',
		filename: 'a.bin',
		size: 10,
		totalChunks: 2,
		createdAt: 0,
		dir: '/tmp/cloud-uploads/aaaa0000',
		finalizing: false,
		done: false,
		...over
	};
}

test('a cancel only reaches transfers of its own batch', () => {
	const all = [transfer({ transferId: 'a1' }), transfer({ transferId: 'b1', uploadId: 'batch-2' })];
	expect(cancellableTransfers(all, 'batch-1').map((t) => t.transferId)).toEqual(['a1']);
	expect(cancellableTransfers(all, 'batch-2').map((t) => t.transferId)).toEqual(['b1']);
});

test('transfers already saving or done are left for finalize to clean up', () => {
	const all = [
		transfer({ transferId: 'receiving' }),
		transfer({ transferId: 'saving', finalizing: true }),
		transfer({ transferId: 'done', done: true })
	];
	expect(cancellableTransfers(all, 'batch-1').map((t) => t.transferId)).toEqual(['receiving']);
});

test('an unknown batch cancels nothing', () => {
	expect(cancellableTransfers([transfer({})], 'nope')).toEqual([]);
	expect(cancellableTransfers([], 'batch-1')).toEqual([]);
});

test('an init for a live batch registers normally', () => {
	expect(initCancelVerdict(undefined, false)).toEqual({ refuse: false, removeDir: false });
	expect(initCancelVerdict(undefined, true)).toEqual({ refuse: false, removeDir: false });
});

test('an init for a cancelled batch is refused, dir or not', () => {
	// tombstone seen before anything was created — nothing to clean up
	expect(initCancelVerdict(1000, false)).toEqual({ refuse: true, removeDir: false });
	// tombstone landed while the init was parked on its mkdir — the fresh dir goes again
	expect(initCancelVerdict(1000, true)).toEqual({ refuse: true, removeDir: true });
});
