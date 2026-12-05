// Code blocks marked with what a command does to the reader's machine (read only, makes changes,
// permanent change), so readers can tell which commands are safe to try. Checked on the style guide's
// components page, which renders every example in components.yaml.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { componentGroupsHtml } from './helpers.mjs';

const html = componentGroupsHtml();
const figures = [...html.matchAll(/<figure class="([^"]*)" data-code>([\s\S]*?)<\/figure>/g)].map((m) => ({
  cls: m[1].split(' '),
  body: m[2],
}));

const effects = {
  'read-only': 'Read only',
  changes: 'Makes changes',
  permanent: 'Permanent change',
};

test('each effect shows its word in the bar, not colour alone, and names the region', () => {
  for (const [effect, label] of Object.entries(effects)) {
    const marked = figures.filter((f) => f.cls.includes(`code--${effect}`));
    assert.ok(marked.length > 0, `the style guide shows a ${effect} command`);
    for (const f of marked) {
      assert.match(
        f.body,
        new RegExp(`<span class="code__effect"><svg[^>]*aria-hidden="true">.*?</svg>${label}</span>`),
      );
      assert.ok(!f.cls.includes('code--compact'), 'a marked command keeps its bar');
      assert.match(f.body, new RegExp(`aria-label="[^"]*, ${label.toLowerCase()}`), 'the region name says it too');
    }
  }
});

test('the effect label stays out of what Copy copies', () => {
  for (const f of figures.filter((x) => x.body.includes('code__effect'))) {
    const code = f.body.match(/<code[^>]*>([\s\S]*?)<\/code>/)?.[1] ?? '';
    assert.doesNotMatch(code, /Read only|Makes changes|Permanent change/);
  }
});
