/**
 * Content model (ticket 101).
 *
 * Every page is a typed list of blocks. A malformed block, missing alt text or
 * missing authorship fails the build, which is the safety net for AI-written content.
 * Field reference: _docs/content-model.md
 */
import { defineCollection, type SchemaContext } from 'astro:content';
import { glob, file } from 'astro/loaders';
import { z } from 'astro/zod';
import { pageThemes } from './styles/themes';
import { iconNames } from './lib/icons';
import { scheduled } from './lib/scheduled';
import { anyFolder, bracketedFolder, idsFrom } from './lib/folders';

type ImageFn = SchemaContext['image'];

/* ------------------------------------------------------------------ */
/* Shared pieces                                                       */
/* ------------------------------------------------------------------ */

const align = z.enum(['center', 'left']);
/** Section background, as the original site, with alternating light, grey and dark bands. */
const surface = z.enum(['default', 'muted', 'inverse']);
/** A button link (as the original "How it was made" and "View more" buttons). */
const cta = z.strictObject({ label: z.string().min(1), href: z.string().min(1) });

const imageFields = (image: ImageFn) => ({
  src: image(),
  alt: z.string(),
  decorative: z.boolean().default(false),
});

const requireAltText = <T extends z.ZodType<{ alt: string; decorative: boolean }>>(schema: T) =>
  schema.refine((v) => v.decorative || v.alt.trim().length > 0, {
    message: 'Image needs alt text (or set decorative: true)',
    path: ['alt'],
  });

/** An image with mandatory alt text. `alt: ""` only when explicitly decorative. */
const imageRef = (image: ImageFn) => requireAltText(z.strictObject(imageFields(image)));

const collectionName = z.enum(['articles', 'software', 'albums']);

/** A short label (ticket 1005), e.g. a kind, a ticket id or "phone". The tone colours its edge; the text carries the meaning. */
const badge = z.strictObject({
  label: z.string().min(1),
  tone: z.enum(['neutral', 'note', 'tip', 'warning']).default('neutral'),
});

/** Query used by `cards` and `listing` to pull items from a collection. */
const query = z.strictObject({
  from: collectionName,
  tags: z.array(z.string()).optional(),
  kind: z.enum(['article', 'note']).optional(),
  status: z.enum(['active', 'legacy']).optional(),
  archived: z.enum(['exclude', 'include', 'only']).default('exclude'),
  parent: z.string().optional(),
  topLevelOnly: z.boolean().default(false),
  sort: z.enum(['date-desc', 'date-asc', 'order', 'title']).default('date-desc'),
  limit: z.number().int().positive().optional(),
});

/* ------------------------------------------------------------------ */
/* Blocks (discriminated union on `type`)                              */
/* ------------------------------------------------------------------ */

