/**
 * Content helpers: URLs, queries and series navigation (tickets 102, 305).
 */
import { getCollection, getEntry, type CollectionEntry } from 'astro:content';

export type ListableCollection = 'articles' | 'software' | 'albums';
export type AnyEntry =
  CollectionEntry<'pages'> | CollectionEntry<'articles'> | CollectionEntry<'software'> | CollectionEntry<'albums'>;

export type Block = CollectionEntry<'pages'>['data']['blocks'][number];
export type BlockOf<T extends Block['type']> = Extract<Block, { type: T }>;
export type Query = BlockOf<'listing'>['query'];

/** True if a block of `type` appears anywhere, including inside sections and split columns. */
export function containsBlock(blocks: readonly Block[], type: Block['type']): boolean {
  return blocks.some(
    (b) =>
      b.type === type ||
      ((b.type === 'section' || b.type === 'disclosure') && containsBlock(b.blocks as Block[], type)) ||
      (b.type === 'split' && b.columns.some((col) => containsBlock(col, type))),
  );
}

/** Public URL for an entry. Always has a trailing slash; mirrors the legacy URL structure. */
export function urlFor(entry: AnyEntry): string {
  switch (entry.collection) {
    case 'pages':
      return entry.id === 'home' ? '/' : `/${entry.id}/`;
    case 'articles':
      return `/articles/${entry.id}/`;
    case 'software':
      return `/software/${entry.id}/`;
    case 'albums':
      return `/photography/photoshare21/${entry.id}/`;
  }
}

/** Source file path, relative to the repo root (for "view source" links). */
export function sourcePathFor(entry: AnyEntry): string {
  return entry.filePath ?? `src/content/${entry.collection}/${entry.id}.md`;
}

const dateOf = (e: AnyEntry) => ('date' in e.data && e.data.date ? e.data.date.valueOf() : 0);

/** Run a block query against a collection. Hidden items are never listed. */
export async function runQuery(q: Query): Promise<AnyEntry[]> {
  let items = (await getCollection(q.from)) as AnyEntry[];
  items = items.filter((e) => !e.data.hidden);

  if (q.archived === 'exclude') items = items.filter((e) => !e.data.archived);
  if (q.archived === 'only') items = items.filter((e) => e.data.archived);
  if (q.tags?.length) items = items.filter((e) => q.tags!.some((t) => e.data.tags.includes(t)));
  if (q.kind) items = items.filter((e) => e.collection === 'articles' && e.data.kind === q.kind);
  if (q.status) items = items.filter((e) => e.collection === 'software' && e.data.status === q.status);
  if (q.parent) items = items.filter((e) => e.id.startsWith(`${q.parent}/`));
  if (q.topLevelOnly) items = items.filter((e) => !e.id.includes('/'));

  const orderOf = (e: AnyEntry) => (e.collection === 'software' ? (e.data.order ?? 999) : 999);
  items.sort((a, b) => {
    switch (q.sort) {
      case 'date-asc':
        return dateOf(a) - dateOf(b);
      case 'order':
        return orderOf(a) - orderOf(b) || a.data.title.localeCompare(b.data.title);
      case 'title':
        return a.data.title.localeCompare(b.data.title);
      default:
        return dateOf(b) - dateOf(a);
    }
  });

  return q.limit ? items.slice(0, q.limit) : items;
}

/** Previous/next within a software docs series, ordered by `order`. */
export async function seriesNav(entry: CollectionEntry<'software'>) {
  const series = entry.data.series;
  if (!series) return {};
  const all = (await getCollection('software'))
    .filter((e) => e.data.series === series)
    .sort((a, b) => (a.data.order ?? 999) - (b.data.order ?? 999));
  const i = all.findIndex((e) => e.id === entry.id);
  const toLink = (e?: CollectionEntry<'software'>) => (e ? { title: e.data.title, href: urlFor(e) } : undefined);
  return { prev: toLink(all[i - 1]), next: toLink(all[i + 1]) };
}

export async function getSite() {
  const s = await getEntry('settings', 'site');
  if (!s) throw new Error('src/data/site.yaml is missing the `site` entry');
  return s.data;
}

/** Position of an article in its numbered series ("Part 2 of 3"), or undefined if it has none. */
export async function articleSeriesPart(entry: CollectionEntry<'articles'>) {
  const { series, order } = entry.data;
  if (!series || !order) return undefined;
  const total = (await getCollection('articles')).filter((e) => e.data.series === series).length;
  return { part: order, total, label: 'Part' };
}

/** Whole minutes to read Markdown at about 220 words a minute; code blocks and link URLs don't count. */
export function readingMinutes(markdown: string): number {
  const prose = markdown
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/\]\([^)]*\)/g, ']')
    .replace(/<[^>]+>/g, ' ');
  const words = prose.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
  return Math.max(1, Math.round(words / 220));
}

