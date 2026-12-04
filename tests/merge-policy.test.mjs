// Merge policy tiers (ticket 807). See scripts/merge-policy.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  classify,
  approved,
  latestPushTime,
  parseScheduleDate,
  parseMergeAfter,
  parseFrontMatterDate,
  evaluateSchedule,
  isDatedContentFile,
} from '../scripts/merge-policy.mjs';
import { selectFailedPolicyRun, policyNeverStarted } from '../scripts/merge-schedule-sweep.mjs';
import { requiredChecks, policyRunHealth, evaluateGate } from '../scripts/merge-gate-health.mjs';

const tier = (files, extra = {}) => classify({ files, ...extra }).tier;

test('tickets and docs are tier 0', () => {
  assert.equal(tier(['_tasks/807-merge-tiers.md', '_docs/media.md', 'README.md']), 0);
  assert.equal(tier(['.github/PULL_REQUEST_TEMPLATE.md']), 0);
});

test('legacy docs, the decisions record and the voice guide are not bookkeeping', () => {
  assert.equal(tier(['_docs/legacy/old.md']), 1);
  assert.equal(tier(['_docs/decisions.md']), 2);
  assert.equal(tier(['_docs/voice.md']), 2);
});

test('code is tier 1', () => {
  assert.equal(tier(['src/blocks/Hero.astro', 'src/styles/global.css', 'tests/schema.test.mjs']), 1);
  assert.equal(tier(['scripts/tasks/status.mjs', '.agents/skills/pm-pass/SKILL.md']), 1);
  assert.equal(tier(['src/content/style-guide/components.yaml']), 1);
});

test('content, URLs, hosting, CI, dependencies and agent rules are tier 2', () => {
  for (const f of [
    'src/content/articles/x.md',
    'src/data/redirects.json',
    'src/data/site.yaml',
    'netlify.toml',
    'netlify/plugins/astro-image-cache/index.js',
    'astro.config.mjs',
    'integrations/noindex-until-live.mjs',
    'public/js/analytics.js',
    'public/js/count.js',
    '.github/workflows/ci.yml',
    '.github/actions/setup-lychee/action.yml',
    'package.json',
    'pnpm-lock.yaml',
    'pnpm-workspace.yaml',
    'renovate.json',
    'AGENTS.md',
    'CLAUDE.md',
    '.claude/settings.json',
    'scripts/merge-policy.mjs',
    'scripts/merge-schedule-sweep.mjs',
    'scripts/merge-gate-health.mjs',
    'tests/merge-policy.test.mjs',
    'tests/hygiene.test.mjs',
    'tests/hygiene-rules.mjs',
    'tests/hygiene-rules.test.mjs',
    'SECURITY.md',
  ]) {
    assert.equal(tier([f]), 2, f);
  }
});

test('one tier 2 file makes the whole change tier 2, with a reason per file', () => {
  const r = classify({ files: ['src/blocks/Hero.astro', 'src/content/pages/index.md', 'netlify.toml'] });
  assert.equal(r.tier, 2);
  assert.equal(r.reasons.length, 2);
});

test('Renovate: non-major is tier 0, major is tier 2', () => {
  const files = ['package.json', 'pnpm-lock.yaml'];
  assert.equal(tier(files, { author: 'renovate[bot]', commitAuthors: ['renovate[bot]'] }), 0);
  assert.equal(tier(['.github/workflows/ci.yml'], { author: 'renovate[bot]', commitAuthors: ['renovate[bot]'] }), 0);
  assert.equal(tier(files, { author: 'renovate[bot]', labels: ['dependencies', 'major'] }), 2);
  assert.equal(tier(files, { author: 'Mulliman' }), 2);
});

test('Renovate PR with non-bot commits or unexpected files is tier 2', () => {
  assert.equal(
    tier(['package.json', 'pnpm-lock.yaml'], {
      author: 'renovate[bot]',
      commitAuthors: ['renovate[bot]', 'someone-else'],
    }),
    2,
  );
  assert.equal(
    tier(['package.json', 'scripts/merge-policy.mjs'], {
      author: 'renovate[bot]',
      commitAuthors: ['renovate[bot]'],
    }),
    2,
  );
  assert.equal(
    tier(['package.json', 'astro.config.mjs'], {
      author: 'renovate[bot]',
      commitAuthors: ['renovate[bot]'],
    }),
    2,
  );
});

test('an empty change is tier 1, never auto-merged as docs', () => {
  assert.equal(tier([]), 1);
});

test('approval: the right person, after the latest push', () => {
  const base = { approvers: ['Mulliman'], headPushedAt: '2026-11-16T10:00:00Z' };
  assert.equal(approved({ ...base, labeledBy: 'Mulliman', labeledAt: '2026-11-16T10:05:00Z' }), true);
  assert.equal(approved({ ...base, labeledBy: 'Mulliman', labeledAt: '2026-11-16T09:59:00Z' }), false);
  assert.equal(approved({ ...base, labeledBy: 'some-bot', labeledAt: '2026-11-16T10:05:00Z' }), false);
  assert.equal(approved({ ...base, labeledBy: undefined, labeledAt: undefined }), false);
  assert.equal(approved({ ...base, labeledBy: 'Mulliman', labeledAt: 'not-a-date' }), false);
});

