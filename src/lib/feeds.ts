/**
 * RSS feeds: one of every article, and one of only the Umbraco and xStatic articles picked for it.
 *
 * The Umbraco feed is the one registered with the Umbraco Community blog directory (community.umbraco.com),
 * which feeds the Umbraco Discord bot and UMB.FYI, so it is opt-in: an article needs the `fyi` tag as well as
 * `umbraco` or `xstatic`, and archived posts are left out. `fyi` only picks the feed, so it is never written
 * out as a <category>. Each item carries its
 * cover as a 1200px JPEG (`media:content` and `media:thumbnail`), the same image the page's `og:image` uses.
 * The endpoints are src/pages/rss/*.xml.ts; the footer links every page to its feeds (FeedLinks).
 */
import { getCollection, type CollectionEntry } from 'astro:content';
import { getImage } from 'astro:assets';
import { urlFor } from './content';

type Article = CollectionEntry<'articles'>;

const SITE = 'https://www.sammullins.co.uk';
const UMBRACO_TAGS = ['umbraco', 'xstatic'];
/** The opt-in tag for the Umbraco feed, and so for UMB.FYI and the Umbraco Discord bot. */
const FEED_TAG = 'fyi';

const listed = (a: Article) => !a.data.hidden && !a.data.noindex;
const umbracoTags = (tags: string[]) => tags.some((t) => UMBRACO_TAGS.includes(t.toLowerCase()));
const umbracoTagged = (a: Article) => umbracoTags(a.data.tags);
const isFeedTag = (t: string) => t.toLowerCase() === FEED_TAG;
const pickedForFeed = (a: Article) => a.data.tags.some(isFeedTag);

export interface Feed {
  id: 'articles' | 'umbraco';
  path: string;
  title: string;
  /** The button label on an article page. */
  label: string;
  description: string;
  includes: (a: Article) => boolean;
}

export const feeds: Feed[] = [
  {
    id: 'articles',
    path: '/rss/articles.xml',
    title: 'Sam Mullins: articles',
    label: 'All articles',
    description: 'Every article and note by Sam Mullins.',
    includes: listed,
  },
  {
    id: 'umbraco',
    path: '/rss/umbraco.xml',
    title: 'Sam Mullins: Umbraco and xStatic',
    label: 'Umbraco and xStatic',
    description: 'Articles by Sam Mullins about Umbraco and xStatic, the static site generator for Umbraco.',
    includes: (a) => listed(a) && !a.data.archived && umbracoTagged(a) && pickedForFeed(a),
  },
];

/** The feeds a page's footer links to: always all articles, plus Umbraco when the page is tagged for it. */
export const feedsFor = (tags: string[] = []): Feed[] => feeds.filter((f) => f.id === 'articles' || umbracoTags(tags));

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');

async function item(a: Article): Promise<string> {
  const link = `${SITE}${urlFor(a)}`;
  const lines = [
    `<title>${esc(a.data.title)}</title>`,
    `<link>${link}</link>`,
    `<guid isPermaLink="true">${link}</guid>`,
    `<pubDate>${a.data.date.toUTCString()}</pubDate>`,
    `<description>${esc(a.data.description)}</description>`,
    ...a.data.tags.filter((t) => !isFeedTag(t)).map((t) => `<category>${esc(t)}</category>`),
  ];
  if (a.data.cover) {
    const img = await getImage({ src: a.data.cover.src, width: 1200, format: 'jpg', quality: 80 });
    const url = esc(new URL(img.src, SITE).href);
    lines.push(`<media:content url="${url}" medium="image" type="image/jpeg" />`, `<media:thumbnail url="${url}" />`);
  }
  return `    <item>\n${lines.map((l) => `      ${l}`).join('\n')}\n    </item>`;
}

/** The RSS 2.0 response for one feed, newest first. */
export async function rssResponse(id: Feed['id']): Promise<Response> {
  const feed = feeds.find((f) => f.id === id)!;
  const articles = (await getCollection('articles'))
    .filter(feed.includes)
    .sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
  const items = await Promise.all(articles.map(item));
  const lastBuild = articles[0]?.data.date ?? new Date();

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:media="http://search.yahoo.com/mrss/">
  <channel>
    <title>${esc(feed.title)}</title>
    <link>${SITE}/articles/</link>
    <atom:link href="${SITE}${feed.path}" rel="self" type="application/rss+xml" />
    <description>${esc(feed.description)}</description>
    <language>en-gb</language>
    <lastBuildDate>${lastBuild.toUTCString()}</lastBuildDate>
    <image>
      <url>${SITE}/apple-touch-icon.png</url>
      <title>${esc(feed.title)}</title>
      <link>${SITE}/articles/</link>
    </image>
${items.join('\n')}
  </channel>
</rss>
`;
  return new Response(body, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
}
