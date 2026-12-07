// The RSS feeds (src/lib/feeds.ts): every article, and current Umbraco and xStatic articles only, the one
// registered with the Umbraco Community blog directory (and so UMB.FYI). Article pages link to them.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'node-html-parser';
import { DIST } from './helpers.mjs';

const feedFile = (name) => join(DIST, 'rss', `${name}.xml`);
const built = existsSync(feedFile('umbraco')) && existsSync(feedFile('articles'));

function items(name) {
  const xml = readFileSync(feedFile(name), 'utf8');
  assert.match(xml, /^<\?xml version="1.0" encoding="UTF-8"\?>\n<rss version="2.0"/);
  return parse(xml, { lowerCaseTagName: true })
    .querySelectorAll('item')
    .map((item) => {
      const title = item.querySelector('title')?.text;
      // <link> is a void element to an HTML parser, so read the permalink guid, which matches it.
      const link = item.querySelector('guid')?.text.trim() ?? '';
      assert.match(link, /^https:\/\/www\.sammullins\.co\.uk\/articles\/[^/]+\/$/, `${title}: live article link`);
      const slug = new URL(link).pathname.split('/')[2];
      const page = join(DIST, 'articles', slug, 'index.html');
      assert.ok(existsSync(page), `${title}: page is built`);
      return {
        title,
        slug,
        html: readFileSync(page, 'utf8'),
        tags: item.querySelectorAll('category').map((c) => c.text.toLowerCase()),
        cover: /<media:content url="https:\/\/www\.sammullins\.co\.uk\/_astro\/[^"]+\.jpg"/.test(item.toString()),
      };
    });
}

test('umbraco feed: current Umbraco or xStatic articles only, each with a cover', { skip: !built }, () => {
  const list = items('umbraco');
  assert.ok(list.length > 0, 'the feed has items');
  for (const i of list) {
    assert.ok(i.tags.includes('umbraco') || i.tags.includes('xstatic'), `${i.title}: tagged umbraco or xstatic`);
    assert.ok(i.cover, `${i.title}: has a cover image`);
    assert.doesNotMatch(i.html, /article-head__archived/, `${i.title}: not archived`);
  }
});

test('articles feed: every Umbraco item and more, newest first', { skip: !built }, () => {
  const all = items('articles');
  const slugs = new Set(all.map((i) => i.slug));
  for (const i of items('umbraco')) assert.ok(slugs.has(i.slug), `${i.title}: in the articles feed`);
  assert.ok(all.length > items('umbraco').length, 'the articles feed has more than Umbraco');
  assert.ok(!slugs.has('page-structure-example-article'), 'hidden examples are left out');
});

test('article pages link to their feeds above the footer', { skip: !built }, () => {
  for (const i of items('articles')) {
    const feeds = [...i.html.matchAll(/<a class="[^"]*feed-links__button[^"]*" href="(\/rss\/[a-z]+\.xml)"/g)].map(
      (m) => m[1],
    );
    const umbraco = i.tags.includes('umbraco') || i.tags.includes('xstatic');
    assert.deepEqual(feeds, umbraco ? ['/rss/articles.xml', '/rss/umbraco.xml'] : ['/rss/articles.xml'], i.title);
  }
});

test('every page head links both feeds', { skip: !built }, () => {
  const html = readFileSync(join(DIST, 'index.html'), 'utf8');
  assert.match(html, /<link rel="alternate" type="application\/rss\+xml" href="\/rss\/articles\.xml"/);
  assert.match(html, /<link rel="alternate" type="application\/rss\+xml" href="\/rss\/umbraco\.xml"/);
});