/**
 * The words an article's blocks add to its body (ticket 1503), so an article written in sections still gets
 * an honest reading time. Counts what a reader reads in the flow of the piece: prose, intros, quotes,
 * callouts, steps, figures, lists, statements and timelines, inside sections, splits and disclosures.
 * Cards, listings and series links at the end are navigation, not reading, so they don't count.
 */
export function blockWords(blocks: readonly Block[]): string {
  const out: string[] = [];
  const walk = (list: readonly Block[]) => {
    for (const b of list) {
      switch (b.type) {
        case 'section':
        case 'disclosure':
          walk(b.blocks as Block[]);
          break;
        case 'split':
          b.columns.forEach((col) => walk(col as Block[]));
          break;
        case 'prose':
          out.push(b.markdown);
          break;
        case 'intro':
          out.push(b.heading ?? '', b.lead ?? '');
          break;
        case 'quote':
          out.push(b.text);
          break;
        case 'callout':
          out.push(b.title ?? '', b.body);
          break;
        case 'steps':
          out.push(...b.items.map((i) => i.text));
          break;
        case 'figures':
          out.push(...b.items.map((i) => `${i.title} ${i.value} ${i.text ?? ''}`));
          break;
        case 'indexList':
          out.push(...b.items.map((i) => `${i.title ?? ''} ${i.text}`));
          break;
        case 'statement':
          out.push(...b.lines);
          break;
        case 'timeline':
          out.push(...b.items.map((i) => `${i.title} ${i.body ?? ''}`));
          break;
        default:
          break;
      }
    }
  };
  walk(blocks);
  return out.join('\n\n');
}

/** Whole minutes to read an entry, counting both its Markdown body and its content blocks. */
export function entryReadingMinutes(entry: Pick<CollectionEntry<'articles'>, 'body' | 'data'>): number {
  return readingMinutes(`${entry.body ?? ''}\n\n${blockWords(entry.data.blocks)}`);
}

/**
 * Top-level section headings from an entry's blocks (for articles written in sections rather than a single
 * Markdown body, e.g. the AIdvent door outline). Collects `intro` headings and `## ` headings inside `prose`.
 */
