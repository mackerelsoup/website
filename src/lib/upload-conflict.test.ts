import { test, expect } from 'bun:test';
import { keepBothName, parseConflictChoice } from './upload-conflict';

test('keepBothName leaves a free name alone', () => {
	expect(keepBothName('report.pdf', [])).toBe('report.pdf');
	expect(keepBothName('docs/report.pdf', ['other.pdf'])).toBe('docs/report.pdf');
});

test('keepBothName increments past dotfiles without adding an extension', () => {
	expect(keepBothName('.env', ['.env'])).toBe('.env (1)');
	expect(keepBothName('.env', ['.env', '.env (1)'])).toBe('.env (2)');
	expect(keepBothName('.env', new Set(['.env', '.env (1)', '.env (2)']))).toBe('.env (3)');
});

test('keepBothName handles names without an extension', () => {
	expect(keepBothName('README', ['README'])).toBe('README (1)');
	expect(keepBothName('Makefile', ['Makefile', 'Makefile (1)'])).toBe('Makefile (2)');
});

test('keepBothName keeps a subfolder and its suffix in place', () => {
	expect(keepBothName('docs/report.pdf', ['report.pdf'])).toBe('docs/report (1).pdf');
	expect(keepBothName('a/b/report.pdf', ['report.pdf', 'report (1).pdf'])).toBe(
		'a/b/report (2).pdf'
	);
});

test('keepBothName avoids names chosen earlier in one batch', () => {
	const taken = new Set<string>();
	const first = keepBothName('photo.jpg', taken);
	taken.add(first.slice(first.lastIndexOf('/') + 1));
	const second = keepBothName('photo.jpg', taken);
	taken.add(second.slice(second.lastIndexOf('/') + 1));
	expect([first, second, keepBothName('photo.jpg', taken)]).toEqual([
		'photo.jpg',
		'photo (1).jpg',
		'photo (2).jpg'
	]);

	const withExisting = new Set(['photo.jpg']);
	const next = keepBothName('photo.jpg', withExisting);
	withExisting.add(next);
	expect([next, keepBothName('photo.jpg', withExisting)]).toEqual([
		'photo (1).jpg',
		'photo (2).jpg'
	]);
});

test('parseConflictChoice only accepts explicit choices and defaults safely', () => {
	expect(parseConflictChoice('overwrite')).toBe('overwrite');
	expect(parseConflictChoice('skip')).toBe('skip');
	expect(parseConflictChoice('keep-both')).toBe('keep-both');
	expect(parseConflictChoice(undefined)).toBe('skip');
	expect(parseConflictChoice('replace')).toBe('skip');
	expect(parseConflictChoice(true)).toBe('skip');
});
