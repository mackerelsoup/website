import { test, expect } from 'bun:test';
import { cancellableTransfers, type ChunkTransfer } from './chunk-transfer';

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
