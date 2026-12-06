import { test, expect } from 'bun:test';
import { emitUploadEvent, getOrCreateUploadSession, uploads } from './upload-state';

test('the first login is bound to the session and any other login is refused', () => {
	const session = getOrCreateUploadSession('id-bind', 'alice');
	expect(session?.login).toBe('alice');
	expect(getOrCreateUploadSession('id-bind', 'alice')).toBe(session);
	expect(getOrCreateUploadSession('id-bind', 'bob')).toBe(null);
});

test('a session is created on demand for a fresh id', () => {
	expect(uploads.has('id-fresh')).toBe(false);
	expect(getOrCreateUploadSession('id-fresh', 'alice')?.login).toBe('alice');
	expect(uploads.has('id-fresh')).toBe(true);
});

test('events for an unknown id are dropped without creating a session', () => {
	emitUploadEvent('id-unknown', { type: 'complete' });
	expect(uploads.has('id-unknown')).toBe(false);
});

test('saving events collapse to the latest per file, terminal events are kept', () => {
	const id = 'id-bounded';
	getOrCreateUploadSession(id, 'alice');
	for (let written = 1; written <= 1000; written++) {
		emitUploadEvent(id, { type: 'saving', filename: 'big.iso', written, total: 1000 });
	}
	emitUploadEvent(id, { type: 'saving', filename: 'small.txt', written: 5, total: 5 });
	emitUploadEvent(id, { type: 'error', message: 'failed to save file' });
	expect(uploads.get(id)!.events).toEqual([
		{ type: 'saving', filename: 'big.iso', written: 1000, total: 1000 },
		{ type: 'saving', filename: 'small.txt', written: 5, total: 5 },
		{ type: 'error', message: 'failed to save file' }
	]);
});

test('saving events stay bounded when several files interleave', () => {
	const id = 'id-interleaved';
	getOrCreateUploadSession(id, 'alice');
	for (let written = 1; written <= 100; written++) {
		emitUploadEvent(id, { type: 'saving', filename: 'a.iso', written, total: 100 });
		emitUploadEvent(id, { type: 'saving', filename: 'b.iso', written, total: 100 });
	}
	expect(uploads.get(id)!.events).toEqual([
		{ type: 'saving', filename: 'a.iso', written: 100, total: 100 },
		{ type: 'saving', filename: 'b.iso', written: 100, total: 100 }
	]);
});
