# Content model

Field reference for every collection and block. The source of truth is `src/content.config.ts`. If this document and the schema disagree, the schema wins: fix this document. The block table for agents is generated into `.agents/skills/_shared/block-catalogue.md` by `pnpm skills:catalogue`.

## Collections

| Collection | Files | Served at | Notes |
|---|---|---|---|
| `pages` | `src/content/pages/**/*.md` | `/<path>/`, `home` → `/` | Any block composition |
| `articles` | `src/content/articles/**/*.md` | `/articles/<slug>/` | Articles and notes (`kind`) |
| `software` | `src/content/software/**/*.md` | `/software/<path>/` | Products and docs series |
| `albums` | `src/content/albums/**/*.md` | `/photography/photoshare21/<slug>/` | Photo albums, hidden by default |
| `redirects` | `src/data/redirects.json` | none (becomes `_redirects`) | See "Redirects" below |
| `settings` | `src/data/site.yaml`, entry `site` | none | Nav, socials, footer |

Every content collection is a glob over `.md` files, in any depth of folders. The entry `id` comes from the file path, and the URL from the `id` (`src/lib/folders.ts`):

- **`articles` and `albums`:** the file name alone. Folders are only for tidiness, so moving a file never changes its URL.
- **`pages` and `software`:** the whole path, because their URLs are nested. A folder in brackets is left out, for grouping files without changing the URL.

Two files that would share a URL fail the build. A move to another folder doesn't count as a change to the page's "last changed" date (`src/lib/git.ts`).

## URL mapping

| File | URL |
|---|---|
| `src/content/pages/home.md` | `/` |
| `src/content/pages/cv.md` | `/cv/` |
| `src/content/articles/archive/5-cool-things-i-used-to-build-the-imposter.md` | `/articles/5-cool-things-i-used-to-build-the-imposter/` |
| `src/content/pages/party-games/spoof.md` | `/party-games/spoof/` |
| `src/content/pages/(examples)/page-structure-example-cv.md` | `/page-structure-example-cv/` |
| `src/content/software/xstatic-for-umbraco.md` | `/software/xstatic-for-umbraco/` |
| `src/content/software/xstatic-for-umbraco/deploying-to-netlify.md` | `/software/xstatic-for-umbraco/deploying-to-netlify/` |
| `src/content/albums/<slug>.md` | `/photography/photoshare21/<slug>/` |

Rules:

- URLs always end with a trailing slash.
- Renaming or moving a file changes its URL. Add a redirect (`redirect` skill). Never break a URL.
- `software` docs get prev and next links automatically when they share `series` and have an `order`.

## Front matter: all collections

Shared fields come from one base schema. Each collection adds its own.

| Field | Type | Required | Default | Meaning |
|---|---|---|---|---|
| `title` | string, min 1 char | yes | none | Page title, used in `<title>` and headings |
| `description` | string, 1 to 200 chars | yes | none | SEO description and card text |
| `date` | date | articles: yes. Others: optional | none | Publication date. Write as `"2021-04-07"` (quoted). On articles and albums, a future date holds the entry out of production builds until that day (midnight UTC); previews still show it |
| `updated` | date | no | none | Last substantive update, shown in the colophon |
| `tags` | string list | no | `[]` | Used by `cards` and `listing` queries (`tags`). `umbraco` or `xstatic` plus `fyi` puts an article in the Umbraco RSS feed (UMB.FYI, the Umbraco Discord bot, the community blog directory). Only add `fyi`, with Sam's say-so, to pieces the wider Umbraco community would be interested in, not release notes or product announcements. `fyi` is never shown |
| `cover` | image reference (see below) | no | none | Social and card image |
| `authorship` | `sam` or `sam-ai` | yes | none | Who wrote the words. `sam` only if Sam wrote them verbatim; otherwise `sam-ai` |
| `archived` | boolean | no | `false` | `true` shows the archive banner, lists the page under `/archive/`, and hides it from default queries |
| `hidden` | boolean | no | `false` | `true` is never listed anywhere. Still reachable by URL |
| `noindex` | boolean | no | `false` | `true` adds `noindex` to the page |
| `theme` | `default`, `christmas` or `xstatic` | no | `default` | Page theme: colours from `src/styles/themes/<theme>.css`, on top of light and dark mode |
| `blocks` | list of blocks | no | `[]` | The page body, in order. See "Blocks" |

