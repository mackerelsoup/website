// Every decision in the SoCLaaS pipeline that doesn't need a model (issue #20).
// Workflow jobs gather the inputs and carry out the answers. Always run from main.

export const START_LABEL = 'SoClaas-ready';

export type StartInput = {
	owner: string;
	issueAuthor: string;
	labeller: string;
	label: string;
	openBlockers: number;
	openAgentPr: boolean;
	otherRunActive: boolean;
};

export type Decision = { ok: true } | { ok: false; reason: string };

export function canStart(i: StartInput): Decision {
	const refuse = (reason: string): Decision => ({ ok: false, reason });
	if (i.label !== START_LABEL) return refuse(`Only the \`${START_LABEL}\` label starts a run.`);
	if (i.issueAuthor !== i.owner) return refuse(`Runs start only on issues written by @${i.owner}.`);
	if (i.labeller !== i.owner) return refuse(`Runs start only when labelled by @${i.owner}.`);
	if (i.openBlockers > 0) return refuse(`The issue has ${i.openBlockers} open blocker(s).`);
	if (i.openAgentPr) return refuse('The issue already has an open agent PR.');
	if (i.otherRunActive)
		return refuse('Another run is in progress. Remove and re-add the label once it ends.');
	return { ok: true };
}

// One file in a diff, as `git diff --name-status -M` reports it.
export type Change = { status: string; path: string; oldPath?: string };
export type Flag = { path: string; group: string };

