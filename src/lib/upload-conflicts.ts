/**
 * Pure helpers behind the upload conflict prompt ("this folder already has a
 * file with that name"). "Keep both" renames the incoming file to
 * `name (1).ext`, incrementing until the name is free. No server imports, so
 * bun can test this file directly.
 */

export type ConflictChoice = 'overwrite' | 'skip' | 'keep-both';

/**
 * The n-th keep-both candidate for `name`: a ' (n)' inserted before the
 * basename's extension. 'photos/a.txt' with n=1 → 'photos/a (1).txt'.
 * Dotfiles ('.gitignore') and extensionless names get a plain suffix.
 */
export function renameCandidate(name: string, n: number): string {
	const slash = name.lastIndexOf('/');
	const dir = slash === -1 ? '' : name.slice(0, slash + 1);
	const base = slash === -1 ? name : name.slice(slash + 1);
	const dot = base.lastIndexOf('.');
	// an extension needs a dot that is neither leading nor trailing
	const hasExt = dot > 0 && dot < base.length - 1;
	return `${dir}${hasExt ? base.slice(0, dot) : base} (${n})${hasExt ? base.slice(dot) : ''}`;
}

/**
 * Final target for every clashing file under "keep both", aligned with
 * `targets` (undefined = keep the name). `existing` holds the target names
 * already on the server (from the batch pre-check); `probe` asks the server
 * about other names and returns the subset that exists there. A rename never
 * lands on a batch target or a name another rename claimed — two batch members
 * with the same name count separately — and proposals are re-probed in
 * batches, so 'a (1).txt' left behind by an earlier keep-both bumps the new
 * copy to 'a (2).txt'.
 */
export async function keepBothRenames(
	targets: string[],
	existing: string[],
	probe: (names: string[]) => Promise<string[]>
): Promise<(string | undefined)[]> {
	const clash = new Set(existing);
	const taken = new Set(targets);
	const counters = new Map<number, number>();
	const final: (string | undefined)[] = [];

	// next candidate for targets[i]; the counter is per file and survives bumps,
	// so a re-probe continues at (2), (3), ... instead of restarting at (1)
	const next = (i: number): string => {
		const t = targets[i];
		let candidate = '';
		do {
			const n = (counters.get(i) ?? 0) + 1;
			counters.set(i, n);
			candidate = renameCandidate(t, n);
		} while (taken.has(candidate));
		taken.add(candidate);
		return candidate;
	};

	let pending: { index: number; name: string }[] = [];
	for (let i = 0; i < targets.length; i++) {
		if (!clash.has(targets[i])) continue;
		const name = next(i);
		final[i] = name;
		pending.push({ index: i, name });
	}

	// a proposal may itself exist on the server — the pre-check only looked at
	// the original targets — so verify and bump until every name is free
	while (pending.length) {
		const occupied = new Set(await probe(pending.map((p) => p.name)));
		pending = [];
		for (let i = 0; i < final.length; i++) {
			const name = final[i];
			if (name === undefined || !occupied.has(name)) continue;
			const bumped = next(i);
			final[i] = bumped;
			pending.push({ index: i, name: bumped });
		}
	}
	return final;
}
