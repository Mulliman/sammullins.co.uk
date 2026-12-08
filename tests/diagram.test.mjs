// Unit tests for the build-time Mermaid `diagram` block helper and built style-guide output.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DIST, ROOT } from './helpers.mjs';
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

  // Verify every CSS variable referenced inside rendered diagram SVGs is mapped in Diagram.astro.
  const diagramCss = readFileSync(join(ROOT, 'src', 'blocks', 'Diagram.astro'), 'utf8');
  const svgChunks = [...html.matchAll(/<div class="diagram__frame"[^>]*>([\s\S]*?)<\/div>/g)].map((m) => m[1]);
  assert.ok(svgChunks.length >= 3, 'all three diagram examples rendered');
  const usedVars = new Set(svgChunks.flatMap((s) => [...s.matchAll(/var\((--[^,)]+)/g)].map((m) => m[1])));
  assert.ok(usedVars.has('--bg'), 'edge label uses --bg (regression guard against black pill backgrounds)');
  for (const v of usedVars) {
    assert.ok(
      new RegExp(`${v}\\s*:`).test(diagramCss),
      `Diagram.astro must define ${v} so SVG elements never fall back to unset/black`,
    );
  }
});
