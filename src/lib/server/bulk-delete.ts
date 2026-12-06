const basename = (path: string) => path.slice(path.lastIndexOf('/') + 1);

/**
 * Delete every selected item through `del`, tolerating individual failures the way
 * `Promise.allSettled` does: whatever succeeded stays deleted, and the basenames of
 * the items that failed come back for the user-facing report, in input order.
 */
export async function deleteManyItems(
	paths: string[],
	isDirectory: boolean[],
	del: (path: string, isDirectory: boolean) => Promise<void>
): Promise<string[]> {
	const settled = await Promise.allSettled(paths.map((p, i) => del(p, isDirectory[i])));
	return settled.flatMap((r, i) => (r.status === 'rejected' ? [basename(paths[i])] : []));
}
