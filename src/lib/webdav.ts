import { PassThrough, type Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { createClient, type FileStat, type WebDAVClient } from "webdav";

export function getClient(url: string, username: string, password: string): WebDAVClient {
  return createClient(url, { username, password });
}

export async function listDirectory(url: string, username: string, password: string, path: string): Promise<FileStat[]> {
  const client = getClient(url, username, password);
  return client.getDirectoryContents(path) as Promise<FileStat[]>;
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

export async function writeFileStream(
  url: string, username: string, password: string, path: string, content: Readable,
  onProgress?: (bytesWritten: number) => void, overwrite = true
): Promise<boolean> {
  const client = getClient(url, username, password);
  let uploadStream: Readable = content;
  let pipelineDone: Promise<void> | undefined;

  if (onProgress) {
    const tracker = new PassThrough();
    let written = 0;
    tracker.on('data', (chunk: Buffer) => {
      written += chunk.length;
      onProgress(written);
    });
    // pipeline (unlike .pipe()) forwards errors from `content` to `tracker` and
    // destroys both sides, so a read failure surfaces instead of hanging forever.
    pipelineDone = pipeline(content, tracker);
    uploadStream = tracker;
  }

  try {
    const putDone = client.putFileContents(path, uploadStream, { overwrite });
    if (!pipelineDone) {
      const wrote = await putDone;
      if (!wrote) content.destroy();
      return wrote;
    }
    // false means storage refused an existing file (412). Stop the tracker too,
    // or pipeline would wait forever for a body nobody reads.
    const wrote = await putDone;
    if (!wrote) {
      uploadStream.destroy();
      await pipelineDone.catch(() => {});
      return false;
    }
    await pipelineDone;
    return true;
  } catch (e) {
    uploadStream.destroy();
    if (pipelineDone) await pipelineDone.catch(() => {});
    throw e;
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
  await client.createDirectory(path, { recursive: true });
}


export async function exists(url: string, username: string, password: string, path: string): Promise<boolean> {
  const client = getClient(url, username, password);
  return client.exists(path);
  
}
