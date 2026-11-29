// Fallback media: items without a cover image get the subtle mid-grey SM mark panel
// whenever another item in the same listing or cards block has an image.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DIST, componentGroupsHtml } from './helpers.mjs';

// Each card in a section: does it have a cover picture, and does it have the fallback mark?
const FALLBACK = /<svg\b[^>]*class="[^"]*\bfallback-media\b[^"]*"[^>]*>[\s\S]*?<\/svg>/;
const cards = (section) =>
  [...section.matchAll(/<article class="card[\s\S]*?<\/article>/g)].map((m) => ({
    picture: /<picture\b/.test(m[0]),
    fallback: m[0].match(FALLBACK)?.[0],
  }));
// Which cards lack a cover depends on the content, so check the rule card by card: a coverless card in a
// listing that has pictures gets the mark, and a card with a picture never does.
const checkMixed = (list, where) => {
  assert.ok(list.length > 0, `${where} has cards`);
  if (!list.some((c) => c.picture)) return;
  for (const c of list) {
    if (c.picture) assert.equal(c.fallback, undefined, `${where}: a card with a cover has no fallback`);
    else {
      assert.ok(c.fallback, `${where}: a coverless card gets fallback media`);
      assert.match(c.fallback, /aria-hidden="true"/, 'fallback media is decorative');
      assert.doesNotMatch(c.fallback, /<text\b/i, 'fallback media has no text');
      assert.doesNotMatch(c.fallback, /\sid="/, 'fallback media has no ids so it can repeat safely');
    }
  }
};

test('home page latest listing: coverless articles get fallback media, covered ones do not', () => {
  const html = readFileSync(join(DIST, 'index.html'), 'utf8');
  let start = html.indexOf('What I&#39;ve written lately');
  if (start === -1) start = html.indexOf("What I've written lately");
  assert.ok(start !== -1, 'the latest listing is on the home page');
  checkMixed(cards(html.slice(start, html.indexOf('</section>', start))), 'home latest listing');
});

test('mixed grid listing in the style guide: coverless articles get fallback media', () => {
  const html = componentGroupsHtml();
  const start = html.indexOf('Grid of articles, including archived');
  assert.ok(start !== -1, 'listing-grid-articles example is rendered in the style guide');
  checkMixed(cards(html.slice(start, html.indexOf('</section>', start))), 'style guide article grid');
});

test('mixed cards block gets fallback media, while text-only cards stay text-only', () => {
  const html = componentGroupsHtml();
  const mixedStart = html.indexOf('Mixed image and fallback cards');
  assert.ok(mixedStart !== -1, 'cards-full-fallback example is rendered in the style guide');
  const mixed = html.slice(mixedStart, html.indexOf('</section>', mixedStart));
  assert.equal(
    (mixed.match(/<svg\b[^>]*class="[^"]*\bfallback-media\b[^"]*"/g) ?? []).length,
    1,
    'only the card without an image gets the fallback SVG',
  );

  const textStart = html.indexOf('Text cards, inverse surface');
  assert.ok(textStart !== -1, 'cards-text-manual example is rendered in the style guide');
  const textSection = html.slice(textStart, html.indexOf('</section>', textStart));
  assert.doesNotMatch(textSection, /\bfallback-media\b/, 'text-only cards never render fallback media');
});
