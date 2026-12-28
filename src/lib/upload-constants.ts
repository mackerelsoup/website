export const CHUNK_SIZE = 5 * 1024 * 1024; // keep server in sync

export async function computeTransferId(
	login: string,
	destPath: string,
	filename: string,
	size: number,
	lastModified: number
): Promise<string> {
	// the login is hashed in so two users never derive (and share) the same id
	const input = `${login}::${destPath}::${filename}::${size}::${lastModified}`;

	if (typeof crypto != 'undefined' && crypto.subtle?.digest) {
		const bytes = new TextEncoder().encode(input);
		const digest = await crypto.subtle.digest('SHA-256', bytes);
		return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
	}

	let hash = 5321;
	for (let index = 0; index < input.length; ++index) {
		hash = ((hash << 5) + hash) ^ input.charCodeAt(index);
		hash = hash & 0xffffffff;
	}
	return Math.abs(hash).toString(16).padStart(8, '0');
}

export function totalChunks(size: number): number {
	return Math.max(1, Math.ceil(size / CHUNK_SIZE));
}

/**
 * Init fields the server accepts: all four are non-negative integers,
 * `fileIndex < totalFiles`, and `totalChunks` matches `totalChunks(size)`
 * (an empty file is one chunk). Lives beside CHUNK_SIZE/totalChunks so the
 * client and the server cannot drift apart on the chunk math.
 */
export function isValidUploadInit(fields: {
	size: unknown;
	totalChunks: unknown;
	fileIndex: unknown;
	totalFiles: unknown;
}): boolean {
	const isCount = (n: unknown): n is number =>
		typeof n === 'number' && Number.isInteger(n) && n >= 0;
	if (
		!isCount(fields.size) ||
		!isCount(fields.totalChunks) ||
		!isCount(fields.fileIndex) ||
		!isCount(fields.totalFiles)
	) {
		return false;
	}
	if (fields.fileIndex >= fields.totalFiles) return false;
	return fields.totalChunks === totalChunks(fields.size);
}
