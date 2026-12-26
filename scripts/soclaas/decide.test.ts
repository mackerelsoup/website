import { test, expect } from 'bun:test';
import {
	flagSensitive,
	parseNameStatus,
	parseVerdict,
	planQueue,
	roundOutcome,
	stopReason
} from './decide';

const issue = (number: number, labelledAt: string, change = {}) => ({
	number,
	author: 'owner',
	labeller: 'owner',
	labelledAt,
	openBlockers: 0,
	openAgentPr: false,
	...change
});

test('the earliest labelled issue starts when nothing runs', () => {
	const p = planQueue(
		'owner',
		[issue(7, '2026-12-06T10:02:00Z'), issue(9, '2026-12-06T10:01:00Z'), issue(3, '2026-12-06T10:03:00Z')],
		null
	);
	expect(p.start).toBe(9);
	expect(p.status).toEqual([
		{ number: 7, body: '**SoCLaaS queue:** position 1 of 2.\n\n- Running: #9' },
		{ number: 3, body: '**SoCLaaS queue:** position 2 of 2.\n\n- Running: #9\n- Ahead: #7' }
	]);
});

test('nothing starts while a run is in progress', () => {
	const p = planQueue('owner', [issue(7, '2026-12-06T10:00:00Z')], 0);
	expect(p.start).toBeNull();
	expect(p.status[0].body).toContain('Running: another issue');
});

test('a blocked issue waits without holding up the queue', () => {
	const p = planQueue(
		'owner',
		[issue(1, '2026-12-06T10:00:00Z', { openBlockers: 2 }), issue(2, '2026-12-06T11:00:00Z')],
		null
	);
	expect(p.start).toBe(2);
	expect(p.status).toEqual([{ number: 1, body: expect.stringContaining('2 open blocker(s)') }]);
});

test.each([
	['another author', { author: 'stranger' }, /written by/],
	['another labeller', { labeller: 'stranger' }, /labelled by/],
	['an existing agent PR', { openAgentPr: true }, /open agent PR/]
])('an issue is refused for %s', (_, change, reason) => {
	const p = planQueue('owner', [issue(5, '2026-12-06T10:00:00Z', change)], null);
	expect(p.start).toBeNull();
	expect(p.status).toEqual([]);
	expect(p.refuse[0].number).toBe(5);
	expect(p.refuse[0].reason).toMatch(reason);
});

test.each([
	['agent instructions and settings', 'CLAUDE.md'],
	['agent instructions and settings', '.claude/settings.json'],
	['agent instructions and settings', 'docs/agents/domain.md'],
	['agent instructions and settings', 'opencode.json'],
	['GitHub configuration', '.github/CODEOWNERS'],
	['GitHub configuration', 'scripts/soclaas/decide.ts'],
	['deploy script', 'deploy.ps1'],
	['environment files', '.env.example'],
	['dependencies', 'package.json'],
	['dependencies', 'bun.lock'],
	['build, lint and database configuration', 'vite.config.ts'],
	['build, lint and database configuration', 'drizzle.config.ts'],
	['build, lint and database configuration', 'eslint.config.js'],
	['migrations', 'drizzle/0001_new.sql'],
	['authentication and permissions', 'src/hooks.server.ts'],
	['authentication and permissions', 'src/lib/server/permissions.ts'],
	['authentication and permissions', 'src/lib/server/admin-auth.ts']
])('flags %s: %s', (group, path) => {
	expect(flagSensitive([{ status: 'M', path }])).toEqual([{ path, group }]);
});

test('ordinary files are not flagged', () => {
	const paths = ['src/routes/cloud/files/+page.svelte', 'context/domain.md', 'README.md'];
	expect(flagSensitive(paths.map((path) => ({ status: 'M', path })))).toEqual([]);
});

test('renaming a sensitive file away is flagged', () => {
	const out = flagSensitive([{ status: 'R100', oldPath: 'deploy.ps1', path: 'old/deploy.txt' }]);
	expect(out).toEqual([{ path: 'deploy.ps1 → old/deploy.txt', group: 'deploy script' }]);
});

test('deleting a sensitive file is flagged', () => {
	expect(flagSensitive([{ status: 'D', path: 'bun.lock' }])).toEqual([
		{ path: 'bun.lock', group: 'dependencies' }
	]);
});

const KEY = 'sk-test-0123456789';
const ok = { patch: '+const x = 1;\n', key: KEY, changes: [{ status: 'M', path: 'src/a.ts' }] };