### Collection-specific fields

| Collection | Field | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `articles` | `date` | date | yes | none | Required, overrides the shared optional rule |
| `articles` | `kind` | `article` or `note` | no | `article` | Notes appear in the notes feed (`listing` with `variant: notes` or `query.kind: note`) |
| `articles` | `advent` | `{ calendar, day }` | no | none | Puts the article behind door `day` of the `adventCalendar` block whose `calendar` matches, e.g. `{ calendar: aidvent-2026, day: 1 }`. Two articles on the same day fail the build |
| `software` | `status` | `active` or `legacy` | no | `active` | `legacy` marks a product no longer maintained. `query.status` filters on it |
| `software` | `series` | string | no | none | Groups docs into a series, e.g. `xstatic-for-umbraco`. Used for prev and next |
| `software` | `order` | number | no | none | Position inside `series`. Lower comes first |
| `albums` | `date` | date | no | none | Optional for albums |

### Image reference

Used by `cover`, block images, gallery items, card items, logo wall logos (as a bare image, see below) and the video poster.

| Field | Type | Required | Default | Meaning |
|---|---|---|---|---|
| `src` | path | yes | none | Image path, as `~/assets/media/<folder>/<name>.avif`. Must point at a file in `src/assets/` |
| `alt` | string | yes, unless decorative | none | Describes the image for screen readers. Empty only when `decorative: true` |
| `decorative` | boolean | no | `false` | `true` means the image adds no meaning. Then `alt` may be `""` |

Gotchas:

- `alt` is required unless `decorative: true`. A missing or blank `alt` fails the build.
- `~/` is `src/` (a path alias in `tsconfig.json`), so `~/assets/...` works from any folder. Paths relative to the .md file (`../../assets/...`) also work, but need editing when the file moves.
- Use AVIF masters from `src/assets/media/<folder>/`, added with the `add-images` skill.

### Query (used by `cards` and `listing`)

| Field | Type | Required | Default | Meaning |
|---|---|---|---|---|
| `from` | `articles`, `software` or `albums` | yes | none | Collection to read. Pages cannot be queried |
| `tags` | string list | no | none | Keep items that have any of these tags |
| `kind` | `article` or `note` | no | none | Articles collection only |
| `status` | `active` or `legacy` | no | none | Software collection only |
| `archived` | `exclude`, `include` or `only` | no | `exclude` | Archived items are hidden unless asked for |
| `parent` | string | no | none | Keep ids that start with `<parent>/` (e.g. docs of one product) |
| `topLevelOnly` | boolean | no | `false` | Only ids with no `/` (products, not their docs) |
| `sort` | `date-desc`, `date-asc`, `order` or `title` | no | `date-desc` | `order` uses the software `order` field |
| `limit` | positive integer | no | none | Maximum items |

Hidden items are never listed by a query.

### Redirects

`src/data/redirects.json` is a map from old path to target:

```json
{
  "/articles/old-slug/": {
    "to": "/articles/new-slug/",
    "status": 301,
    "reason": "Renamed (PR #123)"
  }
}
```

| Field | Type | Required | Default | Meaning |
|---|---|---|---|---|
| key | path with trailing slash | yes | none | The old URL |
| `to` | path with trailing slash | yes | none | The final URL. Never another redirect key |
| `status` | `301` or `302` | no | `301` | Use 301 for permanent moves |
| `reason` | string | yes | none | Why, for the next person to read |

The build fails on chains, loops and missing targets. See `integrations/site-files.mjs`.

### Settings

`src/data/site.yaml` has one entry, `site`: `name`, `tagline`, `nav` and `footerLinks` (label and href), `socials` (label, handle and an https href), `footerCards` (title and body), and `features` (`blurToSharpHero`, default `false`; View Transitions shipped in ticket 210 and are always on). Edit it to change the site-wide nav or footer, not content pages.

## Blocks

Each page's `blocks` is a list. Each item has a `type` and the fields for that type. Blocks render in order. Nineteen types exist: sixteen leaf blocks, `split`, `disclosure` and `section`.

Gotchas that apply to every block:

