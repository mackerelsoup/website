import { EventEmitter } from 'node:events';

export type UploadEvent =
	| { type: 'saving'; filename: string; written: number; total: number }
	| { type: 'complete'; skipped?: boolean } // skipped: the name was taken, nothing was written
	| { type: 'error'; message: string };

export interface UploadSession {
	login: string;
	events: UploadEvent[];
	emitter: EventEmitter;
	createdAt: number;
	lastActivity: number;
}

export const uploads = new Map<string, UploadSession>();

// SSE connects before the upload/init request creates the session (the client opens
// it immediately on start()), so the session must be created on demand here too.
// The first caller's login is bound to the session; any other login gets null.
export function getOrCreateUploadSession(id: string, login: string): UploadSession | null {
	const existing = uploads.get(id);
	if (existing) {
		if (existing.login !== login) return null;
		existing.lastActivity = Date.now();
		return existing;
	}
	const now = Date.now();
	const session: UploadSession = {
		login,
		events: [],
		emitter: new EventEmitter(),
		createdAt: now,
		lastActivity: now
	};
	uploads.set(id, session);
	return session;
}

export function touchUploadSession(id: string): void {
	const session = uploads.get(id);
	if (session) session.lastActivity = Date.now();
}

export function emitUploadEvent(id: string, event: UploadEvent): void {
	const session = uploads.get(id);
	if (!session) return;
	// bounded history: keep only the latest saving event per file, plus terminal events
	if (event.type === 'saving') {
		const last = session.events.findLastIndex(
			(e) => e.type === 'saving' && e.filename === event.filename
		);
		if (last >= 0) session.events[last] = event;
		else session.events.push(event);
	} else {
		session.events.push(event);
	}
	session.lastActivity = Date.now(); // keep the session alive while work is happening
	session.emitter.emit('event', event);
}

export function cleanupStaleSessions(): void {
	const cutoff = Date.now() - 30 * 60 * 1000; // match chunk-transfer's window
	for (const [id, session] of uploads) {
		if (session.lastActivity < cutoff) uploads.delete(id);
	}
}
