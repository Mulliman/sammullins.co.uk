/**
 * Agent view (ticket 901): render any entry as clean Markdown, i.e. what an LLM should read.
 */
import type { ImageMetadata } from 'astro';
import { getCollection } from 'astro:content';
import { adventHubFor, containsBlock, hubIsLive, runQuery, urlFor, type AnyEntry, type Block } from './content';
import { lastChanged } from './git';
import { codeEffects } from './markdown';

const SITE = 'https://www.sammullins.co.uk';

// Every image asset, keyed by repo path, so `~/assets/` and relative image links in Markdown bodies can be resolved.
const assets = import.meta.glob<{ default: ImageMetadata }>('/src/assets/**/*.{avif,svg,jpg,jpeg,png,webp}', {
  eager: true,
});

function resolveBodyImage(entry: AnyEntry, rel: string): string {
  if (/^https?:/.test(rel) || rel.startsWith('/')) return rel;
  // `~/` is src/, as in tsconfig.json; anything else is relative to the entry's file.
  const aliased = rel.startsWith('~/');
  const base = aliased ? ['src'] : (entry.filePath ?? '').replace(/\\/g, '/').split('/').slice(0, -1);
  for (const seg of (aliased ? rel.slice(2) : rel).split('/')) {
    if (seg === '..') base.pop();
    else if (seg !== '.') base.push(seg);
  }
  const key = '/' + base.join('/');
  const meta = assets[key]?.default;
  return meta ? SITE + meta.src : rel;
}

const abs = (href?: string) => (!href ? '' : href.startsWith('/') ? SITE + href : href);
const img = (m: { src: ImageMetadata; alt: string }) => `![${m.alt}](${SITE}${m.src.src})`;