test('an ordinary patch does not stop the run', () => {
	expect(stopReason(ok)).toBeNull();
});

test('a patch containing the key stops the run', () => {
	expect(stopReason({ ...ok, patch: `+const k = "${KEY}";\n` })).toMatch(/key/);
});

test.each([
	{ status: 'M', path: '.github/workflows/soclaas.yml' },
	{ status: 'A', path: '.github/workflows/new.yaml' },
	{ status: 'R100', oldPath: '.github/workflows/soclaas.yml', path: 'x.yml' }
])('changing a workflow file stops the run: %o', (change) => {
	expect(stopReason({ ...ok, changes: [change] })).toMatch(/workflow/);
});

const blocking = {
	blocking: true,
	summary: 'Admin id is not checked',
	file: 'src/routes/cloud/admin/+page.server.ts',
	line: 12,
	failure: 'id "abc" becomes NaN and the deny silently no-ops'
};
const suggestion = { blocking: false, summary: 'Rename idOf to parseId' };

test('a well-formed verdict parses', () => {
	expect(parseVerdict({ findings: [blocking, suggestion] })).toEqual({
		findings: [blocking, suggestion]
	});
});

test.each([
	['missing', undefined],
	['not an object', 'looks good to me'],
	['without findings', {}],
	['with a malformed finding', { findings: [{ blocking: 'yes', summary: 'x' }] }],
	['with a blocking finding lacking a line', { findings: [{ ...blocking, line: undefined }] }],
	['with a blocking finding lacking a failure', { findings: [{ ...blocking, failure: '' }] }]
])('a verdict %s is invalid', (_, raw) => {
	expect(parseVerdict(raw)).toBeNull();
});

const clean = {
	round: 1,
	agent: 'changed' as const,
	stop: null,
	checksPassed: true,
	verdict: { findings: [] } as unknown
};

test('checks pass and no blocking findings: ready for review', () => {
	expect(roundOutcome(clean).result).toBe('ready');
});

test('non-blocking findings alone do not trigger another round', () => {
	const out = roundOutcome({ ...clean, verdict: { findings: [suggestion] } });
	expect(out.result).toBe('ready');
	expect(out.suggestions).toEqual(['Rename idOf to parseId']);
});

test('failed checks with rounds remaining: another round', () => {
	const out = roundOutcome({ ...clean, round: 2, checksPassed: false, verdict: undefined });
	expect(out.result).toBe('next-round');
	expect(out.problems.join()).toMatch(/check/i);
});

test('blocking findings with rounds remaining: another round', () => {
	const out = roundOutcome({ ...clean, verdict: { findings: [blocking, suggestion] } });
	expect(out.result).toBe('next-round');
	expect(out.problems).toEqual([
		'src/routes/cloud/admin/+page.server.ts:12: Admin id is not checked. id "abc" becomes NaN and the deny silently no-ops'
	]);
	expect(out.suggestions).toEqual(['Rename idOf to parseId']);
});

test.each([
	['failed checks', { checksPassed: false, verdict: undefined }],
	['blocking findings', { verdict: { findings: [blocking] } }]
])('%s with no rounds remaining: needs-human', (_, change) => {
	const out = roundOutcome({ ...clean, round: 3, ...change });
	expect(out.result).toBe('needs-human');
	expect(out.problems.length).toBeGreaterThan(0);
});

test.each([
	['the agent makes no changes', { agent: 'no-changes' as const }, /no changes/],
	['SoCLaaS is unavailable', { agent: 'unavailable' as const }, /agent/],
	['the patch must stop', { stop: 'The patch contains the SoCLaaS key.' }, /key/],
	['the checks did not complete', { checksPassed: null }, /check/],
	['the verdict is missing', { verdict: undefined }, /review/],
	['the verdict is invalid', { verdict: { findings: 'none' } }, /review/]
])('needs-human when %s, in any round', (_, change, problem) => {
	const out = roundOutcome({ ...clean, ...change });
	expect(out.result).toBe('needs-human');
	expect(out.problems.join()).toMatch(problem);
});

test('git name-status output parses into changes', () => {
	const text = 'M\tsrc/a.ts\nD\tbun.lock\nR087\tdeploy.ps1\told/deploy.txt\n';
	expect(parseNameStatus(text)).toEqual([
		{ status: 'M', path: 'src/a.ts' },
		{ status: 'D', path: 'bun.lock' },
		{ status: 'R087', oldPath: 'deploy.ps1', path: 'old/deploy.txt' }
	]);
});
