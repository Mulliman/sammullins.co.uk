<!--
  GENERATED FILE. Do not edit by hand.
  Source: src/content.config.ts. Generator: scripts/skills/block-catalogue.mjs.
  Regenerate with: pnpm skills:catalogue
-->

# Block catalogue

Every page body is a list of blocks in front matter under `blocks:`. Each block has a `type` and the fields below. 27 types. Field reference and gotchas: [`_docs/content-model.md`](../../../_docs/content-model.md).

Field types are as written in the Zod schema. "optional" means the key may be left out. A "default" is what the site uses when the key is left out.

## Shared shapes

### `imageRef`

Image with mandatory alt text.

```text
src: image path, as ~/assets/media/<folder>/<name>.avif (or relative to the .md file), processed by Astro
alt: string. Required and non-empty unless decorative is true
decorative: boolean, default false
```

### `query`

Collection query used by cards and listing.

```text
from: articles | software | albums (pages cannot be queried)
tags: string list (optional), matches any tag
kind: article | note (optional, articles only)
status: active | legacy (optional, software only)
archived: exclude | include | only, default exclude
parent: string (optional), id prefix, e.g. a software product
topLevelOnly: boolean, default false
sort: date-desc | date-asc | order | title, default date-desc
limit: positive integer (optional)
```

## Block types

| type | fields |
|---|---|
| `hero` | `variant`, `heading`, `subheading`, `image`, `logo`, `align`, `ctas` |
| `intro` | `heading`, `lead`, `cta`, `secondaryCta`, `moreCtas`, `align`, `number`, `surface` |
| `prose` | `markdown`, `lead`, `align`, `surface` |
| `body` | `surface` |
| `callout` | `tone`, `title`, `body` |
| `image` | `image`, `caption`, `width`, `frame`, `backdrop`, `surface` |
| `gallery` | `heading`, `columns`, `surface`, `images` |
| `cards` | `heading`, `variant`, `columns`, `surface`, `items`, `query` |
| `listing` | `heading`, `variant`, `surface`, `pageSize`, `filterKind` |
| `logoWall` | `heading`, `variant`, `hint`, `note`, `surface`, `logos` |
| `quote` | `variant`, `text`, `attribution`, `source` |
| `code` | `lang`, `code`, `filename`, `excerpt`, `source`, `effect` |
| `nextPrev` | `prev`, `next`, `hub` |
| `timeline` | `heading`, `surface`, `items` |
| `embed` | `provider`, `id`, `title`, `aspect`, `poster` |
| `slider` | `heading`, `visible`, `surface`, `items` |
| `liveCompare` | `image`, `caption`, `button`, `items` |
| `diagram` | `code`, `alt`, `caption`, `width`, `surface` |
| `steps` | `heading`, `items` |
| `figures` | `heading`, `variant`, `direction`, `width`, `align`, `surface`, `items` |
| `indexList` | `heading`, `variant`, `width`, `size`, `surface`, `items` |
| `statement` | `heading`, `variant`, `align`, `surface`, `lines` |
| `adventCalendar` | `heading`, `subheading`, `wordmark`, `hero`, `calendar`, `start`, `doors`, `promoteUntil` |
| `adventHub` | `calendar` |
| `split` | `ratio`, `reverseOnMobile`, `sticky`, `narrow`, `compare`, `columns` |
| `disclosure` | `summary`, `badges`, `status`, `open`, `width`, `blocks` |
| `section` | `surface`, `spacing`, `blocks` |

## `hero`

| field | type | required | default |
|---|---|---|---|
| `variant` | blurred \| plain | no | `'blurred'` |
| `heading` | string | yes |  |
| `subheading` | string | no |  |
| `image` | imageRef | no |  |
| `logo` | imageRef | no |  |
| `align` | center \| left | no | `'center'` |
| `ctas` | list of cta (max 2) | no |  |

## `intro`

| field | type | required | default |
|---|---|---|---|
| `heading` | string | no |  |
| `lead` | string | no |  |
| `cta` | cta | no |  |
| `secondaryCta` | cta | no |  |
| `moreCtas` | list of cta (max 2) | no |  |
| `align` | center \| left | no | `'center'` |
| `number` | number (min 1) (max 99) | no |  |
| `surface` | default \| muted \| inverse | no | `'muted'` |

