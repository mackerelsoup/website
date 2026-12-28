import { test, expect } from 'bun:test';

// Runs in Node, as production does: Bun 1.3.10 panics when a streaming node-fetch body is aborted.
const script = `
import { createServer } from 'node:http';
import { Readable } from 'node:stream';

async function write(handler, body, idle) {
	const server = createServer(handler);
	await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
	const url = 'http://127.0.0.1:' + server.address().port;
	const stream = Readable.from(body, { objectMode: false });
	const result = await writeFileStream(url, 'u', 'p', '/f', stream, undefined, true, idle)
		.catch(() => 'rejected');
	server.closeAllConnections();
	server.close();
	return result;
}
async function* slowBody() {
	for (let i = 0; i < 5; i++) {
		await new Promise((resolve) => setTimeout(resolve, 200));
		yield Buffer.from('x');
	}
}
const silent = await write((req) => void req.resume(), [Buffer.from('x')], 200);
const slow = await write((req, res) => {
	req.resume();
	req.on('end', () => res.writeHead(201).end());
}, slowBody(), 700);
console.log(JSON.stringify({ silent, slow }));
`;

test('a write is rejected when storage goes silent, but not while it keeps making progress', async () => {
	const source = await Bun.file(new URL('./webdav.ts', import.meta.url)).text();
	const webdav = new Bun.Transpiler({ loader: 'ts' }).transformSync(source);
	const child = Bun.spawn(['node', '--input-type=module', '-e', webdav + script], {
		cwd: import.meta.dir,
		stdout: 'pipe',
		stderr: 'pipe',
		timeout: 20_000
	});
	const [out, err] = await Promise.all([
		new Response(child.stdout).text(),
		new Response(child.stderr).text(),
		child.exited
	]);
	expect(out.trim(), err).toBe('{"silent":"rejected","slow":true}');
}, 25_000);
