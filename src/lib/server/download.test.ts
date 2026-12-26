import { test, expect } from 'bun:test';
import { prepareDownload, type Storage } from './download';

/** Fake drive: keys ending in `/` are directories, the rest map to file contents. */
function drive(tree: Record<string, string>, overrides: Partial<Storage> = {}): Storage {
	return {
		async list(dir) {
			const base = dir === '/' ? '/' : `${dir}/`;
			return Object.keys(tree)
				.filter((k) => k.startsWith(base) && /^[^/]+\/?$/.test(k.slice(base.length)))
				.map((k) => ({
					filename: k.replace(/\/$/, ''),
					type: k.endsWith('/') ? ('directory' as const) : ('file' as const),
					size: new TextEncoder().encode(tree[k]).length,
					lastmod: 'Mon, 05 Jan 2026 10:00:00 GMT'
				}));
		},
		async read(path) {
			return new Response(tree[path]).body!;
		},
		...overrides
	};
}

const everyone = async () => true;

async function accepted(...args: Parameters<typeof prepareDownload>) {
	const d = await prepareDownload(...args);
	if (!d.ok) throw new Error(`refused: ${d.refused}`);
	return d;
}

test('one file is returned unchanged, under its own name', async () => {
	const d = await accepted(
		['/a/100% #1? é.txt'],
		drive({ '/a/100% #1? é.txt': 'hello' }),
		everyone
	);
	expect(d.name).toBe('100% #1? é.txt');
	expect(d.size).toBe(5);
	expect(await new Response(d.stream).text()).toBe('hello');
});

/** Reads an uncompressed zip through its central directory: { entry name: contents }. */
async function unzip(stream: ReadableStream<Uint8Array>): Promise<Record<string, string>> {
	const buf = Buffer.from(await new Response(stream).arrayBuffer());
	const out: Record<string, string> = {};
	const end = buf.lastIndexOf('PK\x05\x06');
	let at = buf.readUInt32LE(end + 16);
	let count = buf.readUInt16LE(end + 10);
	if (count === 0xffff) {
		// the real count is in the ZIP64 record, found through the locator just before the end record
		expect(buf.toString('latin1', end - 20, end - 16)).toBe('PK\x06\x07');
		count = Number(buf.readBigUInt64LE(Number(buf.readBigUInt64LE(end - 12)) + 32));
	}
	for (let n = count; n > 0; n--) {
		const size = buf.readUInt32LE(at + 24);
		const nameLen = buf.readUInt16LE(at + 28);
		const local = buf.readUInt32LE(at + 42);
		const start = local + 30 + buf.readUInt16LE(local + 26) + buf.readUInt16LE(local + 28);
		const name = buf.toString('utf8', at + 46, at + 46 + nameLen);
		out[name] = buf.toString('utf8', start, start + size);
		at += 46 + nameLen + buf.readUInt16LE(at + 30) + buf.readUInt16LE(at + 32);
	}
	return out;
}

const tree = {
	'/top.txt': 'top',
	'/family/': '',
	'/family/note.txt': 'note',
	'/family/photos/': '',
	'/family/photos/é 1.jpg': 'jpeg',
	'/family/photos/empty/': ''
};

test('a single directory is a zip named after it, keeping nested and empty directories', async () => {
	const d = await accepted(['/family/photos'], drive(tree), everyone);
	expect(d.name).toBe('photos.zip');
	expect(await unzip(d.stream)).toEqual({
		'photos/': '',
		'photos/é 1.jpg': 'jpeg',
		'photos/empty/': ''
	});
});

test('several items are a zip named after the directory they are in', async () => {
	const d = await accepted(['/family/note.txt', '/family/photos'], drive(tree), everyone);
	expect(d.name).toBe('family.zip');
	expect(await unzip(d.stream)).toEqual({
		'note.txt': 'note',
		'photos/': '',
		'photos/é 1.jpg': 'jpeg',
		'photos/empty/': ''
	});
});

test('several items at the top level are files.zip', async () => {
	const d = await accepted(['/top.txt', '/family'], drive(tree), everyone);
	expect(d.name).toBe('files.zip');
	expect(Object.keys(await unzip(d.stream))).toContain('family/photos/empty/');
});

test('an inaccessible selected item refuses the whole download and is named', async () => {
	const d = await prepareDownload(
		['/top.txt', '/family'],
		drive(tree),
		async (p) => p !== '/top.txt'
	);
	expect(d).toEqual({ ok: false, refused: ['/top.txt'] });
});