const leafBlocks = (image: ImageFn) => {
  const img = imageRef(image);
  const galleryImg = requireAltText(
    z.strictObject({
      ...imageFields(image),
      caption: z.string().optional(),
    }),
  );

  const hero = z.strictObject({
    type: z.literal('hero'),
    variant: z.enum(['blurred', 'plain']).default('blurred'),
    heading: z.string(),
    subheading: z.string().optional(),
    image: img.optional(),
    /** A product logo shown small above the heading (ticket 1412), such as xStatic's icon. */
    logo: img.optional(),
    align: align.default('center'),
    /** Up to two links under the heading (ticket 210); the first is the solid button. */
    ctas: z.array(cta).max(2).optional(),
  });

  const intro = z.strictObject({
    type: z.literal('intro'),
    heading: z.string().optional(),
    lead: z.string().optional(),
    cta: cta.optional(),
    /** A second, quieter button beside `cta` (ticket 509). */
    secondaryCta: cta.optional(),
    /** More quiet buttons after `secondaryCta` (ticket 1412), such as a third place to get a package. */
    moreCtas: z.array(cta).max(2).optional(),
    align: align.default('center'),
    /** A section number, drawn in a disc above the heading (like an indexList icon) instead of a "1." prefix. */
    number: z.number().int().min(1).max(99).optional(),
    surface: surface.default('muted'),
  });

  const prose = z.strictObject({
    type: z.literal('prose'),
    markdown: z.string(),
    /** The first paragraph is a lead: larger and darker, to open a page or a band (509-symmetry). */
    lead: z.boolean().default(false),
    align: align.default('left'),
    surface: surface.default('default'),
  });

  const callout = z.strictObject({
    type: z.literal('callout'),
    tone: z.enum(['note', 'tip', 'warning', 'legacy']).default('note'),
    title: z.string().optional(),
    body: z.string(),
  });

  const imageBlock = z.strictObject({
    type: z.literal('image'),
    image: img,
    caption: z.string().optional(),
    width: z.enum(['content', 'wide']).default('content'),
    /** soft: rounded corners and the soft card shadow (the site photo look); none: a bare image. */
    frame: z.enum(['soft', 'none']).default('soft'),
    /** blurred: the photo sits over a blurred, darkened copy of itself (as the home hero). */
    backdrop: z.enum(['none', 'blurred']).default('none'),
    surface: surface.default('default'),
  });

  const gallery = z.strictObject({
    type: z.literal('gallery'),
    heading: z.string().optional(),
    columns: z.number().int().min(1).max(4).default(3),
    surface: surface.default('default'),
    images: z.array(galleryImg).min(1),
  });

  const cardItem = z.strictObject({
    title: z.string(),
    text: z.string().optional(),
    image: img.optional(),
    href: z.string().optional(),
    /** Button label; shown when the card has an href. */
    cta: z.string().optional(),
    /** A rosette in the card's corner for an award the item won (ticket 509). */
    award: z
      .strictObject({
        label: z.string().min(1),
        title: z.string().min(1),
        detail: z.string().optional(),
      })
      .optional(),
  });

  const cards = z.strictObject({
    type: z.literal('cards'),
    heading: z.string().optional(),
    variant: z.enum(['full', 'image', 'text', 'row']).default('full'),
    columns: z.number().int().min(1).max(4).default(3),
    surface: surface.default('default'),
    items: z.array(cardItem).optional(),
    query: query.optional(),
  });

  const listing = z.strictObject({
    type: z.literal('listing'),
    heading: z.string().optional(),
    variant: z.enum(['grid', 'list', 'notes']).default('grid'),
    surface: surface.default('default'),
    /** Show this many items, then a "Load more" button that adds the same number again. Without JS, all show. */
    pageSize: z.number().int().min(1).optional(),
    /** Show a zero-JS All / Articles / Notes filter above an articles listing (ticket 315). */
    filterKind: z.boolean().default(false),
    query,
  });

  const logoWall = z.strictObject({
    type: z.literal('logoWall'),
    heading: z.string().optional(),
    /** logos: open logo grid in grey until hovered.
        badges: certificates and awards, in full colour with no tile, at a fixed size (ticket 509).
        icons: line icons in soft discs with the organisation name underneath, in place of third-party logos.
        strip: compact single row of single-colour transparent logos that wraps on narrow screens (ticket 311). */
    variant: z.enum(['logos', 'badges', 'icons', 'strip']).default('logos'),
    /** A quiet line under the logos, e.g. telling people the logos open (509-symmetry). */
    hint: z.string().optional(),
    /** A quiet footnote under the block, e.g. a non-endorsement notice. */
    note: z.string().optional(),
    surface: surface.default('default'),
    /** `details` (Markdown, ticket 509): clicking the logo opens a small popover with this text, and
        `href` becomes a "Visit" link in it (opening a new tab). Without details, `href` links the logo. */
    logos: z
      .array(
        z
          .strictObject({
            name: z.string().min(1),
            /** Optional secondary label shown quietly under the name in the `icons` variant (e.g. "now RNID"). */
            sub: z.string().min(1).optional(),
            /** A short visible label under a badge (e.g. "Professional"), for when the badge is too small to read. */
            label: z.string().min(1).optional(),
            logo: image().optional(),
            /** A line icon from src/lib/icons.ts, shown in place of a third-party logo. */
            icon: z.enum(iconNames).optional(),
            href: z.url().optional(),
            details: z.string().min(1).optional(),
          })
          .refine((item) => Boolean(item.logo || item.icon), {
            message: 'Each logoWall item needs a logo or an icon',
            path: ['logo'],
          }),
      )
      .min(1),
  });

  const quote = z.strictObject({
    type: z.literal('quote'),
    /** display: large and centred, for a line that opens a band (ticket 509). */
    variant: z.enum(['default', 'display']).default('default'),
    text: z.string(),
    attribution: z.string().optional(),
    source: z.url().optional(),
  });

  /**
   * What running a command does to the reader's machine, shown on the code block so it is clear
   * which commands are safe to try: it only looks, it changes something (undone by a restart or a
   * matching command), or the change stays until the reader undoes it.
   */
  const codeEffect = z.enum(['read-only', 'changes', 'permanent']).optional();

  const code = z.strictObject({
    type: z.literal('code'),
    lang: z.string().default('text'),
    code: z.string(),
    filename: z.string().optional(),
    /** Ticket 1505: the snippet is part of a bigger file. Says so under the code. */
    excerpt: z.boolean().optional(),
    /** Ticket 1505: the whole file (for example on GitHub), linked under the code. */
    source: z.url().optional(),
    effect: codeEffect,
  });

  /** A series link (ticket 1503): `label` replaces "Previous" or "Next" (e.g. "Day 2"), and `image` fills the tile. */
  const seriesLink = z.strictObject({
    title: z.string(),
    href: z.string(),
    label: z.string().optional(),
    image: img.optional(),
  });
  const nextPrev = z.strictObject({
    type: z.literal('nextPrev'),
    prev: seriesLink.optional(),
    next: seriesLink.optional(),
    /** The series itself (ticket 1503), shown between the two tiles, as the old site's PhotoShare21 card was. */
    hub: z
      .strictObject({ title: z.string(), text: z.string().optional(), href: z.string(), cta: z.string() })
      .optional(),
  });

  const timeline = z.strictObject({
    type: z.literal('timeline'),
    heading: z.string().optional(),
    surface: surface.default('default'),
    items: z
      .array(
        z.strictObject({
          when: z.coerce.string(),
          title: z.string(),
          org: z.string().optional(),
          kind: z.enum(['role', 'cert', 'milestone', 'education']).default('role'),
          body: z.string().optional(),
        }),
      )
      .min(1),
  });

  const embed = z.strictObject({
    type: z.literal('embed'),
    provider: z.literal('youtube'),
    id: z.string().regex(/^[\w-]{6,20}$/),
    title: z.string().min(1),
    aspect: z.enum(['16:9', '9:16']).default('16:9'),
    poster: img.optional(),
  });

  const sliderItem = z.discriminatedUnion('kind', [
    z.strictObject({
      kind: z.literal('card'),
      eyebrow: z.string().optional(),
      title: z.string().min(1),
      text: z.string().optional(),
      image: img.optional(),
      href: z.string().optional(),
      cta: z.string().optional(),
      label: z.string().optional(),
    }),
    z.strictObject({
      kind: z.literal('image'),
      image: img,
      caption: z.string().optional(),
      label: z.string().optional(),
    }),
    z.strictObject({
      kind: z.literal('embed'),
      provider: z.literal('youtube'),
      id: z.string().regex(/^[\w-]{6,20}$/),
      title: z.string().min(1),
      aspect: z.enum(['16:9', '9:16']).default('16:9'),
      poster: img.optional(),
      label: z.string().optional(),
    }),
    z.strictObject({
      kind: z.literal('quote'),
      variant: z.enum(['default', 'display']).default('default'),
      text: z.string().min(1),
      attribution: z.string().optional(),
      source: z.url().optional(),
      label: z.string().optional(),
    }),
    z.strictObject({
      kind: z.literal('prose'),
      markdown: z.string().min(1),
      label: z.string().optional(),
    }),
    z.strictObject({
      kind: z.literal('callout'),
      tone: z.enum(['note', 'tip', 'warning', 'legacy']).default('note'),
      title: z.string().optional(),
      body: z.string().min(1),
      label: z.string().optional(),
    }),
  ]);

  /** Horizontal carousel showing 1 to 3 active items across the container with neighbouring items faded at the edges. */
  const slider = z.strictObject({
    type: z.literal('slider'),
    heading: z.string().optional(),
    visible: z.number().int().min(1).max(3).default(2),
    surface: surface.default('default'),
    items: z.array(sliderItem).min(2),
  });

  /**
   * One picture of several versions of a page, with a single button that opens the real files side by
   * side in a viewer: a tab per version, each shown in a same-site iframe the reader can use (day 4 article).
   * The files live in public/demos/; netlify.toml lets only this site frame /demos/*.
   */
  const liveCompare = z.strictObject({
    type: z.literal('liveCompare'),
    image: img,
    caption: z.string().optional(),
    button: z.string().default('Compare the real pages'),
    items: z
      .array(
        z.strictObject({
          label: z.string().min(1),
          src: z.string().regex(/^\/demos\/[\w/-]+\.(html|txt)$/),
        }),
      )
      .min(2),
  });

  /** Build-time Mermaid diagram rendered to accessible, theme-aware inline SVG via beautiful-mermaid. */
  const diagram = z.strictObject({
    type: z.literal('diagram'),
    code: z.string().min(1),
    alt: z.string().min(1),
    caption: z.string().optional(),
    width: z.enum(['content', 'wide']).default('content'),
    surface: surface.default('default'),
  });

  /** Numbered steps (ticket 1005). Each step is Markdown, optionally followed by a command or snippet with a Copy button. */
  const steps = z.strictObject({
    type: z.literal('steps'),
    heading: z.string().optional(),
    items: z
      .array(
        z.strictObject({
          text: z.string().min(1),
          code: z
            .strictObject({
              lang: z.string().default('text'),
              code: z.string().min(1),
              filename: z.string().optional(),
              effect: codeEffect,
            })
            .optional(),
        }),
      )
      .min(1),
  });

  /** Oversized editorial metrics and stepped scale progressions. */
  const figures = z.strictObject({
    type: z.literal('figures'),
    heading: z.string().optional(),
    variant: z.enum(['columns', 'ladder', 'cards']).default('columns'),
    /** ladder only. up: each figure is heavier, with a longer bar, than the one before it. down: the reverse, so the first figure is the heaviest. */
    direction: z.enum(['up', 'down']).default('up'),
    /** narrow: the text column's width, to line up with the intros and prose around it in a section. */
    width: z.enum(['normal', 'narrow']).default('normal'),
    align: align.default('center'),
    surface: surface.default('default'),
    items: z
      .array(
        z.strictObject({
          title: z.string().min(1),
          value: z.string().min(1),
          /** A monochrome logo shown in place of the visible title (the title stays for screen readers). */
          logo: image().optional(),
          prefix: z.string().optional(),
          suffix: z.string().optional(),
          text: z.string().optional(),
        }),
      )
      .min(1),
  });

  /** Hairline-ruled editorial list: titled two-column rows or a tabular numbered rail. */
  const indexList = z.strictObject({
    type: z.literal('indexList'),
    heading: z.string().optional(),
    /** columns (ticket 509): centred columns, icon on top, like the original site's skill bands. */
    variant: z.enum(['ruled', 'numbered', 'columns']).default('columns'),
    /** narrow: the text column's width, to line up with the intros and prose around it in a section. */
    width: z.enum(['normal', 'narrow']).default('normal'),
    /** small (columns only): smaller icons, titles and text, for use among prose in an article. */
    size: z.enum(['default', 'small']).default('default'),
    surface: surface.default('default'),
    items: z
      .array(
        z.strictObject({
          title: z.string().optional(),
          /** A line icon beside the row, from src/lib/icons.ts (ticket 509). */
          icon: z.enum(iconNames).optional(),
          /** Short lines under the title, such as a job's company and dates: the first reads stronger. */
          meta: z.array(z.string().min(1)).optional(),
          text: z.string().min(1),
        }),
      )
      .min(1),
  });

  /** Magazine-scale display statements, or an acrostic: lines whose bold first letters spell a word.
      `plain` (the default) gives every line the same weight; `manifesto` must be set explicitly to make
      the last line land in bold. `~~words~~` are struck through as the line scrolls into view (ticket 509). */
  const statement = z.strictObject({
    type: z.literal('statement'),
    heading: z.string().optional(),
    variant: z.enum(['plain', 'manifesto', 'acrostic']).default('plain'),
    align: align.default('center'),
    surface: surface.default('default'),
    lines: z.array(z.string().min(1)).min(1),
  });

  /** An advent calendar (ticket 1501): a grid of doors, one per day. Articles whose `advent.calendar` matches
      fill the doors; a door with no article yet stays shut and shows the date it opens. Opening a door shows
      the day's outline in a dialog, and `?day=N` in the page URL opens that door on arrival. */
  const adventCalendar = z.strictObject({
    type: z.literal('adventCalendar'),
    heading: z.string().optional(),
    /** A short line under the heading. */
    subheading: z.string().optional(),
    /** An SVG drawn in place of the heading, as a path under src/assets/media/ without `.svg`, e.g.
        `aidvent-2026/aidvent-title`. The heading text stays for screen readers, so it should say what the SVG says. */
    wordmark: z.string().optional(),
    /** The page's hero: the heading is the page's h1, and the scene fills the screen. Use it as the first block. */
    hero: z.boolean().default(false),
    /** The calendar's id, e.g. `aidvent-2026`. Articles join it with `advent: { calendar, day }`. */
    calendar: z.string().regex(/^[a-z0-9-]+$/),
    /** The date door 1 opens (YYYY-MM-DD); door N opens N - 1 days later. */
    start: z.coerce.date(),
    doors: z.number().int().min(1).max(31).default(24),
    /** The last day (YYYY-MM-DD, London time) the calendar is promoted: until then every article ends with
        its hub band, and `adventHub` blocks for it show. After it they disappear without a rebuild. */
    promoteUntil: z.coerce.date().optional(),
  });

  /** The advent calendar's hub band: a strip of its night scene with the wordmark, its line and a button to
      open it. Shows only until the calendar's `promoteUntil` date, if it has one. */
  const adventHub = z.strictObject({
    type: z.literal('adventHub'),
    /** The `calendar` id of the `adventCalendar` block to link to, e.g. `aidvent-2026`. */
    calendar: z.string().regex(/^[a-z0-9-]+$/),
  });

  /** Places the file Markdown body (rendered by Astro, with Prism) at this position. */
  const body = z.strictObject({
    type: z.literal('body'),
    surface: surface.default('default'),
  });

  return [
    hero,
    intro,
    prose,
    body,
    callout,
    imageBlock,
    gallery,
    cards,
    listing,
    logoWall,
    quote,
    code,
    nextPrev,
    timeline,
    embed,
    slider,
    liveCompare,
    diagram,
    steps,
    figures,
    indexList,
    statement,
    adventCalendar,
    adventHub,
  ] as const;
};

