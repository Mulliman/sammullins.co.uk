// Ticket 1007: fixes found by comparing a dogfooded desk page with a generic agent page.
// Checked on the style guide's components page, which renders every example in components.yaml.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { componentGroupsHtml } from './helpers.mjs';

const html = componentGroupsHtml();
const figures = [...html.matchAll(/<figure class="([^"]*)" data-code>([\s\S]*?)<\/figure>/g)].map((m) => ({
  cls: m[1].split(' '),
  body: m[2],
}));
const lines = (f) => (f.body.match(/<code[^>]*>([\s\S]*?)<\/code>/)?.[1] ?? '').trimEnd().split('\n').length;

test('one-line code is compact and keeps its Copy button and language; longer code keeps the bar', () => {
  const compact = figures.filter((f) => f.cls.includes('code--compact'));
  const full = figures.filter((f) => !f.cls.includes('code--compact'));
  assert.ok(compact.length > 0, 'at least one compact figure');
  assert.ok(full.length > 0, 'at least one figure with a bar');
  for (const f of compact) {
    assert.equal(lines(f), 1, 'compact figures hold exactly one line');
    assert.doesNotMatch(f.body, /code__filename/, 'a figure with a filename is never compact');
    assert.match(f.body, /data-copy[^>]*>Copy</, 'the Copy button stays');
    assert.match(f.body, /class="code__lang"/, 'the language stays, for screen readers');
  }
  for (const f of full) {
    assert.ok(
      lines(f) > 1 || /code__filename|code__foot/.test(f.body),
      'only multi-line, named or footed code keeps the bar',
    );
  }
});

test('a callout with a title shows the title alone, and the tone is still in the text for screen readers', () => {
  const titled = [...html.matchAll(/<p class="callout__label[^"]*"[^>]*>[\s\S]*?<\/p>/g)]
    .map((m) => m[0])
    .filter((l) => l.includes('callout__title'));
  assert.ok(titled.length > 0, 'the style guide has a titled callout');
  for (const l of titled) {
    assert.match(l, /class="callout__tone visually-hidden[^"]*"[^>]*>(Note|Tip|Warning|From the archive): </);
  }
});

test('the desk route has no footer and no sticky header', () => {
  const route = readFileSync(join('src', 'pages', 'pm-desk', '[id].astro'), 'utf8');
  assert.match(route, /footer=\{false\}/);
  assert.match(route, /stickyHeader=\{false\}/);
});
