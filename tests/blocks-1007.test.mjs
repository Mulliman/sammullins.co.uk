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
    assert.match(
      f.body,
      /<button [^>]*data-copy>(?:(?!<\/button>).)*<span class="code__copy-idle">Copy<\/span>/,
      'the Copy button stays',
    );
    assert.match(f.body, /class="code__lang"/, 'the language stays, for screen readers');
  }
  for (const f of full) {
    assert.ok(
      lines(f) > 1 || /code__filename|code__foot|code__effect/.test(f.body),
      'only multi-line, named, footed or effect-marked code keeps the bar',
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

test('a wide disclosure sits on the wide column; others stay on the narrow one', () => {
  // A disclosure renders in its own band (container--*) or nested in a section (nested-block--*).
  const rows = [...html.matchAll(/<div class="([^"]*)"[^>]*>\s*<details class="disclosure/g)].map((m) => m[1]);
  assert.ok(
    rows.some((c) => /(container|nested-block)--wide/.test(c)),
    'the style guide has a wide disclosure',
  );
  assert.ok(
    rows.some((c) => /(container|nested-block)--narrow/.test(c)),
    'and a narrow one',
  );
  const css = readFileSync(join('src', 'styles', 'global.css'), 'utf8');
  assert.match(css, /--container-wide:\s*960px/);
});

test('the desk route offers the spacing toggle, which only tightens the space tokens', () => {
  const route = readFileSync(join('src', 'pages', 'pm-desk', '[id].astro'), 'utf8');
  assert.match(route, /densityToggle=\{true\}/);
  const css = readFileSync(join('src', 'styles', 'global.css'), 'utf8');
  const compact = css.match(/:root\[data-density='compact'\]\s*\{([^}]*)\}/)?.[1] ?? '';
  const names = [...compact.matchAll(/(--[\w-]+):/g)].map((m) => m[1]);
  assert.ok(names.length > 0, 'compact spacing redefines some tokens');
  for (const n of names) assert.match(n, /^--space-/, `${n} is a space token`);
});