- **Quote numbers and dates that YAML would turn into numbers.** Write `when: "2021"`, not `when: 2021`. Timeline `when` is coerced to a string, but an unquoted `2015 to 2018` is fine while `2021` is read as a number, so always quote it.
- **Image paths are relative to the .md file.** See above.
- **`alt` is required** unless `decorative: true`. Logo wall logos have no `alt` field; the client `name` is used as the alt text.
- **Strings inside blocks are Markdown** (escaped, not rendered as HTML) for `intro.lead`, `prose.markdown`, `callout.body`, card `text`, timeline `body`, step `text`, disclosure `summary` (one line), and block `heading` fields (one line; `~~struck~~` words draw through with a screen-reader cue). Raw HTML is escaped. Fenced code in block Markdown renders as the same figure as the `code` block, with a Copy button. Tables in block Markdown stack into label and value pairs on a phone. No `<script>`, no `style` attributes.
- **The `body` block positions the file's Markdown body.** Put it where the long text should go. If a page has a Markdown body but no `body` block, the body is appended after the blocks. If the body is empty, no body block is needed.
- **Archived pages** show their first `hero` block at the top, above the archive banner.
- **`split` cannot nest `split`.** Its columns hold only leaf blocks.
- **No raw HTML in block Markdown.** It is escaped. Use Markdown links and emphasis.
- **Links are site paths with trailing slashes** (`/cv/`), or full `https://` URLs for external sites.

### `hero`

Big heading at the top of a page.

