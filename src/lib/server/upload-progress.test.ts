import { test, expect } from 'bun:test';
import { progressStream } from './upload-progress';
import { emitUploadEvent, getOrCreateUploadSession, type UploadEvent } from './upload-state';

/** Drains an SSE stream into its decoded events. */
async function readAll(stream: ReadableStream): Promise<UploadEvent[]> {
	const reader = stream.getReader();
	const events: UploadEvent[] = [];
	for (;;) {
		const { done, value } = await reader.read();
		if (done) break;
		for (const frame of String(value).split('\n\n')) {
			if (frame) events.push(JSON.parse(frame.slice('data: '.length)));
		}
	}
	return events;
}

test('replays history, streams live events and closes on complete', async () => {
	const id = 'id-stream';
	const session = getOrCreateUploadSession(id, 'alice')!;
	emitUploadEvent(id, { type: 'saving', filename: 'f', written: 1, total: 3 });
	const stream = progressStream(session);
	emitUploadEvent(id, { type: 'saving', filename: 'f', written: 3, total: 3 });
	emitUploadEvent(id, { type: 'complete' });
	expect(await readAll(stream)).toEqual([
		{ type: 'saving', filename: 'f', written: 1, total: 3 },
		{ type: 'saving', filename: 'f', written: 3, total: 3 },
		{ type: 'complete' }
	]);
	expect(session.emitter.listenerCount('event')).toBe(0);
});

test('a terminal event in the history ends the stream without a listener', async () => {
	const id = 'id-done';
	const session = getOrCreateUploadSession(id, 'alice')!;
	emitUploadEvent(id, { type: 'complete' });
	const stream = progressStream(session);
	expect(await readAll(stream)).toEqual([{ type: 'complete' }]);
	expect(session.emitter.listenerCount('event')).toBe(0);
});

test('cancelling the stream on client disconnect removes the listener', () => {
	const id = 'id-cancel';
	const session = getOrCreateUploadSession(id, 'alice')!;
	const stream = progressStream(session);
	expect(session.emitter.listenerCount('event')).toBe(1);
	stream.cancel();
	expect(session.emitter.listenerCount('event')).toBe(0);
	// late events after the disconnect reach nobody and throw nowhere
	expect(() => emitUploadEvent(id, { type: 'complete' })).not.toThrow();
});

test('a stream closed by a terminal event leaves nothing for cancel to remove', async () => {
	const id = 'id-close';
	const session = getOrCreateUploadSession(id, 'alice')!;
	const reader = progressStream(session).getReader();
	emitUploadEvent(id, { type: 'error', message: 'failed to save file' });
	expect(await reader.read()).toEqual({
		done: false,
		value: 'data: {"type":"error","message":"failed to save file"}\n\n'
	});
	expect(await reader.read()).toEqual({ done: true, value: undefined });
	expect(session.emitter.listenerCount('event')).toBe(0);
	await reader.cancel(); // e.g. a disconnect after the server already closed the stream
	expect(session.emitter.listenerCount('event')).toBe(0);
});
