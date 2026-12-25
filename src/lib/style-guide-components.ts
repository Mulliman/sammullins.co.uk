/**
 * Helpers for the style guide's components page (ticket 1304).
 */
import type { Block } from './content';

/** One line on each block type, shown under its heading. Typed so a new block type must be described here. */
export const BLOCK_GUIDE: Record<Block['type'], { title: string; summary: string }> = {
  hero: {
    title: 'Hero',
    summary: 'A full-width opening band with a heading, an optional subheading and an optional photo.',
  },
  intro: {
    title: 'Intro',
    summary: 'A text section with a heading, a larger lead paragraph and an optional button.',
  },
  prose: { title: 'Prose', summary: 'Markdown text at a readable measure, in one band.' },
  body: {
    title: 'Body',
    summary: "The page's own Markdown, rendered where the block sits. The guide shows a stand-in for it.",
  },
  callout: {
    title: 'Callout',
    summary: 'A labelled note. The tone is shown by a label and an icon, never by colour alone.',
  },
  image: {
    title: 'Image',
    summary: 'One photo with an optional caption, at a set width, with a soft frame or a blurred backdrop.',
  },
  gallery: {
    title: 'Gallery',
    summary: 'Rows of photos that share a height and read left to right. Each one opens in a lightbox.',
  },
  cards: {
    title: 'Cards',
    summary: 'Cards from items written by hand, from a collection query, or both.',
  },
  listing: {
    title: 'Listing',
    summary: 'A collection query shown as a grid, a list or a notes feed. An empty listing renders nothing.',
  },
  logoWall: { title: 'Logo wall', summary: 'A row of logos, each one optionally linked.' },
  quote: { title: 'Quote', summary: 'A pull quote, with an optional attribution and source.' },
  code: { title: 'Code', summary: 'A code block with an optional filename and a Copy button.' },
  nextPrev: { title: 'Next and previous', summary: 'Links to the previous and next pages in a series.' },
  timeline: {
    title: 'Timeline',
    summary: 'A dated list of roles, certificates, milestones or education.',
  },
  embed: { title: 'Embed', summary: 'A YouTube video that loads only after the reader clicks it.' },
  slider: {
    title: 'Slider',
    summary:
      'A horizontal carousel showing 1 to 3 active slides across the container, with neighbouring slides faded at the edges. Supports cards, images, embeds, quotes, prose, and callouts.',
  },
  liveCompare: {
    title: 'Live compare',
    summary: 'One picture of several versions of a page, and a button that opens the real files in tabs.',
  },
  diagram: {
    title: 'Diagram',
    summary:
      'A Mermaid diagram compiled at build time into accessible, theme-aware inline SVG with zero client-side JavaScript.',
  },
  split: {
    title: 'Split',
    summary: 'Two columns of blocks, with a ratio and an option to reverse them on a phone.',
  },
  section: {
    title: 'Section',
    summary: 'One band (surface and spacing) holding several blocks in order.',
  },
  steps: {
    title: 'Steps',
    summary:
      'A numbered list of steps. Each step is Markdown, with an optional command or snippet that has a Copy button.',
  },
  disclosure: {
    title: 'Disclosure',
    summary:
      'A row that is closed by default and opens to show its blocks, with optional badges and a done state. Works without JS.',
  },
  figures: {
    title: 'Figures',
    summary:
      'Oversized editorial metrics side by side, or a ladder with progressive weight and scale bars, stepping up or down.',
  },
  indexList: {
    title: 'Index list',
    summary: 'A list of points: centred icon columns, two-column titled rows, or a numbered index rail.',
  },
  statement: {
    title: 'Statement',
    summary:
      'Display-scale editorial sentences at one even weight (plain, the default), with a bold final line (manifesto), or as a short acrostic verse.',
  },
  adventCalendar: {
    title: 'Advent calendar',
    summary:
      "A night scene of pines and falling snow with a grid of doors, one per day. Articles join it by calendar id; opening a door shows the article's cover, title and outline in a dialog, and ?day=N opens one on arrival.",
  },
  adventHub: {
    title: 'Advent hub',
    summary:
      "A band of the advent calendar's night scene with its wordmark, line and a button to open it. Shows until the calendar's promoteUntil day.",
  },
};

/** The guide entry for a block type. Throws for a type with no description. */
export function guideFor(type: string): { title: string; summary: string } {
  if (!Object.prototype.hasOwnProperty.call(BLOCK_GUIDE, type)) {
    throw new Error(`style guide: no description for block type "${type}" (add it to BLOCK_GUIDE)`);
  }
  return BLOCK_GUIDE[type as Block['type']];
}

/**
 * The YAML for each example, taken from the source text of components.yaml: the lines under each entry's
 * `block:` key, dedented. Keys are example ids, in file order. The collection validates the same data.
 */
export function snippetsFrom(source: string): Map<string, string> {
  const out = new Map<string, string>();
  let id: string | undefined;
  let inBlock = false;
  let lines: string[] = [];

  const flush = () => {
    if (!id) return;
    const dedented = lines.map((l) => (l.startsWith('    ') ? l.slice(4) : l.trim() === '' ? '' : l));
    out.set(id, dedented.join('\n').replace(/\n+$/, '') + '\n');
  };

  for (const line of source.split('\n')) {
    const top = line.match(/^([A-Za-z][\w-]*):\s*$/);
    if (top) {
      flush();
      id = top[1];
      inBlock = false;
      lines = [];
      continue;
    }
    if (!id) continue;
    if (/^ {2}block:\s*$/.test(line)) {
      inBlock = true;
      continue;
    }
    if (/^ {2}\S/.test(line)) {
      inBlock = false;
      continue;
    }
    if (inBlock) lines.push(line);
  }
  flush();
  return out;
}
