import type { UploadEvent, UploadSession } from './upload-state';

/**
 * The SSE body for one upload session: replays the (bounded) history — a terminal
 * event ends the stream right there — then streams live events and closes on
 * complete/error. `cancel` fires when the client disconnects and removes the
 * emitter listener so a dead connection cannot leak it.
 */
export function progressStream(session: UploadSession): ReadableStream {
	let handler: ((event: UploadEvent) => void) | undefined;
	return new ReadableStream({
		start(controller) {
			const encode = (event: UploadEvent) => `data: ${JSON.stringify(event)}\n\n`;

			for (const event of session.events) {
				controller.enqueue(encode(event));
				if (event.type === 'complete' || event.type === 'error') {
					controller.close();
					return;
				}
			}

			const onEvent = (event: UploadEvent) => {
				controller.enqueue(encode(event));
				if (event.type === 'complete' || event.type === 'error') {
					session.emitter.off('event', onEvent);
					handler = undefined;
					controller.close();
				}
			};
			handler = onEvent;

			session.emitter.on('event', onEvent);
		},
		cancel() {
			if (handler) session.emitter.off('event', handler);
			handler = undefined;
		}
	});
}
