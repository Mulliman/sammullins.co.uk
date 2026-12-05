import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DIST } from './helpers.mjs';

const page = (...parts) => readFileSync(join(DIST, ...parts, 'index.html'), 'utf8');
const hubOf = (html) => {
  const m = html.match(/<aside\b[^>]*class="[^"]*\badvent-hub\b[^"]*"[\s\S]*?<\/aside>/);
  return m ? m[0] : '';
};
const cardHrefs = (hub) =>
  [...hub.matchAll(/<a\b[^>]*class="[^"]*\badvent-hub__card-link\b[^"]*"[^>]*href="([^"]+)"/g)].map((m) => m[1]);

test('AIdvent Day 1 includes up to 3 related AIdvent articles inside AdventHub, including Day 2 as Next', () => {
  const hub = hubOf(page('articles', 'constraints-stop-slop'));
  assert.ok(hub, 'Day 1 should render AdventHub');
  const hrefs = cardHrefs(hub);
  assert.equal(hrefs.length, 3, 'Day 1 should surface 3 related AIdvent articles');
  assert.ok(!hrefs.includes('/articles/constraints-stop-slop/'), 'must not link to the current article');
  assert.ok(hrefs.includes('/articles/one-issue-is-all-it-takes/'), 'must include Day 2');
  assert.match(hub, /Day 2[\s\S]*?Next/, 'Day 2 should be marked as Next');
});

test('AIdvent Day 3 includes Previous (Day 2), Next (Day 4), and a third day inside AdventHub', () => {
  const hub = hubOf(page('articles', 'claude-architect-foundations-vs-professional'));
  assert.ok(hub, 'Day 3 should render AdventHub');
  const hrefs = cardHrefs(hub);
  assert.equal(hrefs.length, 3, 'Day 3 should surface 3 related AIdvent articles');
  assert.ok(
    !hrefs.includes('/articles/claude-architect-foundations-vs-professional/'),
    'must not link to the current article',
  );
  assert.ok(hrefs.includes('/articles/one-issue-is-all-it-takes/'), 'must include Day 2');
  assert.ok(hrefs.includes('/articles/dogfood-your-own-styles/'), 'must include Day 4');
  assert.match(hub, /Day 2[\s\S]*?Previous/, 'Day 2 should be marked as Previous');
  assert.match(hub, /Day 4[\s\S]*?Next/, 'Day 4 should be marked as Next');
});

test('promoted AdventHub on a non-AIdvent article includes up to 3 AIdvent articles while live', () => {
  const hub = hubOf(page('articles', '5-cool-things-i-used-to-build-xstatic'));
  if (!hub) return; // after promoteUntil passes, the promoted band is omitted
  const hrefs = cardHrefs(hub);
  assert.equal(hrefs.length, 3, 'promoted article hub should show 3 latest AIdvent articles');
});

test('home page AdventHub block stays compact without duplicate article cards', () => {
  const html = page();
  const hub = hubOf(html);
  if (!hub) return; // after promoteUntil passes, the promoted band is omitted
  assert.equal(cardHrefs(hub).length, 0, 'home AdventHub block should stay compact without duplicate article cards');
});
