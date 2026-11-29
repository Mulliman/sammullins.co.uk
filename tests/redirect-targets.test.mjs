// Ticket 604: a redirect may point at another site over https (the xStatic docs), and resolve() treats it as a
// redirect, not a broken link. Plain http and other schemes are rejected in redirects.json.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, resolve, isExternal } from './helpers.mjs';

test('an https redirect target resolves as a redirect, not a 404', () => {
  const map = new Map([['/old/', { to: 'https://example.org/Page.html', status: 301 }]]);
  assert.deepEqual(resolve('/old/', map), { status: 301, path: 'https://example.org/Page.html', external: true });
});

test('an internal redirect to a missing page is still broken', () => {
  const map = new Map([['/old/', { to: '/does-not-exist-604/', status: 301 }]]);
  assert.equal(resolve('/old/', map).status, 404);
});

test('isExternal accepts https only', () => {
  assert.equal(isExternal('https://mulliman.github.io/xStatic-for-Umbraco/index.html'), true);
  assert.equal(isExternal('http://example.org/'), false);
  assert.equal(isExternal('/software/'), false);
});

test('every redirect in redirects.json is a site path or an https URL', () => {
  const redirects = JSON.parse(readFileSync(join(ROOT, 'src/data/redirects.json'), 'utf8'));
  const bad = Object.entries(redirects)
    .filter(([, r]) => !r.to.startsWith('/') && !isExternal(r.to))
    .map(([from, r]) => `${from} → ${r.to}`);
  assert.deepEqual(bad, [], 'redirect targets must start with / or https://');
});
