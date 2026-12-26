/**
 * Renaming a registered Folder would move the directory on disk while its Grants keep
 * pointing at the old path, so the owner loses access and the Folder escapes its Grants.
 * Renames of registered Folders are refused: an admin re-provisions if a Folder really
 * must be renamed. Files and plain subdirectories inside a Folder are unaffected — only
 * an exact Folder row of its own blocks a rename. `isRegisteredFolder` is injected so
 * the rule stays unit-testable without a database.
 */
export async function validateRenameAllowed(
	path: string,
	isRegisteredFolder: (path: string) => Promise<boolean>
): Promise<{ ok: true } | { ok: false; message: string }> {
	if (await isRegisteredFolder(path)) {
		return {
			ok: false,
			message: `${path} is a registered Folder and cannot be renamed — ask an admin to re-provision it`
		};
	}
	return { ok: true };
}