test('latestPushTime rejects backdated commits via server check-suite time and synchronize action', () => {
  // Backdated commit pushed at 10:10 (after Sam labeled at 10:05): earliest check suite catches it.
  const pushed = latestPushTime({
    committerDate: '2020-01-01T00:00:00Z',
    checkSuiteDates: ['2026-11-16T10:12:00Z', '2026-11-16T10:10:00Z'],
  });
  assert.equal(pushed, '2026-11-16T10:10:00.000Z');
  assert.equal(
    approved({
      approvers: ['Mulliman'],
      labeledBy: 'Mulliman',
      labeledAt: '2026-11-16T10:05:00Z',
      headPushedAt: pushed,
    }),
    false,
  );

  // Legitimate commit pushed at 10:03, labeled at 10:05, later check suite at 10:06 still passes.
  const legit = latestPushTime({
    committerDate: '2026-11-16T10:00:00Z',
    checkSuiteDates: ['2026-11-16T10:03:00Z', '2026-11-16T10:06:00Z'],
    eventAction: 'labeled',
  });
  assert.equal(
    approved({
      approvers: ['Mulliman'],
      labeledBy: 'Mulliman',
      labeledAt: '2026-11-16T10:05:00Z',
      headPushedAt: legit,
    }),
    true,
  );

  // Synchronize event invalidates any prior label even without check suites.
  const synced = latestPushTime({
    committerDate: '2020-01-01T00:00:00Z',
    eventAction: 'synchronize',
    now: '2026-11-16T10:10:00Z',
  });
  assert.equal(
    approved({
      approvers: ['Mulliman'],
      labeledBy: 'Mulliman',
      labeledAt: '2026-11-16T10:05:00Z',
      headPushedAt: synced,
    }),
    false,
  );
});

test('parseScheduleDate: date-only defaults to 00:01 Europe/London (GMT and BST)', () => {
  // Winter (GMT = UTC+0)
  assert.equal(parseScheduleDate('2026-12-03'), '2026-12-03T00:01:00.000Z');
  assert.equal(parseScheduleDate('2026-12-03 08:30'), '2026-12-03T08:30:00.000Z');
  // Summer (BST = UTC+1): 00:01 London is 23:01 UTC the previous day
  assert.equal(parseScheduleDate('2026-07-03'), '2026-07-02T23:01:00.000Z');
  assert.equal(parseScheduleDate('2026-07-03 08:30'), '2026-07-03T07:30:00.000Z');
  // Explicit offset / Z
  assert.equal(parseScheduleDate('2026-12-03T09:00:00Z'), '2026-12-03T09:00:00.000Z');
  assert.equal(parseScheduleDate('2026-12-03T09:00+02:00'), '2026-12-03T07:00:00.000Z');
  // Quotes and backticks
  assert.equal(parseScheduleDate('"2026-12-03"'), '2026-12-03T00:01:00.000Z');
  assert.equal(parseScheduleDate('`2026-12-03 07:00`'), '2026-12-03T07:00:00.000Z');
  // Invalid dates fail closed
  assert.equal(parseScheduleDate('2026-02-30'), null);
  assert.equal(parseScheduleDate('2026-12-03 25:00'), null);
  assert.equal(parseScheduleDate('tomorrow'), null);
  assert.equal(parseScheduleDate(''), null);
});

test('parseMergeAfter: reads PR body directives, ignores code fences, fails closed on bad values', () => {
  const body = ['Some context', '```markdown', 'Merge after: 2099-01-01', '```', '- **Merge after:** 2026-12-05'].join(
    '\n',
  );
  const holds = parseMergeAfter(body);
  assert.equal(holds.length, 1);
  assert.equal(holds[0].at, '2026-12-05T00:01:00.000Z');

  const bad = parseMergeAfter('Merge after: next Tuesday');
  assert.equal(bad.length, 1);
  assert.ok(bad[0].error);

  // Template HTML comment does not trigger a hold
  assert.deepEqual(parseMergeAfter('<!-- Merge after: YYYY-MM-DD [HH:MM] -->'), []);
});

test('parseFrontMatterDate: extracts YAML date from content files and ignores body text', () => {
  const md = ['---', 'title: "Day 3"', 'date: "2026-12-03" # aidvent day 3', '---', '', 'date: 2099-01-01'].join('\n');
  const hold = parseFrontMatterDate(md, 'src/content/articles/day-3.md');
  assert.equal(hold?.at, '2026-12-03T00:01:00.000Z');

  const noDate = parseFrontMatterDate('---\ntitle: "About"\n---\nHello', 'src/content/pages/about.md');
  assert.equal(noDate, null);

  assert.equal(isDatedContentFile('src/content/articles/day-3.md'), true);
  assert.equal(isDatedContentFile('src/content/pages/about.md'), true);
  assert.equal(isDatedContentFile('src/content/style-guide/components.yaml'), false);
  assert.equal(isDatedContentFile('src/blocks/Hero.astro'), false);
});