export function blockOutline(blocks: readonly Block[]): string[] {
  const out: string[] = [];
  const walk = (list: readonly Block[]) => {
    for (const b of list) {
      if (b.type === 'section' || b.type === 'disclosure') {
        walk(b.blocks as Block[]);
      } else if (b.type === 'split') {
        b.columns.forEach((col) => walk(col as Block[]));
      } else if (b.type === 'intro' && b.heading) {
        out.push(b.heading);
      } else if (b.type === 'prose') {
        for (const m of b.markdown.matchAll(/^##\s+(.+)$/gm)) {
          if (m[1]) out.push(m[1].trim());
        }
      }
    }
  };
  walk(blocks);
  return out;
}

/**
 * An article's place in its advent calendar (ticket 1503): the days either side that are published, and the
 * calendar page as the series' hub. Days are published by merging them, so a day only links to days that exist.
 */
export async function adventNav(entry: CollectionEntry<'articles'>) {
  const advent = entry.data.advent;
  if (!advent) return undefined;
  const days = (await getCollection('articles'))
    .filter((e) => e.data.advent?.calendar === advent.calendar && !e.data.hidden)
    .sort((a, b) => a.data.advent!.day - b.data.advent!.day);
  const i = days.findIndex((e) => e.id === entry.id);
  const toLink = (e?: CollectionEntry<'articles'>) =>
    e
      ? {
          title: e.data.title,
          href: urlFor(e),
          label: `Day ${e.data.advent!.day}`,
          ...(e.data.cover ? { image: { ...e.data.cover, alt: '', decorative: true } } : {}),
        }
      : undefined;

  const found = await adventHubFor(advent.calendar);
  return {
    prev: toLink(days[i - 1]),
    next: toLink(days[i + 1]),
    hub: found?.hub,
    part: { part: advent.day, total: found?.doors ?? days.length, label: 'Day' },
  };
}

export type AdventHubData = {
  calendar: string;
  title: string;
  text?: string;
  href: string;
  cta: string;
  wordmark?: string;
  /** The last day it is promoted (YYYY-MM-DD, London), from the calendar's `promoteUntil`. */
  until?: string;
};

export type AdventHubArticle = {
  day: number;
  title: string;
  description: string;
  href: string;
  /** Short role beside the day number on an advent article ("Previous", "Next", "Latest"). */
  role?: 'Previous' | 'Next' | 'Latest';
  cover?: CollectionEntry<'articles'>['data']['cover'];
};

/** Today's date in London as YYYY-MM-DD, the timezone the advent calendar works in. */
export const londonToday = (now = new Date()) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/London' }).format(now);

/** The hub for an advent calendar: the page holding its `adventCalendar` block, its line and wordmark. */
export async function adventHubFor(calendar: string): Promise<{ hub: AdventHubData; doors: number } | undefined> {
  for (const page of await getCollection('pages')) {
    const cal = findBlock(page.data.blocks, 'adventCalendar', (b) => b.calendar === calendar);
    if (!cal) continue;
    return {
      doors: cal.doors,
      hub: {
        calendar,
        title: page.data.title,
        text: cal.subheading ?? page.data.description,
        href: urlFor(page),
        cta: 'Open the calendar',
        ...(cal.wordmark ? { wordmark: cal.wordmark } : {}),
        ...(cal.promoteUntil ? { until: cal.promoteUntil.toISOString().slice(0, 10) } : {}),
      },
    };
  }
  return undefined;
}

/**
 * Up to `limit` published articles from `calendar` to show inside the AdventHub band at the bottom of an
 * article. On a day of the calendar itself, picks its immediate neighbours (Previous / Next) and fills any
 * remaining slot with the newest other published days. On any other article, shows the newest published days.
 */
export async function adventHubArticles(calendar: string, currentId?: string, limit = 3): Promise<AdventHubArticle[]> {
  const days = (await getCollection('articles'))
    .filter((e) => e.data.advent?.calendar === calendar && !e.data.hidden)
    .sort((a, b) => a.data.advent!.day - b.data.advent!.day);

  const toItem = (e: CollectionEntry<'articles'>, role?: AdventHubArticle['role']): AdventHubArticle => ({
    day: e.data.advent!.day,
    title: e.data.title,
    description: e.data.description,
    href: urlFor(e),
    ...(role ? { role } : {}),
    ...(e.data.cover ? { cover: e.data.cover } : {}),
  });

  if (!currentId) {
    return [...days]
      .reverse()
      .slice(0, limit)
      .map((e) => toItem(e));
  }

  const idx = days.findIndex((e) => e.id === currentId);
  if (idx === -1) {
    return [...days]
      .reverse()
      .slice(0, limit)
      .map((e) => toItem(e));
  }

  const latest = days.at(-1);
  const prev = idx > 0 ? days[idx - 1] : undefined;
  const next = idx < days.length - 1 ? days[idx + 1] : undefined;
  const picked = new Map<string, AdventHubArticle>();

  if (prev) picked.set(prev.id, toItem(prev, 'Previous'));
  if (next) picked.set(next.id, toItem(next, 'Next'));

  for (const e of [...days].reverse()) {
    if (picked.size >= limit) break;
    if (e.id === currentId || picked.has(e.id)) continue;
    picked.set(e.id, toItem(e, latest && e.id === latest.id ? 'Latest' : undefined));
  }

  // On a day with a Next article, sort ascending (Previous -> Next -> Latest). On the latest day itself,
  // sort descending so the most recent catch-up days appear first.
  const list = [...picked.values()];
  return next ? list.sort((a, b) => a.day - b.day) : list.sort((a, b) => b.day - a.day);
}

/** True while a hub should show: it has no end date, or today (London) is on or before it. */
export const hubIsLive = (hub: AdventHubData, today = londonToday()) => !hub.until || today <= hub.until;

/** The calendar being promoted on every article right now (one with a `promoteUntil` not yet passed), if any. */
export async function promotedAdventHub(): Promise<AdventHubData | undefined> {
  const today = londonToday();
  for (const page of await getCollection('pages')) {
    const cal = findBlock(page.data.blocks, 'adventCalendar', (b) => !!b.promoteUntil);
    if (!cal) continue;
    const found = await adventHubFor(cal.calendar);
    if (found && hubIsLive(found.hub, today)) return found.hub;
  }
  return undefined;
}
/** The first block of `type` (searching sections, splits and disclosures) that passes `test`. */
export function findBlock<T extends Block['type']>(
  blocks: readonly Block[],
  type: T,
  test: (b: BlockOf<T>) => boolean = () => true,
): BlockOf<T> | undefined {
  for (const b of blocks) {
    if (b.type === type && test(b as BlockOf<T>)) return b as BlockOf<T>;
    const children =
      b.type === 'section' || b.type === 'disclosure'
        ? [b.blocks as Block[]]
        : b.type === 'split'
          ? (b.columns as Block[][])
          : [];
    for (const list of children) {
      const found = findBlock(list, type, test);
      if (found) return found;
    }
  }
  return undefined;
}