## `prose`

| field | type | required | default |
|---|---|---|---|
| `markdown` | string | yes |  |
| `lead` | boolean | no | `false` |
| `align` | center \| left | no | `'left'` |
| `surface` | default \| muted \| inverse | no | `'default'` |

## `body`

| field | type | required | default |
|---|---|---|---|
| `surface` | default \| muted \| inverse | no | `'default'` |

## `callout`

| field | type | required | default |
|---|---|---|---|
| `tone` | note \| tip \| warning \| legacy | no | `'note'` |
| `title` | string | no |  |
| `body` | string | yes |  |

## `image`

| field | type | required | default |
|---|---|---|---|
| `image` | imageRef | yes |  |
| `caption` | string | no |  |
| `width` | content \| wide | no | `'content'` |
| `frame` | soft \| none | no | `'soft'` |
| `backdrop` | none \| blurred | no | `'none'` |
| `surface` | default \| muted \| inverse | no | `'default'` |

## `gallery`

| field | type | required | default |
|---|---|---|---|
| `heading` | string | no |  |
| `columns` | number (min 1) (max 4) | no | `3` |
| `surface` | default \| muted \| inverse | no | `'default'` |
| `images` | z.array(imageRef and (z.object({ caption: string }))) (min 1) | yes |  |

## `cards`

| field | type | required | default |
|---|---|---|---|
| `heading` | string | no |  |
| `variant` | full \| image \| text \| row | no | `'full'` |
| `columns` | number (min 1) (max 4) | no | `3` |
| `surface` | default \| muted \| inverse | no | `'default'` |
| `items` | list of cardItem | no |  |
| `query` | query | no |  |

## `listing`

| field | type | required | default |
|---|---|---|---|
| `heading` | string | no |  |
| `variant` | grid \| list \| notes | no | `'grid'` |
| `surface` | default \| muted \| inverse | no | `'default'` |
| `pageSize` | number (min 1) | no |  |
| `filterKind` | boolean | no | `false` |

## `logoWall`