export const blockSchema = (image: ImageFn) => {
  const leaves = leafBlocks(image);
  const leaf = z.discriminatedUnion('type', leaves);
  // `split` holds exactly one level of nested (non-split) blocks.
  const split = z.strictObject({
    type: z.literal('split'),
    ratio: z.enum(['1:1', '1:2', '2:1']).default('1:1'),
    reverseOnMobile: z.boolean().default(false),
    /** Pin the first column beside longer content on desktop while scrolling. */
    /** true or "start" pins the first column; "end" pins the second (ticket 509). */
    sticky: z.union([z.boolean(), z.enum(['start', 'end'])]).default(false),
    /** Keep both columns within the narrow text measure, so short text and small logos sit together. */
    narrow: z.boolean().default(false),
    /** Two things side by side (Sam, 2 December 2026): columns line up at the top, and a lone badge in
        each is small (a little bigger than an icon) and centred, so both sit at the same height. */
    compare: z.boolean().default(false),
    columns: z.tuple([z.array(leaf), z.array(leaf)]),
  });
  // `section` is one full-width band (background and spacing) holding components in order, as the
  // original site did (a heading and its cards share a section). Children render without their own
  // band, so their `surface` is ignored. Heroes are full-bleed, so they never nest.
  const [, ...nestable] = leaves;
  // `disclosure` (ticket 1005) is a closed-by-default row (<details>) that opens to show its blocks.
  // It needs no JS. `status: done` strikes the summary and adds a "Done" badge. It holds the same
  // blocks a section does (not sections, splits or other disclosures), and can sit inside a section.
  const disclosure = z.strictObject({
    type: z.literal('disclosure'),
    summary: z.string().min(1),
    badges: z.array(badge).optional(),
    status: z.enum(['todo', 'done']).default('todo'),
    open: z.boolean().default(false),
    // `wide` (ticket 1007) gives a list of badged rows 960px instead of the 800px text column, so a
    // title and its badges share one line. Text inside keeps its own measure.
    width: z.enum(['narrow', 'wide']).default('narrow'),
    blocks: z.array(z.discriminatedUnion('type', nestable)).min(1),
  });
  const section = z.strictObject({
    type: z.literal('section'),
    surface: surface.default('default'),
    spacing: z.enum(['none', 'small', 'normal']).default('normal'),
    // A split may sit in a section too (ticket 509): it then shares the section's band.
    blocks: z.array(z.discriminatedUnion('type', [...nestable, disclosure, split])).min(1),
  });
  return z.discriminatedUnion('type', [...leaves, split, disclosure, section]);
};

