export type ConflictChoice = 'overwrite' | 'skip' | 'keep-both';

export const DEFAULT_CONFLICT: ConflictChoice = 'skip';

export function parseConflictChoice(value: unknown): ConflictChoice {
	return value === 'overwrite' || value === 'skip' || value === 'keep-both'
		? value
		: DEFAULT_CONFLICT;
}

const basenameOf = (path: string) => path.slice(path.lastIndexOf('/') + 1);
const parentPrefix = (path: string) => {
	const slash = path.lastIndexOf('/');
	return slash >= 0 ? path.slice(0, slash + 1) : '';
};

/**
 * The next free name in the same folder for a keep-both upload: `name (1).ext`,
 * `name (2).ext`, and so on. A leading dot is not treated as an extension.
 * `taken` holds the basenames already in the target folder, including names
 * chosen earlier in the same batch.
 */
export function keepBothName(filename: string, taken: Iterable<string>): string {
	const prefix = parentPrefix(filename);
	const leaf = basenameOf(filename);
	const names = taken instanceof Set ? taken : new Set(taken);
	if (!names.has(leaf)) return filename;

	const dot = leaf.lastIndexOf('.');
	const hasExt = dot > 0;
	const stem = hasExt ? leaf.slice(0, dot) : leaf;
	const ext = hasExt ? leaf.slice(dot) : '';

	let n = 1;
	while (names.has(`${stem} (${n})${ext}`)) n++;
	return `${prefix}${stem} (${n})${ext}`;
}