async function blockToMd(b: Block, entry: AnyEntry): Promise<string> {
  switch (b.type) {
    case 'hero':
      return [`# ${b.heading}`, b.subheading].filter(Boolean).join('\n\n');
    case 'intro':
      return [b.heading && `## ${b.number ? `${b.number}. ` : ''}${b.heading}`, b.lead].filter(Boolean).join('\n\n');
    case 'prose':
      return b.markdown;
    case 'body':
      return (entry.body ?? '')
        .replace(/!\[([^\]]*)\]\(([^)]+)\)/g, (_m, alt, src) => `![${alt}](${resolveBodyImage(entry, src)})`)
        .trim();
    case 'callout':
      return `> **${b.title ?? b.tone}**\n>\n> ${b.body.replace(/\n/g, '\n> ')}`;
    case 'image':
      return [img(b.image), b.caption && `_${b.caption}_`].filter(Boolean).join('\n\n');
    case 'gallery':
      return [b.heading && `## ${b.heading}`, ...b.images.map((i) => `- ${img(i)}${i.caption ? ` ${i.caption}` : ''}`)]
        .filter(Boolean)
        .join('\n');
    case 'cards': {
      const manual = (b.items ?? []).map(
        (i) => `- ${i.href ? `[${i.title}](${abs(i.href)})` : `**${i.title}**`}${i.text ? `: ${i.text}` : ''}`,
      );
      const queried = b.query
        ? (await runQuery(b.query)).map((e) => `- [${e.data.title}](${SITE}${urlFor(e)}): ${e.data.description}`)
        : [];
      return [b.heading && `## ${b.heading}`, ...manual, ...queried].filter(Boolean).join('\n');
    }
    case 'listing': {
      const items = await runQuery(b.query);
      return [
        b.heading && `## ${b.heading}`,
        ...items.map((e) => `- [${e.data.title}](${SITE}${urlFor(e)}): ${e.data.description}`),
      ]
        .filter(Boolean)
        .join('\n');
    }
    case 'logoWall':
      return [
        b.heading && `## ${b.heading}`,
        `Clients: ${b.logos.map((l) => (l.sub ? `${l.name} (${l.sub})` : l.name)).join(', ')}.`,
        b.note,
      ]
        .filter(Boolean)
        .join('\n\n');
    case 'quote':
      return `> ${b.text.replace(/\n/g, '\n> ')}${b.attribution ? `\n>\n> — ${b.attribution}` : ''}`;
    case 'code':
      return [
        b.effect && `${codeEffects[b.effect].label}:`,
        `\`\`\`${b.lang}\n${b.code}\n\`\`\``,
        (b.excerpt || b.source) &&
          `${b.excerpt ? `An excerpt${b.filename ? ` of ${b.filename}` : ''}.` : ''}${b.source ? `${b.excerpt ? ' ' : ''}Full file: ${b.source}` : ''}`,
      ]
        .filter(Boolean)
        .join('\n\n');
    case 'nextPrev':
      return [
        b.prev && `${b.prev.label ?? 'Previous'}: [${b.prev.title}](${abs(b.prev.href)})`,
        b.hub && `Series: [${b.hub.title}](${abs(b.hub.href)})`,
        b.next && `${b.next.label ?? 'Next'}: [${b.next.title}](${abs(b.next.href)})`,
      ]
        .filter(Boolean)
        .join('\n');
    case 'timeline':
      return [
        b.heading && `## ${b.heading}`,
        ...b.items.map((i) => `- **${i.when}**: ${i.title}${i.org ? `, ${i.org}` : ''}${i.body ? `. ${i.body}` : ''}`),
      ]
        .filter(Boolean)
        .join('\n');
    case 'embed':
      return `[Video: ${b.title}](https://www.youtube.com/watch?v=${b.id})`;
    case 'slider':
      return [
        b.heading && `## ${b.heading}`,
        ...b.items.map((item) => {
          switch (item.kind) {
            case 'embed':
              return `- [Video: ${item.title}](https://www.youtube.com/watch?v=${item.id})`;
            case 'image':
              return `- ${img(item.image)}${item.caption ? ` — _${item.caption}_` : ''}`;
            case 'card':
              return `- ${item.href ? `[${item.title}](${abs(item.href)})` : `**${item.title}**`}${item.text ? `: ${item.text}` : ''}`;
            case 'quote':
              return `> ${item.text}${item.attribution ? ` — ${item.attribution}` : ''}`;
            case 'prose':
              return item.markdown;
            case 'callout':
              return `> ${item.title ? `**${item.title}**: ` : ''}${item.body}`;
          }
        }),
      ]
        .filter(Boolean)
        .join('\n');
    case 'liveCompare':
      return [
        img(b.image),
        b.caption && `_${b.caption}_`,
        b.items.map((i) => `- [${i.label}](${abs(i.src)})`).join('\n'),
      ]
        .filter(Boolean)
        .join('\n\n');
    case 'diagram':
      return [b.alt, `\`\`\`mermaid\n${b.code.trim()}\n\`\`\``, b.caption && `_${b.caption}_`]
        .filter(Boolean)
        .join('\n\n');
    case 'split': {
      const cols = await Promise.all(
        b.columns.map(async (col) => (await Promise.all(col.map((x) => blockToMd(x, entry)))).join('\n\n')),
      );
      return cols.join('\n\n');
    }
    case 'section':
      return (await Promise.all(b.blocks.map((x) => blockToMd(x as Block, entry))))
        .filter((p) => p && p.trim())
        .join('\n\n');
    case 'steps':
      return [
        b.heading && `## ${b.heading}`,
        ...b.items.map((s, i) => {
          const text = `${i + 1}. ${s.text.replace(/\n/g, '\n   ')}`;
          return s.code
            ? `${text}\n\n   ${s.code.effect ? `${codeEffects[s.code.effect].label}:\n\n   ` : ''}\`\`\`${s.code.lang}\n   ${s.code.code.replace(/\n/g, '\n   ')}\n   \`\`\``
            : text;
        }),
      ]
        .filter(Boolean)
        .join('\n');
    case 'figures':
      return [
        b.heading && `## ${b.heading}`,
        ...b.items.map((i) => {
          const metric = [i.prefix, i.value, i.suffix].filter(Boolean).join(' ');
          return `- **${i.title}** (${metric})${i.text ? `: ${i.text}` : ''}`;
        }),
      ]
        .filter(Boolean)
        .join('\n');
    case 'indexList':
      return [
        b.heading && `## ${b.heading}`,
        ...b.items.map((item, idx) => {
          const bullet = b.variant === 'numbered' ? `${idx + 1}.` : '-';
          return `${bullet} ${item.title ? `**${item.title}**: ` : ''}${item.text}`;
        }),
      ]
        .filter(Boolean)
        .join('\n');
    case 'statement':
      return [b.heading && `## ${b.heading}`, ...b.lines].filter(Boolean).join('\n\n');
    case 'adventCalendar': {
      const days = (await getCollection('articles'))
        .filter((e) => e.data.advent?.calendar === b.calendar && !e.data.hidden)
        .sort((x, y) => x.data.advent!.day - y.data.advent!.day);
      return [
        b.heading && `${b.hero ? '#' : '##'} ${b.heading}`,
        b.subheading,
        ...days.map((e) => `${e.data.advent!.day}. [${e.data.title}](${SITE}${urlFor(e)}): ${e.data.description}`),
        days.length < b.doors && `_${b.doors - days.length} more doors to open._`,
      ]
        .filter(Boolean)
        .join('\n');
    }
    case 'adventHub': {
      const found = await adventHubFor(b.calendar);
      if (!found || !hubIsLive(found.hub)) return '';
      const { hub } = found;
      return [`**${hub.title}**`, hub.text, `[${hub.cta}](${abs(hub.href)})`].filter(Boolean).join('\n\n');
    }
    case 'disclosure': {
      const tags = [b.status === 'done' ? 'Done' : '', ...(b.badges ?? []).map((x) => x.label)].filter(Boolean);
      const inner = (await Promise.all(b.blocks.map((x) => blockToMd(x as Block, entry)))).filter((p) => p && p.trim());
      return [
        `### ${b.status === 'done' ? `~~${b.summary}~~` : b.summary}`,
        tags.length ? `_${tags.join(' · ')}_` : '',
        ...inner,
      ]
        .filter(Boolean)
        .join('\n\n');
    }
  }
}

export async function entryToMarkdown(entry: AnyEntry): Promise<string> {
  const d = entry.data;
  const blocks: Block[] = [...d.blocks];
  if ((entry.body ?? '').trim() && !containsBlock(blocks, 'body')) blocks.push({ type: 'body', surface: 'default' });
  const updated = lastChanged(entry.filePath) ?? d.updated ?? ('date' in d ? d.date : undefined);
  const fm = [
    '---',
    `title: ${JSON.stringify(d.title)}`,
    `description: ${JSON.stringify(d.description)}`,
    `url: ${SITE}${urlFor(entry)}`,
    'date' in d && d.date ? `date: ${d.date.toISOString().slice(0, 10)}` : '',
    updated ? `updated: ${updated.toISOString().slice(0, 10)}` : '',
    `authorship: ${d.authorship === 'sam-ai' ? 'Sam + AI' : 'Sam'}`,
    d.archived ? 'archived: true' : '',
    '---',
  ]
    .filter(Boolean)
    .join('\n');
  const parts = await Promise.all(blocks.map((b) => blockToMd(b, entry)));
  return `${fm}\n\n${parts.filter((p) => p && p.trim()).join('\n\n')}\n`;
}