/* ------------------------------------------------------------------ */
/* Base entry schema                                                   */
/* ------------------------------------------------------------------ */

const base = (image: ImageFn) =>
  z.object({
    title: z.string().min(1),
    description: z.string().min(1).max(200),
    date: z.coerce.date().optional(),
    updated: z.coerce.date().optional(),
    tags: z.array(z.string()).default([]),
    cover: imageRef(image).optional(),
    /** Who wrote the words: `sam` or `sam-ai` (Sam + AI). Not about how the page was built. */
    authorship: z.enum(['sam', 'sam-ai']),
    archived: z.boolean().default(false),
    hidden: z.boolean().default(false),
    noindex: z.boolean().default(false),
    /** Page theme (ticket 207): colours from src/styles/themes/<theme>.css, e.g. `christmas`. */
    theme: z.enum(pageThemes).default('default'),
    blocks: z.array(blockSchema(image)).default([]),
  });

/* ------------------------------------------------------------------ */
/* Collections                                                         */
/* ------------------------------------------------------------------ */

const pages = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/pages', generateId: idsFrom(bracketedFolder) }),
  schema: ({ image }) => base(image),
});

const articles = defineCollection({
  // Future-dated entries are left out of production builds (src/lib/scheduled.ts).
  loader: scheduled(glob({ pattern: '**/*.md', base: './src/content/articles', generateId: idsFrom(anyFolder) })),
  schema: ({ image }) =>
    base(image).extend({
      date: z.coerce.date(),
      kind: z.enum(['article', 'note']).default('article'),
      /** Numbered series this article belongs to, e.g. `5-cool-things`; `order` is its part number. */
      series: z.string().optional(),
      order: z.number().int().positive().optional(),
      /** A door in an advent calendar (ticket 1501): the `adventCalendar` block with this `calendar` id. */
      advent: z.object({ calendar: z.string().regex(/^[a-z0-9-]+$/), day: z.number().int().min(1).max(31) }).optional(),
    }),
});