test('evaluateSchedule: enforces PR body and content dates, holds until the latest timestamp', () => {
  const article = {
    path: 'src/content/articles/day-3.md',
    content: '---\ntitle: "Day 3"\ndate: 2026-12-03\n---\n',
  };

  // Before 00:01 on Dec 3 -> held
  const before = evaluateSchedule({ contentFiles: [article], now: '2026-12-03T00:00:59Z' });
  assert.equal(before.held, true);
  assert.equal(before.releaseAt, '2026-12-03T00:01:00.000Z');

  // At 00:01 on Dec 3 -> released
  const atRelease = evaluateSchedule({ contentFiles: [article], now: '2026-12-03T00:01:00Z' });
  assert.equal(atRelease.held, false);
  assert.equal(atRelease.hasSchedule, true);

  // Both PR body (08:00) and article date (00:01) -> held until 08:00
  const combined = evaluateSchedule({
    body: 'Merge after: 2026-12-03 08:00',
    contentFiles: [article],
    now: '2026-12-03T07:00:00Z',
  });
  assert.equal(combined.held, true);
  assert.equal(combined.releaseAt, '2026-12-03T08:00:00.000Z');

  // Malformed Merge after always holds
  const malformed = evaluateSchedule({ body: 'Merge after: soon', now: '2026-12-03T12:00:00Z' });
  assert.equal(malformed.held, true);
});

test('selectFailedPolicyRun: selects only a completed failed latest run', () => {
  assert.equal(selectFailedPolicyRun([]), null);
  assert.equal(selectFailedPolicyRun([{ id: 1, status: 'completed', conclusion: 'success' }]), null);
  assert.equal(selectFailedPolicyRun([{ id: 2, status: 'in_progress', conclusion: null }]), null);
  assert.deepEqual(
    selectFailedPolicyRun([
      { id: 3, status: 'completed', conclusion: 'failure' },
      { id: 2, status: 'completed', conclusion: 'success' },
    ]),
    { id: 3, status: 'completed', conclusion: 'failure' },
  );
});

test('policyNeverStarted: flags a latest run GitHub refused to start', () => {
  assert.equal(policyNeverStarted([]), false);
  assert.equal(policyNeverStarted([{ status: 'completed', conclusion: 'failure' }]), false);
  assert.equal(
    policyNeverStarted([
      { status: 'completed', conclusion: 'startup_failure' },
      { status: 'completed', conclusion: 'success' },
    ]),
    true,
  );
});

// The 4 Dec 2026 incident (PR #119 live a day early): the ruleset as it was, and runs that never started.
const rulesWithout = [
  { type: 'pull_request', parameters: {} },
  {
    type: 'required_status_checks',
    parameters: {
      required_status_checks: [
        { context: 'Accessibility (axe, WCAG 2.2 AA)' },
        { context: 'Check, test and build' },
        { context: 'Internal links' },
        { context: 'title' },
        { context: 'Lighthouse budgets' },
      ],
    },
  },
];
const rulesWith = [
  ...rulesWithout,
  { type: 'required_status_checks', parameters: { required_status_checks: [{ context: 'Merge policy' }] } },
];
const started = [{ id: 3, status: 'completed', conclusion: 'failure' }];
const refused = [
  { id: 5, status: 'in_progress', conclusion: null },
  { id: 4, status: 'completed', conclusion: 'startup_failure' },
  { id: 3, status: 'completed', conclusion: 'startup_failure' },
  { id: 2, status: 'completed', conclusion: 'success' },
];

test('merge gate health: required checks are merged across rulesets', () => {
  assert.ok(!requiredChecks(rulesWithout).includes('Merge policy'));
  assert.ok(requiredChecks(rulesWith).includes('Merge policy'));
  assert.deepEqual(requiredChecks([]), []);
});

test('merge gate health: counts the startup_failure streak', () => {
  assert.deepEqual(
    { ok: policyRunHealth(refused).ok, streak: policyRunHealth(refused).streak },
    { ok: false, streak: 2 },
  );
  assert.equal(policyRunHealth(started).ok, true);
  assert.equal(policyRunHealth([]).ok, true);
});

test('merge gate health: the 4 Dec incident fails on both causes and names the auto-merge PR', () => {
  const pulls = [
    { number: 119, title: 'content: AIdvent Day 5', auto_merge: { merge_method: 'squash' } },
    { number: 120, title: 'fix: gap', auto_merge: null },
  ];
  const r = evaluateGate({ rules: rulesWithout, runs: refused, pulls });
  assert.equal(r.ok, false);
  assert.equal(r.problems.length, 2);
  assert.deepEqual(r.atRisk, ['PR #119 (content: AIdvent Day 5) has auto-merge enabled']);
  assert.equal(evaluateGate({ rules: rulesWith, runs: refused }).ok, false);
  assert.equal(evaluateGate({ rules: rulesWithout, runs: started }).ok, false);
  const healthy = evaluateGate({ rules: rulesWith, runs: started, pulls });
  assert.deepEqual(healthy, { ok: true, problems: [], atRisk: [] });
});
