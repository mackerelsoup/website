import { test, expect } from 'bun:test';
import { resolveAccessLevel, type LoadedGrant } from './access-resolution';

const grant = (folderPath: string, access: string | null): LoadedGrant => ({
	folderPath,
	access
});

test('no login gives null, even with grants or on a Protected Root', () => {
	expect(resolveAccessLevel([grant('/a', 'edit')], undefined, '/a')).toBe(null);
	expect(resolveAccessLevel([grant('/a', 'edit')], null, '/a')).toBe(null);
	expect(resolveAccessLevel([grant('/a', 'edit')], '', '/a')).toBe(null);
	expect(resolveAccessLevel([], undefined, '/')).toBe(null);
	expect(resolveAccessLevel([], null, '/cloud')).toBe(null);
});

test('unsafe paths give null, even when a grant covers them', () => {
	const grants = [grant('/a', 'edit'), grant('/', 'edit')];
	expect(resolveAccessLevel(grants, 'u', '/a/../b')).toBe(null);
	expect(resolveAccessLevel(grants, 'u', '/a//b')).toBe(null);
	expect(resolveAccessLevel(grants, 'u', '/PATH_SEPARATOR_..')).toBe(null);
});

test('no covering grant gives null outside the Protected Roots', () => {
	expect(resolveAccessLevel([], 'u', '/a')).toBe(null);
	expect(resolveAccessLevel([grant('/a', 'edit')], 'u', '/b')).toBe(null);
});

test('any logged-in identity gets built-in view on the Protected Roots, with no grants', () => {
	expect(resolveAccessLevel([], 'u', '/')).toBe('view');
	expect(resolveAccessLevel([], 'u', '/cloud')).toBe('view');
	expect(resolveAccessLevel([], 'u', '/cloud/')).toBe('view');
});

test('the built-in view does not cascade below the Protected Roots', () => {
	expect(resolveAccessLevel([], 'u', '/cloud/temp')).toBe(null);
	expect(resolveAccessLevel([], 'u', '/x')).toBe(null);
	expect(resolveAccessLevel([], 'u', '/cloudx')).toBe(null);
});

test('personal grants still decide on the Protected Roots themselves', () => {
	expect(resolveAccessLevel([grant('/cloud', 'view')], 'u', '/cloud')).toBe('view');
	expect(resolveAccessLevel([grant('/', 'view')], 'u', '/cloud')).toBe('view');
});

test('a personal grant covers the folder and its descendants', () => {
	const grants = [grant('/family', 'edit')];
	expect(resolveAccessLevel(grants, 'u', '/family')).toBe('edit');
	expect(resolveAccessLevel(grants, 'u', '/family/photos/x.txt')).toBe('edit');
});

test('a personal grant is segment-aware: /family does not cover /familyphotos', () => {
	expect(resolveAccessLevel([grant('/family', 'edit')], 'u', '/familyphotos')).toBe(null);
});

test('a personal grant on / covers everything', () => {
	expect(resolveAccessLevel([grant('/', 'view')], 'u', '/any/deep/path.txt')).toBe('view');
});

test('one trailing slash is stripped before resolving', () => {
	expect(resolveAccessLevel([grant('/family', 'edit')], 'u', '/family/')).toBe('edit');
	expect(resolveAccessLevel([], 'u', '/cloud/')).toBe('view');
});

test('the longest covering folder path wins regardless of rank', () => {
	expect(
		resolveAccessLevel([grant('/cloud', 'view'), grant('/cloud/temp', 'edit')], 'u', '/cloud/temp')
	).toBe('edit');
	expect(
		resolveAccessLevel([grant('/cloud', 'edit'), grant('/cloud/temp', 'view')], 'u', '/cloud/temp')
	).toBe('view');
});

test('rank breaks ties at equal length', () => {
	const grants = [grant('/cloud', 'edit'), grant('/cloud', 'view')];
	expect(resolveAccessLevel(grants, 'u', '/cloud')).toBe('edit');
	expect(resolveAccessLevel(grants, 'u', '/cloud/temp')).toBe('edit');
});

test('unknown access strings rank 0', () => {
	expect(resolveAccessLevel([grant('/a', 'mystery')], 'u', '/a')).toBe('mystery');
	expect(resolveAccessLevel([grant('/a', 'mystery'), grant('/a', 'view')], 'u', '/a/x')).toBe(
		'view'
	);
});

test('grants without access are skipped', () => {
	expect(resolveAccessLevel([grant('/a', null)], 'u', '/a')).toBe(null);
	expect(resolveAccessLevel([grant('/a', null), grant('/b', 'edit')], 'u', '/a')).toBe(null);
});
