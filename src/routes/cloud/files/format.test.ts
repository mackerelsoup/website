import { test, expect } from 'bun:test';
import {
	formatBytes,
	formatModified,
	isImage,
	neighborImages
} from './format';

test('formatBytes', () => {
	expect(formatBytes(512)).toBe('512 B');
	expect(formatBytes(4.2 * 1024 * 1024)).toBe('4.2 MB');
	expect(formatBytes(212 * 1024)).toBe('212 KB');
});

test('formatModified is relative within a day, Dec 3 after', () => {
	const now = new Date('2026-10-12T12:00:00Z').getTime();
	expect(formatModified('2026-10-12T10:00:00Z', now)).toBe('2h ago');
	expect(formatModified('2026-10-12T11:59:30Z', now)).toBe('just now');
	expect(formatModified('2026-09-19T12:00:00', now)).toBe('Sep 19');
	expect(formatModified('2026-09-03T12:00:00', now)).toBe('Sep 3');
});

test('isImage', () => {
	expect(isImage('a.JPG')).toBe(true);
	expect(isImage('a.pdf')).toBe(false);
});

test('neighborImages takes 2 images each side, skipping non-images', () => {
	const f = (basename: string, type = 'file') => ({ basename, type });
	const rows = [
		f('a.png'),
		f('b.png'),
		f('d', 'directory'),
		f('c.txt'),
		f('cur.png'),
		f('x.jpg'),
		f('n.txt'),
		f('y.jpg'),
		f('z.jpg')
	];
	expect(neighborImages(rows, 4).map((r) => r.basename)).toEqual([
		'b.png',
		'a.png',
		'x.jpg',
		'y.jpg'
	]);
	expect(neighborImages(rows, 0).map((r) => r.basename)).toEqual(['b.png', 'cur.png']);
});
