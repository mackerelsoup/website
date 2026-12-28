import { PassThrough, type Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { createClient, type FileStat, type WebDAVClient } from "webdav";

/** Longest a small metadata request may take before it counts as hung. */
const METADATA_TIMEOUT = 60_000;
/** Longest a write may go without progress. Generous: storage may still be committing a large file after the last byte. */
const WRITE_IDLE_TIMEOUT = 10 * 60_000;

export function getClient(url: string, username: string, password: string): WebDAVClient {
  return createClient(url, { username, password });
}

export async function listDirectory(url: string, username: string, password: string, path: string): Promise<FileStat[]> {
  const client = getClient(url, username, password);
  return client.getDirectoryContents(path, { signal: AbortSignal.timeout(METADATA_TIMEOUT) }) as Promise<FileStat[]>;
}

/** Raw byte stream of a file. Rejects if it cannot be opened; `signal` cancels the read. */
export async function readFileStream(
  url: string, username: string, password: string, path: string, signal: AbortSignal
): Promise<ReadableStream<Uint8Array>> {
  const auth = Buffer.from(`${username}:${password}`).toString('base64');
  const res = await fetch(`${url.replace(/\/$/, '')}${encodePath(path)}`, {
    // identity: a transparently decompressed body would not match the file's listed size
    headers: { Authorization: `Basic ${auth}`, 'Accept-Encoding': 'identity' },
    signal
  });
  if (!res.ok || !res.body) throw new Error(`Read failed: ${res.status} ${res.statusText}`);
  return res.body;
}

/** Rejects if storage makes no progress for `idleTimeout` ms, so a hung write cannot block its caller forever. */
export async function writeFileStream(
  url: string, username: string, password: string, path: string, content: Readable,
  onProgress?: (bytesWritten: number) => void, overwrite = true, idleTimeout = WRITE_IDLE_TIMEOUT
): Promise<boolean> {
  const client = getClient(url, username, password);
  const abort = new AbortController();
  const idle = setTimeout(() => abort.abort(new Error('Write to storage stalled')), idleTimeout);

  const tracker = new PassThrough();
  let written = 0;
  tracker.on('data', (chunk: Buffer) => {
    idle.refresh();
    written += chunk.length;
    onProgress?.(written);
  });
  // pipeline (unlike .pipe()) forwards errors from `content` to `tracker` and
  // destroys both sides, so a read failure surfaces instead of hanging forever.
  const pipelineDone = pipeline(content, tracker);

  try {
    // false means storage refused an existing file (412). Stop the tracker too,
    // or pipeline would wait forever for a body nobody reads.
    const wrote = await client.putFileContents(path, tracker, { overwrite, signal: abort.signal });
    if (!wrote) {
      tracker.destroy();
      await pipelineDone.catch(() => {});
      return false;
    }
    await pipelineDone;
    return true;
  } catch (e) {
    tracker.destroy();
    await pipelineDone.catch(() => {});
    throw e;
  } finally {
    clearTimeout(idle);
  }
}

export async function deleteItem(url: string, username: string, password: string, path: string, isDirectory = false): Promise<void> {
  const client = getClient(url, username, password);
  const target = isDirectory && !path.endsWith('/') ? `${path}/` : path
  await client.deleteFile(target);
}

/** Percent-encode each segment of a storage path for a hand-built request URL. */
export function encodePath(path: string): string {
  return path.split('/').map(encodeURIComponent).join('/');
}

export async function moveItem(url: string, username: string, password: string, from: string, to: string, isDirectory = false): Promise<void> {
  const fromPath = isDirectory && !from.endsWith('/') ? `${from}/` : from;
  const toPath = isDirectory && !to.endsWith('/') ? `${to}/` : to;

  const base = url.replace(/\/$/, ''); // strip trailing slash from WEBDAV_URL
  const destBase = base.replace(/^https:/, 'http:'); // Apache expects http:// internally

  const auth = Buffer.from(`${username}:${password}`).toString('base64');

  const res = await fetch(`${base}${encodePath(fromPath)}`, {
    method: 'MOVE',
    headers: {
      Authorization: `Basic ${auth}`,
      Destination: `${destBase}${encodePath(toPath)}`,
      Overwrite: 'F'
    }
  });

  if (!res.ok) {
    throw Object.assign(new Error(`Move failed: ${res.status} ${res.statusText}`), { status: res.status });
  }
}

export async function createDirectory(url: string, username: string, password: string, path: string): Promise<void> {
  const client = getClient(url, username, password);
  const signal = AbortSignal.timeout(METADATA_TIMEOUT);
  // the library drops the signal on its recursive stat calls, so race it as well
  await Promise.race([
    client.createDirectory(path, { recursive: true, signal }),
    new Promise<never>((_, reject) => signal.addEventListener('abort', () => reject(signal.reason), { once: true }))
  ]);
}


export async function exists(url: string, username: string, password: string, path: string): Promise<boolean> {
  const client = getClient(url, username, password);
  return client.exists(path);
  
}
