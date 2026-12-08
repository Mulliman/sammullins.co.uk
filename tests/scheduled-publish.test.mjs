// Scheduled publishing, fail-closed: production builds hold future-dated content, and the nightly
// workflow rebuilds production when something is due.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { showFuturePosts, isFuture, publishTime, scheduled } from '../src/lib/scheduled.ts';
import { frontMatterDate, dueEntries } from '../scripts/scheduled-publish.mjs';
import { checkEnv } from '../scripts/check.mjs';
import { steps as verifySteps } from '../scripts/verify.mjs';

const now = new Date('2026-12-04T21:11:00Z');

test('production and unknown contexts hold future posts (fail closed)', () => {
  assert.equal(showFuturePosts({}), false);
  assert.equal(showFuturePosts({ CONTEXT: 'production' }), false);
  assert.equal(showFuturePosts({ CONTEXT: 'something-new' }), false);
  assert.equal(showFuturePosts({ SHOW_FUTURE_POSTS: '1' }), false);
});

test('dev, deploy previews, branch deploys and SHOW_FUTURE_POSTS=true show future posts', () => {
  assert.equal(showFuturePosts({}, true), true);
  assert.equal(showFuturePosts({ CONTEXT: 'deploy-preview' }), true);
  assert.equal(showFuturePosts({ CONTEXT: 'branch-deploy' }), true);
  assert.equal(showFuturePosts({ CONTEXT: 'production', SHOW_FUTURE_POSTS: 'true' }), true);
});

test('isFuture: dated after now is held; past, now and undated are not', () => {
  assert.equal(isFuture({ date: new Date('2026-12-05') }, now), true);
  assert.equal(isFuture({ date: '2026-12-05' }, now), true);
  assert.equal(isFuture({ date: new Date('2026-12-04') }, now), false);
  assert.equal(isFuture({ date: now }, now), false);
  assert.equal(isFuture({}, now), false);
  assert.equal(isFuture({ date: undefined }, now), false);
  assert.equal(isFuture({ date: 'not a date' }, now), false);
  assert.equal(publishTime({ date: '2026-12-05' })?.toISOString(), '2026-12-05T00:00:00.000Z');
});

function fakeStore(entries) {
  const map = new Map(entries.map((e) => [e.id, e]));
  return { entries: () => [...map.entries()], delete: (id) => map.delete(id), keys: () => [...map.keys()] };
}

async function runLoader(env, dev = false) {
  const store = fakeStore([
    { id: 'live', data: { date: new Date('2026-12-01') } },
    { id: 'tomorrow', data: { date: new Date('2026-12-05') } },
    { id: 'undated', data: {} },
  ]);
  const inner = { name: 'glob-loader', load: async () => {} };
  const loader = scheduled(inner, { env, dev, now: () => now });
  await loader.load({ store, logger: { info() {} } });
  return store.keys();
}

test('scheduled loader drops future entries in production builds', async () => {
  assert.deepEqual(await runLoader({ CONTEXT: 'production' }), ['live', 'undated']);
  assert.deepEqual(await runLoader({}), ['live', 'undated']);
});

test('scheduled loader keeps future entries in previews and dev', async () => {
  assert.deepEqual(await runLoader({ CONTEXT: 'deploy-preview' }), ['live', 'tomorrow', 'undated']);
  assert.deepEqual(await runLoader({}, true), ['live', 'tomorrow', 'undated']);
});

test('frontMatterDate reads quoted, unquoted and commented dates', () => {
  assert.equal(
    frontMatterDate('---\ntitle: x\ndate: "2026-12-05"\n---\nbody')?.toISOString(),
    '2026-12-05T00:00:00.000Z',
  );
  assert.equal(frontMatterDate("---\ndate: '2026-12-05'\n---\n")?.toISOString(), '2026-12-05T00:00:00.000Z');
  assert.equal(
    frontMatterDate('---\r\ndate: 2026-12-05 # Day 5\r\n---\r\n')?.toISOString(),
    '2026-12-05T00:00:00.000Z',
  );
  assert.equal(frontMatterDate('---\ntitle: x\n---\ndate: 2026-12-05'), undefined);
  assert.equal(frontMatterDate('no front matter'), undefined);
});

test('dueEntries: only content dated in the last window, not future or old', () => {
  const at = new Date('2026-12-05T00:10:00Z');
  const entries = [
    { path: 'today.md', date: new Date('2026-12-05') },
    { path: 'tomorrow.md', date: new Date('2026-12-06') },
    { path: 'last-week.md', date: new Date('2026-11-28') },
    { path: 'yesterday.md', date: new Date('2026-12-04') },
    { path: 'undated.md', date: undefined },
  ];
  assert.deepEqual(
    dueEntries(entries, at).map((e) => e.path),
    ['today.md', 'yesterday.md'],
  );
});

test('pnpm check syncs with SHOW_FUTURE_POSTS=true so it checks future drafts and preserves dev assets', () => {
  assert.equal(showFuturePosts(checkEnv({})), true);
  assert.equal(showFuturePosts(checkEnv({ CONTEXT: 'production' })), true);
});

test('pnpm verify builds with SHOW_FUTURE_POSTS=true, as CI does, so it preserves dev assets', () => {
  const build = verifySteps.find(([name]) => name === 'Build');
  assert.ok(build, 'verify has a Build step');
  assert.equal(showFuturePosts(build[3] ?? {}), true);
});