const SENSITIVE: [group: string, pattern: RegExp][] = [
	[
		'agent instructions and settings',
		/^(CLAUDE\.md|AGENTS\.md|CONTEXT\.md|opencode\.jsonc?|\.claude\/|\.opencode\/|docs\/agents\/)/
	],
	['GitHub configuration', /^(\.github\/|scripts\/soclaas\/)/],
	['deploy script', /^deploy\.ps1$/],
	['environment files', /(^|\/)\.env/],
	['dependencies', /^(package\.json|bun\.lockb?|\.npmrc)$/],
	[
		'build, lint and database configuration',
		/^(vite\.config|svelte\.config|tsconfig|eslint\.config|drizzle\.config|\.prettier|compose\.ya?ml|\.gitattributes|\.gitignore)/
	],
	['migrations', /^drizzle\//],
	[
		'authentication and permissions',
		/^(src\/hooks\.server|src\/lib\/server\/(admin-auth|permissions|protected-roots|path-utils|safe-path|folder-admin|siblings)\b|src\/routes\/cloud\/admin\/)/
	]
];

const groupOf = (path: string) => SENSITIVE.find(([, re]) => re.test(path))?.[0];

/** Changed files the owner must look at first. A rename counts if either side is sensitive. */
export function flagSensitive(changes: Change[]): Flag[] {
	return changes.flatMap((c) => {
		const group = groupOf(c.path) ?? (c.oldPath && groupOf(c.oldPath));
		if (!group) return [];
		return [{ path: c.oldPath ? `${c.oldPath} → ${c.path}` : c.path, group }];
	});
}

/** Why a patch must never be published, or null. */
export function stopReason(i: { patch: string; key: string; changes: Change[] }): string | null {
	// Fails closed on an empty key: ''.includes('') is true.
	if (i.patch.includes(i.key)) return 'The patch contains the SoCLaaS key.';
	const workflow = (p?: string) => !!p && p.startsWith('.github/workflows/');
	if (i.changes.some((c) => workflow(c.path) || workflow(c.oldPath)))
		return 'The patch changes workflow files, which the Actions token cannot push.';
	return null;
}

export type Finding = {
	blocking: boolean;
	summary: string;
	file?: string;
	line?: number;
	failure?: string;
};
export type Verdict = { findings: Finding[] };

const nonEmpty = (v: unknown): v is string => typeof v === 'string' && v.trim() !== '';

const validFinding = (f: unknown): f is Finding => {
	if (typeof f !== 'object' || f === null) return false;
	const { blocking, summary, file, line, failure } = f as Record<string, unknown>;
	if (typeof blocking !== 'boolean' || !nonEmpty(summary)) return false;
	// A blocking finding must say where and how it fails.
	return !blocking || (nonEmpty(file) && Number.isInteger(line) && nonEmpty(failure));
};

/** The reviewer's verdict, or null if it is missing or malformed. */
export function parseVerdict(raw: unknown): Verdict | null {
	if (typeof raw !== 'object' || raw === null) return null;
	const { findings } = raw as Record<string, unknown>;
	if (!Array.isArray(findings) || !findings.every(validFinding)) return null;
	return { findings };
}

export const MAX_ROUNDS = 3;

export type RoundInput = {
	round: number;
	/** 'unavailable' covers any coding job failure: outage, usage limit or crash. */
	agent: 'changed' | 'no-changes' | 'unavailable';
	stop: string | null;
	/** null when the checks did not complete. */
	checksPassed: boolean | null;
	/** The reviewer's raw output; undefined if the review did not run or failed. */
	verdict: unknown;
};

export type Outcome = {
	result: 'ready' | 'next-round' | 'needs-human';
	problems: string[];
	suggestions: string[];
};

export function roundOutcome(i: RoundInput): Outcome {
	const human = (problem: string, suggestions: string[] = []): Outcome => ({
		result: 'needs-human',
		problems: [problem],
		suggestions
	});
	if (i.agent === 'unavailable')
		return human('The coding agent did not finish (outage, usage limit or error).');
	if (i.agent === 'no-changes') return human('The coding agent made no changes.');
	if (i.stop) return human(i.stop);
	if (i.checksPassed === null) return human('The tests and type check did not complete.');

	let problems: string[] = [];
	let suggestions: string[] = [];
	if (!i.checksPassed) {
		problems = ['The tests or type check failed. See the check log.'];
	} else {
		const v = parseVerdict(i.verdict);
		// An incomplete review never counts as clean.
		if (!v) return human('The Claude review did not return a valid verdict.');
		problems = v.findings
			.filter((f) => f.blocking)
			.map((f) => `${f.file}:${f.line}: ${f.summary}. ${f.failure}`);
		suggestions = v.findings.filter((f) => !f.blocking).map((f) => f.summary);
	}
	if (problems.length === 0) return { result: 'ready', problems, suggestions };
	const result = i.round < MAX_ROUNDS ? 'next-round' : 'needs-human';
	return { result, problems, suggestions };
}

/** Parses `git -c core.quotePath=false diff --name-status -M` output. */
export function parseNameStatus(text: string): Change[] {
	return text
		.split('\n')
		.filter(Boolean)
		.map((line) => {
			const [status, a, b] = line.split('\t');
			return b === undefined ? { status, path: a } : { status, oldPath: a, path: b };
		});
}

// CLI for the workflow jobs. Prints the decision as JSON.
//   start <input.json> | flag <name-status.txt> | files <name-status.txt> | outcome <input.json>
//   stop <patch> <name-status.txt>   (reads the key from SOCLAAS_API_KEY)
if (import.meta.main) {
	const [cmd, a, b] = process.argv.slice(2);
	const read = (p: string) => Bun.file(p).text();
	const commands: Record<string, () => Promise<unknown>> = {
		start: async () => canStart(JSON.parse(await read(a))),
		flag: async () => flagSensitive(parseNameStatus(await read(a))),
		files: async () => parseNameStatus(await read(a)),
		stop: async () =>
			stopReason({
				patch: await read(a),
				key: process.env.SOCLAAS_API_KEY ?? '',
				changes: parseNameStatus(await read(b))
			}),
		outcome: async () => roundOutcome(JSON.parse(await read(a)))
	};
	if (!commands[cmd]) throw new Error(`unknown command: ${cmd}`);
	console.log(JSON.stringify(await commands[cmd]()));
}
