/**
 * /rss/umbraco.xml: an RSS 2.0 feed of only the Umbraco and xStatic articles.
 *
 * The site covers more than Umbraco, so this filtered feed is the one registered with the Umbraco
 * Community blog directory (community.umbraco.com), which feeds the Umbraco Discord bot and UMB.FYI.
 * An article is in it when its `tags` include `umbraco` or `xstatic`. Each item carries its cover as a
 * 1200px JPEG (`media:content` and `media:thumbnail`), the same image the page's `og:image` uses.
 */
import type { APIRoute } from 'astro';
import { getCollection, type CollectionEntry } from 'astro:content';
import { getImage } from 'astro:assets';
import { urlFor } from '../../lib/content';

const SITE = 'https://www.sammullins.co.uk';
const FEED_PATH = '/rss/umbraco.xml';
const FEED_TAGS = ['umbraco', 'xstatic'];

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');

function inFeed(a: CollectionEntry<'articles'>): boolean {
  return !a.data.hidden && !a.data.noindex && a.data.tags.some((t) => FEED_TAGS.includes(t.toLowerCase()));
}

async function item(a: CollectionEntry<'articles'>): Promise<string> {
  const link = `${SITE}${urlFor(a)}`;
  const lines = [
    `<title>${esc(a.data.title)}</title>`,
    `<link>${link}</link>`,
    `<guid isPermaLink="true">${link}</guid>`,
    `<pubDate>${a.data.date.toUTCString()}</pubDate>`,
    `<description>${esc(a.data.description)}</description>`,
    ...a.data.tags.map((t) => `<category>${esc(t)}</category>`),
  ];
  if (a.data.cover) {
    const img = await getImage({ src: a.data.cover.src, width: 1200, format: 'jpg', quality: 80 });
    const url = esc(new URL(img.src, SITE).href);
    lines.push(`<media:content url="${url}" medium="image" type="image/jpeg" />`, `<media:thumbnail url="${url}" />`);
  }
  return `    <item>\n${lines.map((l) => `      ${l}`).join('\n')}\n    </item>`;
}

export const GET: APIRoute = async () => {
  const articles = (await getCollection('articles'))
    .filter(inFeed)
    .sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
  const items = await Promise.all(articles.map(item));
  const lastBuild = articles[0]?.data.date ?? new Date();

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:media="http://search.yahoo.com/mrss/">
  <channel>
    <title>Sam Mullins: Umbraco and xStatic</title>
    <link>${SITE}/articles/</link>
    <atom:link href="${SITE}${FEED_PATH}" rel="self" type="application/rss+xml" />
    <description>Articles by Sam Mullins about Umbraco and xStatic, the static site generator for Umbraco.</description>
    <language>en-gb</language>
    <lastBuildDate>${lastBuild.toUTCString()}</lastBuildDate>
    <image>
      <url>${SITE}/apple-touch-icon.png</url>
      <title>Sam Mullins: Umbraco and xStatic</title>
      <link>${SITE}/articles/</link>
    </image>
${items.join('\n')}
  </channel>
</rss>
`;
  return new Response(body, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
};