| Field | Type | Required | Default | Meaning |
|---|---|---|---|---|
| `variant` | `blurred` or `plain` | no | `blurred` | `blurred` shows the whole photo with the heading under it, over a blurred copy of itself. `plain` is text only |
| `heading` | string | yes | none | The heading text |
| `image` | image reference | no | none | Required in practice for the `blurred` variant. On a `plain` hero (and an article's header) it is a decorative full-bleed backdrop behind the text: 2400 × 960, dark where the text sits, `decorative: true` |
| `logo` | image reference | no | none | A product logo or emblem shown small above the heading, with a transparent background. Square in a page hero; an article header shows it about 3.6rem tall, so a 16:9 emblem works there. Header art sources and their renderer: `scripts/thumbnail/designs/<slug>/header-*.svg`, `scripts/thumbnail/header-art.mjs` |
| `logo` | image reference | no | none | A product logo shown small above the heading. Use a square image with a transparent background |
| `align` | `center` or `left` | no | `center` | Text alignment |

```yaml
- type: hero
  variant: plain
  heading: "Sam Mullins"
  subheading: "Developer"
```

### `intro`

A short introduction block: an optional heading and lead paragraph. There is no kicker or eyebrow label above the heading, by design (ticket 204).

| Field | Type | Required | Default | Meaning |
|---|---|---|---|---|
| `heading` | string | no | none | Section heading |
| `lead` | Markdown string | no | none | Larger lead paragraph |
| `cta` | `{ label, href }` | no | none | A solid button under the lead |
| `secondaryCta` | `{ label, href }` | no | none | A quieter button beside `cta` |
| `moreCtas` | list of `{ label, href }`, at most 2 | no | none | More quiet buttons after `secondaryCta` |
| `number` | whole number, 1 to 99 | no | none | A section number in a disc above the heading, instead of an "N." prefix |
| `align` | `center` or `left` | no | `center` | Text alignment |
| `surface` | `default`, `muted` or `inverse` | no | `muted` | Background colour |

A `cta` (or any link) to `#agent-view` opens the page's Agent view, its Markdown twin, in a dialog.

```yaml
- type: intro
  heading: "Other articles in the series"
  surface: muted
  align: center
```

### `prose`

Formatted Markdown at a readable width.

| Field | Type | Required | Default | Meaning |
|---|---|---|---|---|
| `markdown` | Markdown string | yes | none | The content. Headings get anchor links |
| `align` | `center` or `left` | no | `left` | Text alignment |

```yaml
- type: prose
  markdown: |
    ## Why I built it

    A short paragraph with a [link](https://example.com/).
```

### `body`

Places the file's Markdown body (below the front matter) at this position. Long-form text, with code highlighting.

| Field | Type | Required | Default | Meaning |
|---|---|---|---|---|
| `surface` | `default`, `muted` or `inverse` | no | `default` | Background colour of the section |

```yaml
- type: body
  surface: default
```

### `callout`

A note, tip, warning or legacy notice. The label and icon say the tone, not only the colour.

| Field | Type | Required | Default | Meaning |
|---|---|---|---|---|
| `tone` | `note`, `tip`, `warning` or `legacy` | no | `note` | Which kind of notice |
| `title` | string | no | none | Bold label |
| `body` | Markdown string | yes | none | The text |

```yaml
- type: callout
  tone: legacy
  title: "From the archive"
  body: "This page is from an earlier chapter of my work and may be out of date."
```

### `image`

One image, with an optional caption.

| Field | Type | Required | Default | Meaning |
|---|---|---|---|---|
| `image` | image reference | yes | none | The picture. Alt text rules apply |
| `caption` | Markdown string | no | none | Shown under the image |
| `width` | `content` or `wide` | no | `content` | `content` is the text column, `wide` the whole container |
| `frame` | `soft` or `none` | no | `soft` | `soft` rounds the corners and adds the card shadow; `none` is a bare image |
| `backdrop` | `none` or `blurred` | no | `none` | `blurred` puts the photo over a blurred, darkened copy of itself |

```yaml
- type: image
  image:
    src: ~/assets/media/abc123/photo.avif
    alt: "A portrait on a beach at dusk"
  caption: "Taken on the Dorset coast."
  width: content
```

### `gallery`

Rows of images that open in a dialog lightbox. The photos in a row share one height and keep their own shape, and they read left to right.

| Field | Type | Required | Default | Meaning |
|---|---|---|---|---|
| `heading` | string | no | none | Section heading |
| `columns` | integer 1 to 4 | no | `3` | Photos per row (a last photo on its own joins the row above) |
| `images` | list, at least 1 | yes | none | Each item is an image reference plus `caption` (optional) |

```yaml
- type: gallery
  heading: "Gallery"
  images:
    - src: ~/assets/media/abc123/one.avif
      alt: "The first photo"
      caption: "First."
    - src: ~/assets/media/abc123/two.avif
      alt: "The second photo"
```

### `liveCompare`

One picture of several versions of a page, and one button that opens the real files in a full-screen viewer with a tab per version. Each version shows in a same-site iframe the reader can scroll and click, with an "Open in a new tab" link. Without JS the button becomes plain links to the files.

| Field | Type | Required | Default | Meaning |
|---|---|---|---|---|
| `image` | image reference | yes | none | The picture of all the versions together |
| `caption` | string | no | none | Caption under the picture |
| `button` | string | no | `Compare the real pages` | The button's label, and the viewer's name |
| `items` | list, at least 2 | yes | none | Each has `label` (the tab) and `src`: a `.html` or `.txt` file under `/demos/`, kept in `public/demos/`. Only `/demos/*` may be framed (`netlify.toml`) |

```yaml
- type: liveCompare
  image:
    src: ~/assets/media/abc123/versions.avif
    alt: "The same page in two styles, side by side"
  button: "Compare the two pages"
  items:
    - label: "Before"
      src: /demos/abc123/before.html
    - label: "After"
      src: /demos/abc123/after.html
```

### `diagram`

A Mermaid diagram compiled at build time via `beautiful-mermaid` into accessible, theme-aware inline SVG with zero client-side JavaScript. Styles follow the active site theme (`var(--color-*)`), marker IDs are scoped per diagram, and the Agent view renders the raw Mermaid fence alongside `alt`.

| Field | Type | Required | Default | Meaning |
|---|---|---|---|---|
| `code` | string | yes | none | Mermaid source (`flowchart`, `sequenceDiagram`, `stateDiagram`, `classDiagram`, `erDiagram`) |
| `alt` | string | yes | none | Accessible description announced via `<title>` / `aria-labelledby` |
| `caption` | string | no | none | Caption under the diagram |
| `width` | `content` or `wide` | no | `content` | Measure width (`content` stays inside `--container-narrow`) |
| `surface` | `default`, `muted` or `inverse` | no | `default` | Background colour when standalone |

```yaml
- type: diagram
  width: wide
  alt: "Pull requests run fast unit and client checks; release tags run Playwright before publishing."
  caption: "Four-layer test pipeline."
  code: |-
    flowchart LR
      PR[Pull request] --> E2E[Playwright E2E] --> Publish[NuGet]
```

### `cards`

Links to other pages or to external sites, from a manual list or a query.

| Field | Type | Required | Default | Meaning |
|---|---|---|---|---|
| `heading` | string | no | none | Section heading |
| `variant` | `full`, `image` or `text` | no | `full` | `full` shows image, title and text. `image` shows image and title. `text` shows text only |
| `columns` | integer 1 to 4 | no | `3` | Columns on wide screens (fewer on narrow screens) |
| `surface` | `default`, `muted` or `inverse` | no | `default` | Background colour |
| `items` | list of card items | no | none | Manual cards (see below) |
| `query` | query | no | none | Cards generated from a collection |

Card item:

| Field | Type | Required | Default | Meaning |
|---|---|---|---|---|
| `title` | string | yes | none | Card title |
| `text` | Markdown string | no | none | Card text |
| `image` | image reference | no | none | Card image. Use `decorative: true` if it repeats the title |
| `href` | path or URL | no | none | Makes the card a link. No `href` shows the title only |

Use either `items` or `query`. Both are optional in the schema, so the build will not stop you from giving both; the output will be unclear.

```yaml
- type: cards
  heading: "Related"
  variant: text
  columns: 2
  items:
    - title: "The Imposter"
      text: "A free party game built with Angular and SignalR."
      href: /software/the-imposter/
```

```yaml
- type: cards
  heading: "From a query"
  query:
    from: articles
    limit: 3
```

### `listing`

A full list or grid of items from a query. Use it for feeds and archives.

| Field | Type | Required | Default | Meaning |
|---|---|---|---|---|
| `heading` | string | no | none | Section heading |
| `variant` | `grid`, `list` or `notes` | no | `grid` | Layout. `notes` is a compact feed for notes |
| `pageSize` | positive integer | no | none | Show this many items, then a "Load more" button that adds the same number again. Every item is in the HTML, and without JS they all show. Use a multiple of 6 with `grid`, so rows stay full at two and three columns. `query.limit` still caps the total |
| `filterKind` | boolean | no | `false` | Show a zero-JS All / Articles / Notes filter above an articles listing (ticket 315) |
| `query` | query | yes | none | Which items to list |

```yaml
- type: listing
  heading: "Notes"
  variant: notes
  query:
    from: articles
    kind: note
```

### `logoWall`

Client or partner logos in a row, grey until hover, full-colour badges, or line icons with names underneath.

| Field | Type | Required | Default | Meaning |
|---|---|---|---|---|
| `heading` | string | no | none | Section heading |
| `variant` | `logos \| badges \| icons \| strip` | no | `logos` | Layout and visual style (`strip` is a compact single row of transparent logos that wraps on narrow screens) |
| `hint` | string | no | none | Quiet line under the wall, e.g. telling readers the tiles open |
| `note` | string | no | none | Quiet footnote under the block, e.g. a non-endorsement notice |
| `logos` | list, at least 1 | yes | none | Each item below |

Logo item (needs either `logo` or `icon`):

| Field | Type | Required | Default | Meaning |
|---|---|---|---|---|
| `name` | string, min 1 char | yes | none | Client or organisation name. Used as the alt text for `logo` and the label for `icon` |
| `sub` | string, min 1 char | no | none | Optional secondary label shown quietly under `name` in `variant: icons` |
| `logo` | image path | no | none | An image path. Not an image reference: there is no `alt` or `decorative` field |
| `icon` | icon name | no | none | A line icon from `src/lib/icons.ts`, shown in place of a third-party logo |
| `href` | URL | no | none | Link to the client's site (must be a full `https://` URL) |
| `details` | Markdown | no | none | Opens a popover on click with this text; `href` becomes a "Visit" link inside it |
| `label` | string, min 1 char | no | none | A short visible label under a badge (e.g. "Professional"), for when the badge is too small to read. Hidden from screen readers, because `name` is already the alt text |

```yaml
- type: logoWall
  heading: "People I have worked with"
  logos:
    - name: "Client One"
      logo: ~/assets/media/abc123/client-one.avif
      href: https://example.com/
```

### `quote`

A pull quote, with an optional attribution and source.

| Field | Type | Required | Default | Meaning |
|---|---|---|---|---|
| `text` | string | yes | none | The quote |
| `attribution` | string | no | none | Who said it |
| `source` | URL | no | none | Where it came from (must be a full URL) |

```yaml
- type: quote
  text: "Good design is as little design as possible."
  attribution: "Dieter Rams"
  source: https://www.vitsoe.com/
```

### `code`

A code sample with a language label and a Copy button (shown once JS has loaded). Long lines scroll inside the block. Fenced code in block Markdown and in `steps` renders the same way.

| Field | Type | Required | Default | Meaning |
|---|---|---|---|---|
| `lang` | string | no | `text` | Language for highlighting, e.g. `js`, `powershell`, `bash` |
| `code` | string | yes | none | The code, as a literal block |
| `filename` | string | no | none | Shown above the code |
| `excerpt` | boolean | no | none | The code is only part of a bigger file. It ends with an ellipsis line (left out of Copy), and "An excerpt" shows under it (ticket 1505) |
| `source` | URL | no | none | The whole file, for example on GitHub (`…/blob/main/path?plain=1` shows the raw source). Linked under the code: "Read the full voice.md on GitHub" |
| `effect` | `read-only`, `changes`, `permanent` | no | none | For a command the reader might run: what it does to their machine. Shows "Read only" (green, an eye), "Makes changes" (amber, a pencil: undone by a restart or another command) or "Permanent change" (red, a warning sign: stays until they undo it) in the bar. Mark every command in a how-to |

```yaml
- type: code
  lang: bash
  filename: "install.sh"
  code: |
    pnpm install --frozen-lockfile
```

### `steps`

A numbered list of steps. Each step is Markdown, optionally followed by a command or snippet, which renders as a `code` block with a Copy button. Use it for how-tos and setup instructions.

| Field | Type | Required | Default | Meaning |
|---|---|---|---|---|
| `heading` | string | no | none | Heading above the list |
| `items` | list | yes | none | The steps, at least one |
| `items[].text` | string (Markdown) | yes | none | What to do |
| `items[].code` | `{ lang, code, filename, effect }` | no | none | A command or snippet for this step. `lang` defaults to `text`; `effect` works as on `code` |

```yaml
- type: steps
  heading: "Install it"
  items:
    - text: "Install the dependencies."
      code:
        lang: bash
        code: "pnpm install --frozen-lockfile"
        effect: changes
    - text: "Start the dev server and open **localhost:4321**."
```

### `nextPrev`

Previous and next links, for docs and series.

| Field | Type | Required | Default | Meaning |
|---|---|---|---|---|
| `prev` | `{ title, href }` | no | none | Previous page |
| `next` | `{ title, href }` | no | none | Next page |

`software` docs in a series get this automatically from `series` and `order`. Add the block by hand only for other pages.

```yaml
- type: nextPrev
  next:
    title: "Autogenerate tests with XPEDITE"
    href: /software/xpedite-for-umbraco/autogenerate-tests/
```

### `timeline`

A dated list: roles, certifications, milestones, education.

| Field | Type | Required | Default | Meaning |
|---|---|---|---|---|
| `heading` | string | no | none | Section heading |
| `items` | list, at least 1 | yes | none | Each item below |

Timeline item:

| Field | Type | Required | Default | Meaning |
|---|---|---|---|---|
| `when` | string | yes | none | Quote it: `"2021"`, `"March 2022"`, `"2019 to present"` |
| `title` | string | yes | none | Role, qualification or milestone |
| `org` | string | no | none | Organisation |
| `kind` | `role`, `cert`, `milestone` or `education` | no | `role` | Affects the label |
| `body` | Markdown string | no | none | Detail |

```yaml
- type: timeline
  heading: "Timeline"
  items:
    - when: "2021"
      title: "Accessibility certification"
      org: "Example Institute"
      kind: cert
      body: "Passed the practitioner exam."
```

### `embed`

A YouTube video behind a click-to-load facade. Nothing loads from YouTube until the reader clicks. Without JS, the block is a plain link to YouTube. With JS, landscape (`16:9`) embeds swap inline, while portrait (`9:16`) embeds render as a compact horizontal video-player facade that opens the player inside a native `<dialog closedby="any">` modal (with a Safari light-dismiss fallback, scroll containment, and iframe teardown on close).

| Field | Type | Required | Default | Meaning |
|---|---|---|---|---|
| `provider` | `youtube` | yes | none | Only YouTube is supported |
| `id` | string, 6 to 20 characters of letters, digits, `_` or `-` | yes | none | The video id from the URL |
| `title` | string, min 1 char | yes | none | Accessible title of the video |
| `aspect` | `16:9` or `9:16` | no | `16:9` | `16:9` swaps inline; `9:16` renders a compact horizontal facade opening a portrait modal |
| `poster` | image reference | no | none | Replaces the default thumbnail |

```yaml
- type: embed
  provider: youtube
  id: dQw4w9WgXcQ
  title: "Example video"
  aspect: "16:9"
```

### `split`

Two columns of blocks side by side. Stacks on narrow screens.

| Field | Type | Required | Default | Meaning |
|---|---|---|---|---|
| `ratio` | `1:1`, `1:2` or `2:1` | no | `1:1` | Column widths |
| `reverseOnMobile` | boolean | no | `false` | Show the second column first on narrow screens |
| `narrow` | boolean | no | `false` | Keep both columns within the narrow text measure |
| `compare` | boolean | no | `false` | Two things side by side: columns line up at the top, a lone badge in each is small (4rem) and centred, and the text reads as a centred headline. Odd paragraphs are values (a size up from a lead), even ones are small muted captions, and a list becomes centred plain lines |
| `columns` | two lists of blocks | yes | none | `[left, right]`. Each block is any leaf block |

Gotchas: a `split` cannot contain another `split`. Columns hold only leaf blocks. Full-width images are not full width inside a column.

```yaml
- type: split
  ratio: "1:2"
  columns:
    - - type: intro
        heading: "Left"
        lead: "A short lead in the narrow column."
    - - type: prose
        markdown: "The wider column holds the detail."
```

### `adventCalendar`

A night scene (black sky, a pine forest of overlapping triangles, falling snow) with a straight grid of numbered doors on top, one per day of a campaign (ticket 1501): four across on a phone, six on a tablet, eight on a desktop. The doors are mixed up like a real calendar, in a fixed order worked out from `calendar`, so a door never moves between visits. With `hero: true` it is the page's hero: the heading is the h1 and the board is sized so the heading, the line under it and every door fit on one screen. An article joins it with `advent: { calendar, day }`; its door can be opened once the article is on the site, and the rest stay shut, so releasing a day is merging that day's article. Opening a door swings it back to show the article's `cover` (or, without one, a flat Christmas shape: a star, bauble, bell, holly, snowflake, stocking or present, fixed per door and never the same as the doors beside it; the dialog then shows a small night forest with the day), closes any other open door, and shows a dialog with the cover, date, reading time, title, description, `##` headings, and a button that reads it in a new tab. On a phone the cover runs across the top of the dialog; on a desktop the dialog turns landscape, with the cover at 16:9 (never cropped) and the date under it on the left and the words on the right. The dialog has a thick frame in `--color-advent-frame` (white on light, black on dark). `?day=N` on the page URL opens door N on arrival (share `/aidvent/?day=3`). A shut door rattles and opens a dialog telling the visitor off for being early (or, if its date has passed, that the day is running late), with a button to open the latest day instead. Without JS each open door links straight to its article. Colours come from the `--color-advent-*` tokens, so a page theme can restyle the scene. Give each day's article a `cover`: it is the picture behind the door and at the top of the dialog.

| Field | Type | Required | Default | Meaning |
|---|---|---|---|---|
| `heading` | string | no | none | Centred heading above the doors |
| `subheading` | string | no | none | A short line under the heading |
| `wordmark` | path | no | none | An SVG under `src/assets/media/`, without `.svg` (e.g. `aidvent-2026/aidvent-title`), drawn in place of the heading text. The heading stays for screen readers, so it should say what the SVG says. Give its shapes the classes `wordmark-ink` and `wordmark-gold` (and `wordmark-ink-stop` / `wordmark-gold-stop` on gradient stops) so the theme colours them |
| `hero` | boolean | no | `false` | The page's hero: the heading is the h1 and the board fits the screen. Use it as the first block |
| `calendar` | id (`a-z`, `0-9`, `-`) | yes | none | Matches `advent.calendar` on articles |
| `start` | date | yes | none | The date door 1 opens; door N opens N - 1 days later (London time) |
| `doors` | integer, 1 to 31 | no | `24` | How many doors |
| `promoteUntil` | date | no | none | The last day (London time) the calendar is promoted: until then every article that isn't one of its days ends with its hub band (see `adventHub`), and `adventHub` blocks for it show. Afterwards the band hides itself in the browser, and the next build leaves it out |

Gotchas: the article's own `date` is what listings show; keep it the same as its door's date. A shut door has no link, title or outline, so nothing about an unreleased day is in the page. To list the days in an accessible way as well, follow it with a `listing` whose query has the calendar's tag.

```yaml
- type: adventCalendar
  heading: AIdvent calendar
  hero: true
  calendar: aidvent-2026
  start: 2026-12-01
```

### `adventHub`

A band of an advent calendar's night scene (black sky, a short pine forest, falling snow) with its `wordmark`, its `subheading` (or the page's description) and an "Open the calendar" button linking to the page that holds it. Each of the calendar's days ends with it automatically, after the days either side. While the calendar has a `promoteUntil` day still to come, every other article ends with it too, and so does any `adventHub` block. Once that day has passed the band hides itself in the browser, and the next build leaves it out. Use it to point at the calendar from the home page or a listing page during the campaign. The build fails if no page has a calendar with that id.

