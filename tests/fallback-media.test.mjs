// Fallback media: items without a cover image get the subtle mid-grey SM mark panel
// whenever another item in the same listing or cards block has an image.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DIST, componentGroupsHtml } from './helpers.mjs';

test('home page latest listing fills the coverless article with fallback media', () => {
  const html = readFileSync(join(DIST, 'index.html'), 'utf8');
  const start = html.indexOf('What I&#39;ve written lately');
  const section = html.slice(start !== -1 ? start : html.indexOf("What I've written lately"));
  const svgs = [...section.matchAll(/<svg\b[^>]*class="[^"]*\bfallback-media\b[^"]*"[^>]*>[\s\S]*?<\/svg>/g)].map(
    (m) => m[0],
  );
  assert.equal(svgs.length, 1, 'exactly one card in the 3-up latest listing has no cover');
  assert.match(svgs[0], /aria-hidden="true"/, 'fallback media is decorative');
  assert.doesNotMatch(svgs[0], /<text\b/i, 'fallback media has no text');
  assert.doesNotMatch(svgs[0], /\sid="/, 'fallback media has no ids so it can repeat safely');
});

test('mixed grid listing in the style guide fills the coverless article with fallback media', () => {
  const html = componentGroupsHtml();
  const start = html.indexOf('Grid of articles, including archived');
  assert.ok(start !== -1, 'listing-grid-articles example is rendered in the style guide');
  const section = html.slice(start, html.indexOf('</section>', start));
  assert.match(
    section,
    /<svg\b[^>]*class="[^"]*\bfallback-media\b[^"]*"/,
    'coverless article gets fallback media alongside covered ones',
  );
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