const software = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/software', generateId: idsFrom(bracketedFolder) }),
  schema: ({ image }) =>
    base(image).extend({
      status: z.enum(['active', 'legacy']).default('active'),
      /** Docs series this page belongs to, e.g. `xstatic-for-umbraco`. */
      series: z.string().optional(),
      order: z.number().optional(),
    }),
});

const albums = defineCollection({
  loader: scheduled(glob({ pattern: '**/*.md', base: './src/content/albums', generateId: idsFrom(anyFolder) })),
  schema: ({ image }) => base(image).extend({ date: z.coerce.date().optional() }),
});

const redirects = defineCollection({
  loader: file('./src/data/redirects.json'),
  schema: z.object({
    to: z.string(),
    status: z.union([z.literal(301), z.literal(302)]).default(301),
    reason: z.string(),
  }),
});

/**
 * The style guide's components examples (ticket 1304). Each entry's `block` is validated by the real block
 * schema at build time, so an example that would not pass on a page fails the build.
 */
const styleGuideExamples = defineCollection({
  loader: file('./src/content/style-guide/components.yaml'),
  schema: ({ image }) => z.object({ title: z.string().min(1), block: blockSchema(image) }),
});

const link = z.object({ label: z.string(), href: z.string() });

const settings = defineCollection({
  loader: file('./src/data/site.yaml'),
  schema: z.object({
    name: z.string(),
    tagline: z.string(),
    nav: z.array(link),
    footerLinks: z.array(link),
    socials: z.array(link.extend({ handle: z.string(), href: z.url() })),
    footerCards: z.array(z.object({ title: z.string(), body: z.string() })),
    analytics: z
      .object({
        goatcounter: z
          .string()
          .regex(/^[a-z0-9-]*$/)
          .default(''),
      })
      .default({ goatcounter: '' }),
    features: z.object({
      /** Ticket 211: the masthead shrinks to a bar and stays on screen as you scroll. */
      stickyHeader: z.boolean().default(true),
      blurToSharpHero: z.boolean().default(false),
    }),
  }),
});

export const collections = { pages, articles, software, albums, redirects, settings, styleGuideExamples };
