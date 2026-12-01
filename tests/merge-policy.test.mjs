// Merge policy tiers (ticket 807). See scripts/merge-policy.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { classify, approved, latestPushTime } from '../scripts/merge-policy.mjs';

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