test('an inaccessible entry inside an accessible directory refuses the download, naming the selected directory', async () => {
	const d = await prepareDownload(
		['/top.txt', '/family'],
		drive(tree),
		async (p) => p !== '/family/photos/é 1.jpg'
	);
	expect(d).toEqual({ ok: false, refused: ['/family'] });
});

test('a selected item that does not exist is refused', async () => {
	const d = await prepareDownload(['/top.txt', '/gone.txt'], drive(tree), everyone);
	expect(d).toEqual({ ok: false, refused: ['/gone.txt'] });
});

test.each([
	'/family/../top.txt',
	'/family/..',
	'/./top.txt',
	'/family/%2e%2E/top.txt',
	'/family/%252e%252e/top.txt',
	'/family%2f..%2ftop.txt',
	'/family\\..\\top.txt',
	'/family/..__PATH_SEPARATOR_POSIX__top.txt',
	'//top.txt',
	'/family/',
	'top.txt',
	'/',
	''
])('rejects the path %p before checking access', async (path) => {
	let touched = false;
	const touch = async () => (touched = true);
	const storage = drive(tree, { list: async () => (await touch(), []) });
	expect(await prepareDownload(['/top.txt', path], storage, touch)).toEqual({
		ok: false,
		refused: [path]
	});
	expect(touched).toBe(false);
});

test('names that merely contain dots or percent-encoding are fine', async () => {
	const name = '/..a%20https%3A%2F%2Fx..';
	expect((await accepted([name], drive({ [name]: 'x' }), everyone)).name).toBe(name.slice(1));
});

test('a large directory is checked a few entries at a time', async () => {
	const big: Record<string, string> = { '/big/': '' };
	for (let i = 0; i < 200; i++) big[`/big/${i}`] = '';
	let running = 0;
	let peak = 0;
	await accepted(['/big'], drive(big), async () => {
		peak = Math.max(peak, ++running);
		await Bun.sleep(0);
		running--;
		return true;
	});
	expect(peak).toBeLessThanOrEqual(10);
});

test('a read error partway through makes the download fail', async () => {
	for (const selection of [['/top.txt'], ['/family']]) {
		let pulls = 0;
		const read = async () =>
			new ReadableStream<Uint8Array>({
				pull(c) {
					if (pulls++) c.error(new Error('disk gone'));
					else c.enqueue(new Uint8Array([1]));
				}
			});
		const d = await accepted(selection, drive(tree, { read }), everyone);
		await expect(new Response(d.stream).arrayBuffer()).rejects.toThrow('disk gone');
	}
});

test('nothing is read from storage until the download is consumed', async () => {
	for (const selection of [['/top.txt'], ['/family']]) {
		let reads = 0;
		const read = async () => (reads++, new Response('x').body!);
		const d = await accepted(selection, drive(tree, { read }), everyone);
		await Bun.sleep(5);
		await d.stream.cancel(); // must not reject: the server does not handle it
		expect(reads).toBe(0);
	}
});

test('cancelling the download cancels the read in progress', async () => {
	for (const selection of [['/top.txt'], ['/family']]) {
		let signal: AbortSignal | undefined;
		const read = async (_: string, s: AbortSignal) => {
			signal = s;
			return new ReadableStream<Uint8Array>({ pull: (c) => c.enqueue(new Uint8Array(9)) });
		};
		const d = await accepted(selection, drive(tree, { read }), everyone);
		const reader = d.stream.getReader();
		while (!signal) await reader.read();
		await reader.cancel();
		expect(signal.aborted).toBe(true);
	}
});

test('a zip with more than 65535 entries lists all of them', async () => {
	const huge: Record<string, string> = { '/huge/': '' };
	for (let i = 0; i < 70_000; i++) huge[`/huge/${i}`] = 'x';
	const read = async () => new Blob(['x']).stream();
	const d = await accepted(['/huge'], drive(huge, { read }), everyone);
	expect(Object.keys(await unzip(d.stream)).length).toBe(70_001);
}, 30_000);

test('items from several directories keep the path below the directory they share', async () => {
	const files = {
		'/zt/': '',
		'/zt/A/': '',
		'/zt/A/x/': '',
		'/zt/A/x/1.txt': 'a',
		'/zt/B/': '',
		'/zt/B/x/': '',
		'/zt/B/x/1.txt': 'b'
	};
	// the file inside /zt/A/x is already part of that folder
	const d = await accepted(['/zt/A/x', '/zt/B/x', '/zt/A/x/1.txt'], drive(files), everyone);
	expect(d.name).toBe('zt.zip');
	expect(await unzip(d.stream)).toEqual({
		'A/x/': '',
		'A/x/1.txt': 'a',
		'B/x/': '',
		'B/x/1.txt': 'b'
	});
});
