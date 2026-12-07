// The Umbraco-only RSS feed registered with the Umbraco Community blog directory (and so UMB.FYI).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'node-html-parser';
import { DIST } from './helpers.mjs';

const file = join(DIST, 'rss', 'umbraco.xml');

test('umbraco feed: only Umbraco or xStatic articles, live links and a cover each', { skip: !existsSync(file) }, () => {
  const xml = readFileSync(file, 'utf8');
  assert.match(xml, /^<\?xml version="1.0" encoding="UTF-8"\?>\n<rss version="2.0"/);
  const items = parse(xml, { lowerCaseTagName: true }).querySelectorAll('item');
  assert.ok(items.length > 0, 'the feed has items');
  for (const item of items) {
    const title = item.querySelector('title')?.text;
    // <link> is a void element to an HTML parser, so read the permalink guid, which matches it.
    const link = item.querySelector('guid')?.text.trim();
    assert.match(link ?? '', /^https:\/\/www\.sammullins\.co\.uk\/articles\/[^/]+\/$/, `${title}: live article link`);
    const tags = item.querySelectorAll('category').map((c) => c.text.toLowerCase());
    assert.ok(
      tags.includes('umbraco') || tags.includes('xstatic'),
      `${title}: tagged umbraco or xstatic (${tags.join(', ')})`,
    );
    const slug = new URL(link).pathname.split('/')[2];
    assert.ok(existsSync(join(DIST, 'articles', slug, 'index.html')), `${title}: page is built`);
    assert.match(
      item.toString(),
      /<media:content url="https:\/\/www\.sammullins\.co\.uk\/_astro\/[^"]+\.jpg"/,
      `${title}: has a cover image`,
    );
  }
});

test('umbraco feed: linked from every page head', { skip: !existsSync(file) }, () => {
  const html = readFileSync(join(DIST, 'index.html'), 'utf8');
  assert.match(html, /<link rel="alternate" type="application\/rss\+xml" href="\/rss\/umbraco\.xml"/);
});