| Field | Type | Required | Default | Meaning |
|---|---|---|---|---|
| `calendar` | id (`a-z`, `0-9`, `-`) | yes | none | The `calendar` of the `adventCalendar` block to link to |

```yaml
- type: adventHub
  calendar: aidvent-2026
```

### `disclosure`

A row that is closed by default and opens to show its blocks: a native `<details>`, so it works with the keyboard and without JS. Use it for long how-tos, FAQs and checklists, where the reader takes one item at a time.

| Field | Type | Required | Default | Meaning |
|---|---|---|---|---|
| `summary` | string (one line of Markdown) | yes | none | The row's title |
| `badges` | list of `{ label, tone }` | no | none | Short labels after the title. `tone` is `neutral` (default), `note`, `tip` or `warning`; it tints the whole badge (ticket 1007), but the label must still say what it means. On a wide screen the badges sit on the title's line, right-aligned; on a phone they wrap under it |
| `status` | `todo` or `done` | no | `todo` | `done` strikes the title and adds a "Done" badge |
| `open` | boolean | no | `false` | Start open |
| `width` | `narrow` or `wide` | no | `narrow` | `wide` makes the row 960px instead of 800px, so a title and up to three badges share one line (ticket 1007). Text inside keeps its reading measure. Use it for every row in a list, not just one |
| `blocks` | list of blocks | yes | none | Any leaf block except `hero` |

