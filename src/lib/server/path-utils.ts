/** Normalize a WebDAV-style path: leading slash, no trailing slash (except root itself). */
export function normalizePath(path: string): string {
	let p = path.trim();
	if (!p.startsWith('/')) p = `/${p}`;
	if (p.length > 1 && p.endsWith('/')) p = p.slice(0, -1);
	return p || '/';
}

/**
 * True if `s` holds something the webdav library turns into a separator after our checks have
 * run: a double backslash or its internal placeholders. A single backslash is fine. The
 * placeholder is matched without its leading '__', because the one the library inserts for a
 * preceding '/' can supply it.
 */
export function hasRawSeparator(s: string): boolean {
	return s.includes('\\\\') || s.includes('PATH_SEPARATOR_');
}

/**
 * True if a requested path can be handed to storage as is: absolute, no empty segments and no
 * '.' or '..' segments. A trailing slash is allowed.
 */
export function isSafePath(path: string): boolean {
	if (!path.startsWith('/') || path.includes('//') || hasRawSeparator(path)) return false;
	return !path
		.trim()
		.split('/')
		.some((s) => s === '.' || s === '..');
}

/** A rename target: one path segment, otherwise any character. */
export function isValidItemName(name: unknown): name is string {
	if (typeof name !== 'string' || name.includes('/') || hasRawSeparator(name)) return false;
	return !['', '.', '..'].includes(name.trim());
}

/**
 * Validate a user-chosen Personal Folder name. Must be a single safe path segment:
 * no separators, no traversal, no leading dot. Returns the trimmed name or a message.
 */
export function validateFolderName(
	raw: unknown
): { ok: true; name: string } | { ok: false; message: string } {
	const name = typeof raw === 'string' ? raw.trim() : '';
	if (!name) return { ok: false, message: 'Enter a folder name' };
	if (name.length > 64) return { ok: false, message: 'Folder name must be 64 characters or fewer' };
	if (/[/\\]/.test(name) || hasRawSeparator(name))
		return { ok: false, message: 'Folder name cannot contain / or \\' };
	if (name.startsWith('.')) return { ok: false, message: 'Folder name cannot start with a dot' };
	if (!/^[A-Za-z0-9 ._-]+$/.test(name))
		return { ok: false, message: 'Use letters, numbers, spaces, dots, dashes or underscores' };
	return { ok: true, name };
}

/**
 * Validate an admin-edited Folder path: every segment must be a valid folder name, so no
 * traversal or odd characters. Returns the normalized path or a message.
 */
export function validateFolderPath(
	raw: unknown
): { ok: true; path: string } | { ok: false; message: string } {
	const path = normalizePath(typeof raw === 'string' ? raw : '');
	if (path === '/') return { ok: true, path };
	for (const segment of path.slice(1).split('/')) {
		const r = validateFolderName(segment);
		if (!r.ok) return { ok: false, message: `Invalid path segment "${segment}": ${r.message}` };
	}
	return { ok: true, path };
}
