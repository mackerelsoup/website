import { makeZip } from 'client-zip';
import { isSafePath } from './path-utils';

export interface Entry {
	filename: string;
	type: 'file' | 'directory';
	size: number;
	lastmod: string;
}

export interface Storage {
	list(dir: string): Promise<Entry[]>;
	read(path: string, signal: AbortSignal): Promise<ReadableStream<Uint8Array>>;
}

export type Download =
	| { ok: true; name: string; size?: number; stream: ReadableStream<Uint8Array> }
	| { ok: false; refused: string[] };

/** Each access check is several queries, so only this many entries are checked at once. */
const CHECKS_AT_ONCE = 8;

const basename = (path: string) => path.slice(path.lastIndexOf('/') + 1);

/** A safe path below the root, with no `.` or `..` segments however many times they were encoded. */
function isSelectable(path: string): boolean {
	if (!isSafePath(path) || path.endsWith('/')) return false;
	let decoded = path;
	for (let before = ''; before !== decoded; ) {
		before = decoded;
		// not decodeURIComponent: a name like "100% done" is legal here and would make it throw
		decoded = decoded.replace(/%(2e|2f|5c|25)/gi, (c) => decodeURIComponent(c));
	}
	return !decoded.split(/[/\\]/).some((s) => s === '.' || s === '..');
}

/**
 * A stream that opens its source on first read and aborts it on cancel. Cancelling never rejects:
 * SvelteKit does not handle that when the client is already gone, and client-zip's own cancel does.
 */
function lazyStream(open: (signal: AbortSignal) => Promise<ReadableStream<Uint8Array>>) {
	const abort = new AbortController();
	let reader: ReadableStreamDefaultReader<Uint8Array> | undefined;
	return new ReadableStream<Uint8Array>(
		{
			async pull(controller) {
				reader ??= (await open(abort.signal)).getReader();
				const { done, value } = await reader.read();
				if (done) controller.close();
				else controller.enqueue(value);
			},
			cancel: () => abort.abort()
		},
		{ highWaterMark: 0 }
	);
}

/**
 * client-zip 2.5.1 writes the ZIP64 end record only for zips over 4 GB, but one with 65535 or more
 * entries needs it too, or unzippers silently drop files. Insert it before the final chunk (the plain
 * end record) when it is missing.
 */
function withZip64End(zip: ReadableStream<Uint8Array>, entryCount: number) {
	if (entryCount < 0xffff) return zip;
	const view = (b: Uint8Array) => new DataView(b.buffer, b.byteOffset, b.byteLength);
	let beforeLast: Uint8Array | undefined;
	let last: Uint8Array | undefined;
	return zip.pipeThrough(
		new TransformStream<Uint8Array, Uint8Array>({
			transform(chunk, controller) {
				if (last) controller.enqueue(last);
				beforeLast = last;
				last = chunk;
			},
			flush(controller) {
				const end = view(last!);
				if (beforeLast?.length !== 76 || view(beforeLast).getUint32(0) !== 0x504b0606) {
					const size = BigInt(end.getUint32(12, true));
					const offset = BigInt(end.getUint32(16, true));
					const record = new Uint8Array(76);
					const r = view(record);
					r.setUint32(0, 0x504b0606); // ZIP64 end of central directory
					r.setBigUint64(4, 44n, true);
					r.setUint16(12, 45, true);
					r.setUint16(14, 45, true);
					r.setBigUint64(24, BigInt(entryCount), true);
					r.setBigUint64(32, BigInt(entryCount), true);
					r.setBigUint64(40, size, true);
					r.setBigUint64(48, offset, true);
					r.setUint32(56, 0x504b0607); // its locator
					r.setBigUint64(64, offset + size, true);
					r.setUint32(72, 1, true);
					controller.enqueue(record);
				}
				controller.enqueue(last!);
			}
		})
	);
}

/**
 * Turn selected paths (untrusted, possibly from several directories) into a download, or a refusal naming the
 * selected items responsible. Every entry, including directory contents, must pass `canView`,
 * because Grants and the built-in Protected Root view do not cascade. Nothing is read from
 * storage until `stream` is consumed.
 */
export async function prepareDownload(
	paths: string[],
	storage: Storage,
	canView: (path: string) => Promise<boolean>
): Promise<Download> {
	const unique = [...new Set(paths)];
	// something inside another selected folder comes along with that folder
	const selection = unique.filter((p) => !unique.some((q) => p.startsWith(`${q}/`)));
	const unsafe = selection.filter((p) => !isSelectable(p));
	if (unsafe.length) return { ok: false, refused: unsafe };

	const parent = (path: string) => path.slice(0, path.lastIndexOf('/')) || '/';
	// the deepest directory holding the whole selection; names in the zip start below it
	let dir = parent(selection[0]);
	while (dir !== '/' && !selection.every((p) => p.startsWith(`${dir}/`))) dir = parent(dir);
	// Types come from storage, never the client. Each directory is listed at most once, and only
	// after an access check.
	const listings = new Map<string, Promise<Map<string, Entry>>>();
	const lookup = async (path: string) => {
		const from = parent(path);
		let listing = listings.get(from);
		if (!listing) {
			listing = storage.list(from).then((es) => new Map(es.map((e) => [e.filename, e])));
			listings.set(from, listing);
		}
		return (await listing).get(path);
	};

	const refused = new Set<string>();
	const entries: Entry[] = [];
	const queue: { path: string; item: string; entry?: Entry }[] = selection.map((path) => ({
		path,
		item: path
	}));
	const visit = async ({ path, item, entry }: (typeof queue)[number]) => {
		if (refused.has(item)) return;
		const found = (await canView(path)) && (entry ?? (await lookup(path)));
		if (!found) return void refused.add(item);
		entries.push(found);
		if (found.type !== 'directory') return;
		for (const child of await storage.list(path))
			queue.push({ path: child.filename, item, entry: child });
	};
	// the queue grows while directories are visited
	for (let i = 0; i < queue.length; ) {
		const batch = queue.slice(i, i + CHECKS_AT_ONCE);
		i += batch.length;
		await Promise.all(batch.map(visit));
	}
	if (refused.size) return { ok: false, refused: selection.filter((p) => refused.has(p)) };

	if (entries.length === 1 && entries[0].type === 'file') {
		const { filename, size } = entries[0];
		const stream = lazyStream((signal) => storage.read(filename, signal));
		return { ok: true, name: basename(filename), size, stream };
	}

	const prefix = dir === '/' ? 1 : dir.length + 1;
	async function* files(signal: AbortSignal) {
		for (const e of entries) {
			const meta = { name: e.filename.slice(prefix), lastModified: e.lastmod || undefined };
			yield e.type === 'directory'
				? meta
				: { ...meta, input: await storage.read(e.filename, signal) };
		}
	}
	const name = selection.length === 1 ? basename(selection[0]) : basename(dir) || 'files';
	const stream = lazyStream(async (signal) => withZip64End(makeZip(files(signal)), entries.length));
	return { ok: true, name: `${name}.zip`, stream };
}
