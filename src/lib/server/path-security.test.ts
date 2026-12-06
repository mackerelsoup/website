import { test, expect } from 'bun:test';
import { createServer, type IncomingHttpHeaders } from 'node:http';
import type { AddressInfo } from 'node:net';
import { isSafePath, isValidItemName, validateFolderName } from './path-utils';
import { resolveUploadPath } from './safe-path';
import { canModify } from './protected-roots';
import { isValidTransferId } from './chunk-transfer';
import { computeTransferId } from '../upload-constants';
import { moveItem } from '../webdav';

test('isSafePath rejects traversal, relative paths and empty segments', () => {
	for (const p of [
		'/mine/../theirs',
		'/mine/..',
		'/mine/./x',
		'/mine/.. ',
		'mine/x',
		'',
		'//cloud',
		'/cloud//',
		'/mine//private'
	]) {
		expect([p, isSafePath(p)]).toEqual([p, false]);
	}
});

test('isSafePath accepts ordinary paths', () => {
	for (const p of ['/', '/mine/x', '/mine/..hidden', '/mine/a..b', '/mine/', '/mine/a\\b']) {
		expect([p, isSafePath(p)]).toEqual([p, true]);
	}
});

test('rejects strings the webdav library would turn into separators', () => {
	for (const s of ['..\\\\', '..__PATH_SEPARATOR_POSIX__theirs']) {
		expect(isSafePath(`/mine/${s}`)).toBe(false);
		expect(isValidItemName(s)).toBe(false);
		expect(resolveUploadPath('/mine', s)).toBeNull();
	}
	expect(validateFolderName('a__PATH_SEPARATOR_POSIX__b')).toMatchObject({ ok: false });
});

test('rejects a placeholder completed by the library after a slash', () => {
	const s = 'PATH_SEPARATOR_WINDOWS__x';
	expect(isSafePath(`/mine/${s}`)).toBe(false);
	expect(isValidItemName(s)).toBe(false);
	expect(resolveUploadPath('/mine', s)).toBeNull();
	expect(validateFolderName(s)).toMatchObject({ ok: false });
});

test('resolveUploadPath rejects bad segments and keeps nested names', () => {
	for (const f of ['../theirs//../mine/f', 'x/..', '/f', '']) {
		expect([f, resolveUploadPath('/mine', f)]).toEqual([f, null]);
	}
	expect(resolveUploadPath('/mine', 'dir/f.txt')).toBe('/mine/dir/f.txt');
});

test('isValidItemName allows one segment of any characters', () => {
	for (const n of ['', ' ', '.', '..', '../x', 'a/b', null]) {
		expect([n, isValidItemName(n)]).toEqual([n, false]);
	}
	expect(isValidItemName('photo (1) #2.jpg')).toBe(true);
});

test('canModify needs edit and never applies to a Protected Root', () => {
	expect(canModify('edit', '/mine/x')).toBe(true);
	expect(canModify('view', '/mine/x')).toBe(false);
	expect(canModify(null, '/mine/x')).toBe(false);
	for (const p of ['/', '/cloud', '/cloud/']) {
		expect([p, canModify('edit', p)]).toEqual([p, false]);
	}
});

test('isValidTransferId accepts only hex ids', async () => {
	expect(isValidTransferId(await computeTransferId('alice', '/mine', 'a.txt', 1, 2))).toBe(true);
	for (const id of ['../../x', 'abcdefgh', '', 5]) {
		expect([id, isValidTransferId(id)]).toEqual([id, false]);
	}
});

test('moveItem percent-encodes the request path and Destination', async () => {
	let seen: { url?: string; headers: IncomingHttpHeaders } | undefined;
	const server = createServer((req, res) => {
		seen = { url: req.url, headers: req.headers };
		res.writeHead(201).end();
	});
	await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
	const { port } = server.address() as AddressInfo;

	try {
		await moveItem(`http://127.0.0.1:${port}`, 'u', 'p', '/mine/%2e%2e/a#b', '/mine/c?d');
	} finally {
		server.close();
	}

	expect(seen?.url).toBe('/mine/%252e%252e/a%23b');
	expect(new URL(String(seen?.headers.destination)).pathname).toBe('/mine/c%3Fd');
});
