// The RSS feeds (src/lib/feeds.ts): every article, and current Umbraco and xStatic articles only, the one
// registered with the Umbraco Community blog directory (and so UMB.FYI). Article pages link to them.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'node-html-parser';
import { DIST, ROOT } from './helpers.mjs';
import { articlePath } from '../scripts/article-path.mjs';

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

/** The front matter tags of an article's source, lower-cased. */
const sourceTags = (slug) => {
  const md = readFileSync(articlePath(ROOT, slug), 'utf8');
  const line = md.match(/^tags:\s*\[(.*)\]\s*$/m)?.[1] ?? '';
  return [...line.matchAll(/["']([^"']+)["']/g)].map((m) => m[1].toLowerCase());
};

test('umbraco feed: current Umbraco or xStatic articles tagged fyi only, each with a cover', { skip: !built }, () => {
  const list = items('umbraco');
  assert.ok(list.length > 0, 'the feed has items');
  for (const i of list) {
    assert.ok(i.tags.includes('umbraco') || i.tags.includes('xstatic'), `${i.title}: tagged umbraco or xstatic`);
    assert.ok(sourceTags(i.slug).includes('fyi'), `${i.title}: opted in with the fyi tag`);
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
  for (const i of all) assert.ok(!i.tags.includes('fyi'), `${i.title}: the fyi tag is not a category`);
});

/** The RSS links in a page's footer, in order. */
const footerFeeds = (html) =>
  [
    ...(html.split('<footer')[1] ?? '').matchAll(/<a class="[^"]*feed-links__link[^"]*" href="(\/rss\/[a-z]+\.xml)"/g),
  ].map((m) => m[1]);

test('the footer links each article to its feeds, under the nav', { skip: !built }, () => {
  for (const i of items('articles')) {
    const umbraco = i.tags.includes('umbraco') || i.tags.includes('xstatic');
    assert.deepEqual(
      footerFeeds(i.html),
      umbraco ? ['/rss/articles.xml', '/rss/umbraco.xml'] : ['/rss/articles.xml'],
      i.title,
    );
    const footer = i.html.split('<footer')[1];
    assert.ok(footer.indexOf('feed-links') > footer.indexOf('</nav>'), `${i.title}: feeds sit under the footer nav`);
  }
});

test('other pages link the articles feed only', { skip: !built }, () => {
  for (const page of ['index.html', join('cv', 'index.html'), join('software', 'index.html')]) {
    assert.deepEqual(footerFeeds(readFileSync(join(DIST, page), 'utf8')), ['/rss/articles.xml'], page);
  }
});

test('every page head links both feeds', { skip: !built }, () => {
  const html = readFileSync(join(DIST, 'index.html'), 'utf8');
  assert.match(html, /<link rel="alternate" type="application\/rss\+xml" href="\/rss\/articles\.xml"/);
  assert.match(html, /<link rel="alternate" type="application\/rss\+xml" href="\/rss\/umbraco\.xml"/);
});
