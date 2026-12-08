// Unit tests for the build-time Mermaid `diagram` block helper and built style-guide output.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DIST } from './helpers.mjs';
import { GOOGLE_TRACKING_OR_FONTS, INLINE_STYLE } from './hygiene-rules.mjs';

test('diagram examples render accessible, CSP-safe inline SVG in the built media guide', () => {
  const page = join(DIST, 'style-guide', 'components', 'media', 'index.html');
  assert.ok(existsSync(page), 'media components guide page should be built');
  const html = readFileSync(page, 'utf8');

  assert.match(html, /class="diagram__frame"/, 'built page includes diagram frames');
  assert.match(html, /role="img" aria-labelledby="m-[0-9a-f]{8}-title"/, 'SVG carries role="img" and scoped title');
  assert.match(html, /<title id="m-[0-9a-f]{8}-title">/, 'SVG includes an accessible <title>');
  assert.ok(!GOOGLE_TRACKING_OR_FONTS.test(html), 'rendered diagrams contain no Google Fonts @import');
  assert.ok(!INLINE_STYLE.test(html), 'rendered diagrams contain no inline style attributes on HTML');

  // Verify multiple diagrams on the same page do not share duplicate SVG IDs (e.g. arrowhead).
  const ids = [...html.matchAll(/\bid="(m-[0-9a-f]{8}-[^"]+)"/g)].map((m) => m[1]);
  assert.ok(ids.length >= 6, 'multiple diagrams emit scoped SVG IDs');
  assert.equal(new Set(ids).size, ids.length, 'every scoped SVG ID on the page is unique');
});
