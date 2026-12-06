import { test, expect } from 'bun:test';
import { validateRenameAllowed } from './rename-guard';

/** Fake folder-table lookup: `/family` is the only registered Folder. */
const registered = (path: string) => Promise.resolve(path === '/family');

test('renaming a registered Folder is refused with a message naming it', async () => {
	const guard = await validateRenameAllowed('/family', registered);
	expect(guard).toMatchObject({ ok: false });
	if (!guard.ok) expect(guard.message).toContain('/family');
});

test('renaming a file inside a registered Folder still works', async () => {
	expect(await validateRenameAllowed('/family/photo.jpg', registered)).toEqual({ ok: true });
});

test('renaming an unregistered subdirectory inside a registered Folder still works', async () => {
	expect(await validateRenameAllowed('/family/sub', registered)).toEqual({ ok: true });
});

test('renaming a path with no Folder row anywhere still works', async () => {
	expect(await validateRenameAllowed('/cloud/notes.txt', registered)).toEqual({ ok: true });
});