Gotchas: no `hero`, `split`, `section` or `disclosure` inside a disclosure. A disclosure can sit inside a `section`, which is the usual place for a list of them.

```yaml
- type: disclosure
  summary: "Create the Netlify site"
  badges:
    - label: "Ticket 701"
    - label: "Unblocks launch"
      tone: tip
  blocks:
    - type: prose
      markdown: "A new site linked to the repo."
```

### section

One full-width band (background and spacing) holding blocks in order: a heading and the cards under it, say. This is how the original site was built, and it keeps a heading close to its content. The child blocks render inside the band, so their own `surface` is ignored.

| Field | Type | Required | Default | Meaning |
|---|---|---|---|---|
| `surface` | `default`, `muted` or `inverse` | no | `default` | Background of the band |
| `spacing` | `none`, `small` or `normal` | no | `normal` | Padding above and below (0, 25px or 70px on desktop) |
| `blocks` | list of blocks | yes | none | Any leaf block except `hero`, or a `disclosure` |

Gotchas: no `hero`, `split` or `section` inside a section. An `image` with `backdrop: blurred` is a band of its own, so keep it outside.

```yaml
- type: section
  surface: muted
  blocks:
    - type: intro
      heading: "Soft skills"
    - type: cards
      variant: text
      columns: 3
      items:
        - title: "Public speaking"
          text: "..."
```

## Checking your work

- `pnpm check` validates types and content against the schema.
- `pnpm build` validates everything, writes `_redirects`, and fails on broken images, missing alt, chained or looping redirects, and missing redirect targets.
- The unlisted style guide page `/style-guide/components/` shows every block and variant, with its YAML. Its examples are in `src/content/style-guide/components.yaml`, validated by the block schema at build time. Do not link to it from public pages.