| field | type | required | default |
|---|---|---|---|
| `heading` | string | no |  |
| `variant` | logos \| badges \| icons \| strip | no | `'logos'` |
| `hint` | string | no |  |
| `note` | string | no |  |
| `surface` | default \| muted \| inverse | no | `'default'` |
| `logos` | z .array(z.object({ name: string (min 1), sub: string (min 1), label: string (min 1), logo: image(), icon: z.enum(iconNames), href: url, details: string (min 1), })  (refined: see notes) | no |  |

## `quote`

| field | type | required | default |
|---|---|---|---|
| `variant` | default \| display | no | `'default'` |
| `text` | string | yes |  |
| `attribution` | string | no |  |
| `source` | url | no |  |

## `code`

| field | type | required | default |
|---|---|---|---|
| `lang` | string | no | `'text'` |
| `code` | string | yes |  |
| `filename` | string | no |  |
| `excerpt` | boolean | no |  |
| `source` | url | no |  |
| `effect` | codeEffect | yes |  |

## `nextPrev`

| field | type | required | default |
|---|---|---|---|
| `prev` | seriesLink | no |  |
| `next` | seriesLink | no |  |
| `hub` | z.object({ title: string, text: string, href: string, cta: string })  | no |  |

## `timeline`

| field | type | required | default |
|---|---|---|---|
| `heading` | string | no |  |
| `surface` | default \| muted \| inverse | no | `'default'` |
| `items` | z .array(z.object({ when: string (coerced), title: string, org: string, kind: role \| cert \| milestone \| education, body: string, }),)  (min 1) | no | `'role'` |

## `embed`

| field | type | required | default |
|---|---|---|---|
| `provider` | "youtube" | yes |  |
| `id` | string.regex(/^[\\w-]{6,20}$/) | yes |  |
| `title` | string (min 1) | yes |  |
| `aspect` | 16:9 \| 9:16 | no | `'16:9'` |
| `poster` | imageRef | no |  |

## `slider`

| field | type | required | default |
|---|---|---|---|
| `heading` | string | no |  |
| `visible` | number (min 1) (max 3) | no | `2` |
| `surface` | default \| muted \| inverse | no | `'default'` |
| `items` | list of sliderItem.min(2) | yes |  |

## `liveCompare`

| field | type | required | default |
|---|---|---|---|
| `image` | imageRef | yes |  |
| `caption` | string | no |  |
| `button` | string | no | `'Compare the real pages'` |
| `items` | z .array(z.object({ label: string (min 1), src: string.regex(/^\\/demos\\/[\\w/-]+\\.(html\|txt)$/), }),) .min(2) | yes |  |

## `diagram`

| field | type | required | default |
|---|---|---|---|
| `code` | string (min 1) | yes |  |
| `alt` | string (min 1) | yes |  |
| `caption` | string | no |  |
| `width` | content \| wide | no | `'content'` |
| `surface` | default \| muted \| inverse | no | `'default'` |

## `steps`

| field | type | required | default |
|---|---|---|---|
| `heading` | string | no |  |
| `items` | z .array(z.object({ text: string (min 1), code: z.object({ lang: string, code: string (min 1), filename: string, effect: codeEffect, }) , }),)  (min 1) | no | `'text'` |

## `figures`

| field | type | required | default |
|---|---|---|---|
| `heading` | string | no |  |
| `variant` | columns \| ladder \| cards | no | `'columns'` |
| `direction` | up \| down | no | `'up'` |
| `width` | normal \| narrow | no | `'normal'` |
| `align` | center \| left | no | `'center'` |
| `surface` | default \| muted \| inverse | no | `'default'` |
| `items` | z .array(z.object({ title: string (min 1), value: string (min 1), logo: image(), prefix: string, suffix: string, text: string, }),)  (min 1) | no |  |

## `indexList`

| field | type | required | default |
|---|---|---|---|
| `heading` | string | no |  |
| `variant` | ruled \| numbered \| columns | no | `'columns'` |
| `width` | normal \| narrow | no | `'normal'` |
| `size` | default \| small | no | `'default'` |
| `surface` | default \| muted \| inverse | no | `'default'` |
| `items` | z .array(z.object({ title: string, icon: z.enum(iconNames), meta: z.array(string (min 1)), text: string (min 1), }),)  (min 1) | no |  |

## `statement`

| field | type | required | default |
|---|---|---|---|
| `heading` | string | no |  |
| `variant` | plain \| manifesto \| acrostic | no | `'plain'` |
| `align` | center \| left | no | `'center'` |
| `surface` | default \| muted \| inverse | no | `'default'` |
| `lines` | z.array(string (min 1)) (min 1) | yes |  |

## `adventCalendar`

| field | type | required | default |
|---|---|---|---|
| `heading` | string | no |  |
| `subheading` | string | no |  |
| `wordmark` | string | no |  |
| `hero` | boolean | no | `false` |
| `calendar` | string.regex(/^[a-z0-9-]+$/) | yes |  |
| `start` | date | yes |  |
| `doors` | number (min 1) (max 31) | no | `24` |
| `promoteUntil` | date | no |  |

## `adventHub`

| field | type | required | default |
|---|---|---|---|
| `calendar` | string.regex(/^[a-z0-9-]+$/) | yes |  |

## `split`

| field | type | required | default |
|---|---|---|---|
| `ratio` | 1:1 \| 1:2 \| 2:1 | no | `'1:1'` |
| `reverseOnMobile` | boolean | no | `false` |
| `sticky` | z.union([boolean, start \| end]) | no | `false` |
| `narrow` | boolean | no | `false` |
| `compare` | boolean | no | `false` |
| `columns` | z.tuple([list of leaf, list of leaf]) | yes |  |

## `disclosure`

| field | type | required | default |
|---|---|---|---|
| `summary` | string (min 1) | yes |  |
| `badges` | list of badge | no |  |
| `status` | todo \| done | no | `'todo'` |
| `open` | boolean | no | `false` |
| `width` | narrow \| wide | no | `'narrow'` |
| `blocks` | z.array(z.discriminatedUnion('type', nestable)) (min 1) | yes |  |

## `section`

| field | type | required | default |
|---|---|---|---|
| `surface` | default \| muted \| inverse | no | `'default'` |
| `spacing` | none \| small \| normal | no | `'normal'` |
| `blocks` | z.array(z.discriminatedUnion('type', [...nestable, disclosure, split])) (min 1) | yes |  |
