---
name: sam-article-style
description: How an article or note on sammullins.co.uk is shaped. It covers the title and its theme, the dark header, banded sections that alternate background, which components to use (visuals over prose), metrics, links and credit, and the related cards and series links at the bottom. Use when drafting or laying out an article or note (directly in the site repo, or at handoff from the content repo through publish-to-site), when choosing images or components for a piece, or when Sam asks for an article to "look right". Words come from sam-voice; the cover comes from sam-thumbnail.
---

# sam-article-style

The shape of a Sam article. Voice is [`sam-voice`](../sam-voice/SKILL.md), the cover is [`sam-thumbnail`](../sam-thumbnail/SKILL.md), and the mechanics of branching and opening the PR are [`new-article`](../new-article/SKILL.md) and [`new-note`](../new-note/SKILL.md).

**The rule of thumb (Sam, 29 November 2026):** a reader should get the whole idea in a few seconds from the headings and the visual components alone. The prose is there for the detail. If you can't skim a draft like that, it isn't laid out yet.

**But first, an argument.** Skimmable only works if there's a point to skim. Before choosing a single component, write the piece's thesis in one sentence: what a technical reader can take away and use, not what Sam built. Then make every section heading a step in that argument. Day 1 went through three layouts before this was clear: "5 ways the new site is better because of AI" read as a feature brochure; "5 constraints that stopped AI turning my site rebuild into slop" works because every section is the constraint that kept agents honest at one stage. Components back the argument up with proof (a real failure, a real number, a real screenshot); they never replace the reasoning, and every section keeps at least a paragraph of Sam's own words.

## Reference

- Every field and block: [`../_shared/block-catalogue.md`](../_shared/block-catalogue.md) (generated from the schema) and `_docs/content-model.md`. Don't invent a block or a field; propose one (see "New components" below).
- The band recipe: `src/content/pages/home.md`. Each `section` has a centred `intro` heading and a short lead, then its components and text. Articles now use the same recipe.
- Live examples of every component: `/style-guide/components/`.
- Design rules: "Symmetry design rules" in `_docs/decisions.md`.
- Worked examples from AIdvent 2026 Week 1 (pick the closest shape):
  - Numbered constraints with code excerpts and icon lists: `src/content/articles/aidvent-2026/constraints-stop-slop.md` (Day 1).
  - Themed narrative (`Hook: plain gloss` headings) with figures and diagrams: `src/content/articles/aidvent-2026/one-issue-is-all-it-takes.md` (Day 2) and `src/content/articles/aidvent-2026/curing-the-imposter-syndrome.md` (Day 5).
  - Side-by-side comparison with question headings and verdict lines: `src/content/articles/aidvent-2026/claude-architect-foundations-vs-professional.md` (Day 3).
  - Interactive visual comparison (`liveCompare`): `src/content/articles/aidvent-2026/dogfood-your-own-styles.md` (Day 4).
  - Procedural how-to (`steps` with `effect`, ruled `indexList` with `meta` pills): `src/content/articles/aidvent-2026/quiet-local-ai-gpu.md` (Day 6) and `src/content/articles/aidvent-2026/xstatic-cloudflare-deployers.md` (Day 7).

## Two ways in

- **Straight in the site repo:** Sam gives bullets, a dictation or a chat excerpt, and you draft the article file here.
- **From the content repo:** `publish-to-site` hands over `draft.md` (plain Markdown) and `images.md` (the shot list). The words are approved, so this skill chooses the sections, blocks, images and cover. Splitting approved text into sections, and turning a sentence full of numbers into a `figures` block, is layout. Changing what it says is not; ask instead.

## Title and theme

Sam likes a piece with a number or a theme running through it:

- **A number:** "5 cool things I used to build xStatic", "5 ways AI made the new site better". The sections are then the five things, in order.
- **A pun or metaphor carried into the section headings** using a `Hook: plain gloss` colon pattern, so the reference is there for anyone who gets it and the section still skims cleanly for anyone who doesn't. Live examples: Day 2's Dua Lipa headings ("Don't start now: fixing the process before diving into the release", "Training season: finding what didn't work and making it better") and Day 5's medical theme ("Curing The Imposter syndrome", with "Born healthy: the version I built by hand", "Symptoms: warnings that wouldn't stop", "Signs of life: 18,000 views on an offline game").
- **Question headings** for structured comparisons ("Who are they for?", "What do they cover?", "Which one is more valuable?", Day 3) or verdict sections ("Is it worth setting up?", Day 4; "Workers, Pages or a bucket?", Day 7).

**Sentence case, always** (Sam, 30 November 2026): the title, the description, every section heading, subheading, card title and button capitalise only the first word and proper nouns ("Five constraints that stop my site becoming slop", not "Five Constraints That Stop My Site Becoming Slop"). It's the modern convention (GOV.UK, Google and Microsoft style guides) and it's easier to read. A couple of 2021 articles use Title Case; leave those as published and don't copy them.

**Don't promise specific later pieces.** Never commit to a future day number or topic ("tomorrow's door is…", "day 16 goes further…"): plans change, and the series hub at the bottom does the signposting. A light, non-committal mention ("several of which I'll cover in later articles", Day 7) is fine, and link a piece only once it's published.

Offer Sam two or three title ideas, one with a number and one with a theme, in the PR's questions. The title is his call, and a pun is never worth a misleading heading. Keep `description` plain: it's the card text and the social line, so it says what the piece is about with no joke needed.

## Length

- **Note** (`kind: note`): 300 to 800 words. One idea, one outcome.
- **Article:** typically **900 to 1,550 words total** (including text inside `indexList`, `steps`, `figures`, and `intro` leads). Tight procedural or package articles run about 520 to 750 words of prose plus structured blocks (~930 to 980 words total, as on Days 6 and 7); deeper narratives and comparisons run about 900 to 1,475 words of prose (~1,160 to 1,565 words total, as on Days 1 to 5). Visual components carry as much of the weight as the prose does.
- If it reads as wordy, cut the backstory first, then move what's left into components. Sam's note on day 1: focus on the good things that were built, not on what came before.

## The default article

```yaml
title: '…' # a number or a theme, Sam's call; see "Title and theme"
description: '…' # 1–200 characters, plain: card text and social description
date: 'YYYY-MM-DD'
cover: { src: ../../assets/media/<slug>/cover.avif, alt: '…' } # from sam-thumbnail
authorship: sam-ai
archived: false
tags: ['…']
blocks:
  - type: hero # variant plain: becomes the dark header with the date, reading time and series part
  - type: section # surface default: the opening, then 3 to 5 sections alternating muted and default
  - type: section # surface muted
  - …
  - type: cards # optional for standalone articles; omit on AIdvent articles (AdventHub handles related days)
  - type: intro # the close: one lead line and one or two CTA buttons (omit if actionable steps are already inline)
```

- **No `body` block and no Markdown body.** All the text lives in `prose` blocks inside sections. That also means no contents list, and Sam doesn't want one.
- **The header:** a plain hero turns into the dark article header automatically. When the piece is about something visual (a photo set, an app, a game), use `variant: blurred` with a real image instead, so the article stands apart from the others in a listing.
- **Series links come for free.** An AIdvent day (`advent: { calendar, day }`) ends in the `AdventHub` band automatically, which surfaces related AIdvent articles and links back to the calendar (no manual `cards` block and no prev/next tile). A numbered series (`series`, `order`) gets "Part N of M" and prev/next automatically. Don't add a `nextPrev` block by hand unless the series has neither.

## Sections

The article is a run of bands, like the home page:

- **Alternate surfaces:** the opening section is `default`, then `muted`, `default`, `muted`. Never put two bands of the same colour next to each other, and count the closing intro (and any `cards` block) as bands too.
- **Each section opens with an `intro`:** a centred `heading` (the h2) and an optional `lead` of one short sentence. The heading names the decision, the gap or the finding ("Agents did the building, checks do the reviewing"), never just a product ("Claude Code"). In a themed piece, this is where the `Hook: plain gloss` headings go. Use `lead` when it delivers a sharp thesis or parallel refrain (like Day 1's "Without…" leads); omit `lead` when the heading and component already carry the skim (as on Days 3, 5, and 6).
- **Numbered sections use `number`, not a prefix.** In a numbered piece, give each section's `intro` a `number: N` and leave the "N." off the `heading`: the number sits in a disc above it, like an icon (Sam, 30 November 2026). The Markdown twin still says "N.".
- **Components inside a section stay the width of the text around them.** An `indexList` among intros and prose takes `width: narrow`; never let a ruled list run the full container width in an article. Icon columns in an article also take `size: small`, so they don't shout over the prose.
- **One or two subheadings per section** (`###` at the top of a `prose` block), and **at most three short paragraphs** under each. If a section needs more, it's two sections, or some of it belongs in a component.
- **The opening section** has no intro heading. It's a `prose` block with `lead: true`: what the thing is, or the problem that started it, in two or three sentences.
- **Vary the shape.** Section by section, change what carries the point: one leads with a diagram, one with figures, one with a quote, one with code. Five sections shaped like "heading, three paragraphs" read as generated.
- **One "what broke" moment,** told with the detail. It's often the best quote or callout in the piece.

## Visuals over prose

Before writing a paragraph, ask whether a component would say it faster. Use one in every section if you can:

| What you have                                               | Use                                                                                                                                                                                                                                           |
| ----------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Numbers comparing ~3 almost identical categories            | `figures` (`width: narrow`, 2 to 3 items in the same unit/dimension; use `variant: ladder` with `direction: up` or `down` for a progression or drop, like Day 5's views vs players). Never mix unrelated stats or text labels into `figures`. |
| How something works, or how the parts connect               | a diagram (an `image`, drawn as below)                                                                                                                                                                                                        |
| The thing itself: an app, a page, a PR, a terminal          | a screenshot (`image`), or a `gallery` of 2 to 4                                                                                                                                                                                              |
| Multiple real rendered versions of a page to inspect        | `liveCompare` (one composite image plus a button opening the real files in `public/demos/`, as on Day 4)                                                                                                                                      |
| This page's Agent view (its Markdown twin)                  | an `intro` with a `cta` to `#agent-view`, never a screenshot                                                                                                                                                                                  |
| A process the reader will follow                            | `steps`, with commands to copy, each with `effect` (`read-only`, `changes` or `permanent`) so readers can see which are safe to try                                                                                                           |
| A process Sam went through                                  | `indexList` (`variant: numbered`, `width: narrow`) or `timeline` if it has dates                                                                                                                                                              |
| A side-by-side comparison of two options across dimensions  | `split` (`ratio: 1:1`, `narrow: true`, `compare: true`) with `logoWall` (`variant: badges`, `label`) + centred `prose` per option, followed by a centred `prose` (`lead: true`, `align: center`) verdict line (Day 3 recipe)                  |
| What the code or config actually looks like                 | `code` (or a fenced block in a `prose` block for a few lines). A few lines of a bigger file get `excerpt: true` and `source` (the file on GitHub, `?plain=1`), so readers know there's more                                                   |
| Sam's own line, or someone else's, worth reading on its own | `quote` (`variant: display` to open a band)                                                                                                                                                                                                   |
| A limit or warning the reader must not miss                 | `callout` (`tone: warning`), at most one per piece                                                                                                                                                                                            |
| Old against new, or a picture against its explanation       | `split` (`ratio: 2:1` for text with a picture)                                                                                                                                                                                                |
| Tools, platforms, features, or trade-offs, with a line each | `logoWall` with `details`, `indexList` (`variant: columns`, `width: narrow`, `size: small`), or `indexList` (`variant: ruled`, `width: narrow`, optional `icon` and `meta` pills for versions, as on Days 6 and 7)                            |
| A few short principles                                      | `statement`                                                                                                                                                                                                                                   |
| Long optional detail: a full prompt, a transcript           | `disclosure`                                                                                                                                                                                                                                  |
| A video Sam made                                            | `embed` (it loads on click)                                                                                                                                                                                                                   |

**Metrics.** Use real numbers wherever they exist, and get them from somewhere you can name: the repo (commits, PRs, tests, block types), CI reports (Lighthouse, axe), Sam's own figures. Put the source in the figure's `text` or in the PR. Never round a guess into a figure.

**Keep figures calm and comparable inside a section** (Sam, 30 November 2026 on day 1; tightened 15 December 2026 on day 15). Only use `figures` when comparing roughly three almost identical categories in the same unit or dimension (for example cold/warm/per-line speedups on Day 14, or before/after counts on Day 5). Never bundle unrelated metrics or prose labels (like `48 pages / 2 outputs / Barely any`) into a `figures` row — leave those in prose. Inside a section, give it `width: narrow`, no `heading`, two or three items at most, and only when the comparison is the point of that section.

**New components.** If the piece wants something the library can't do (a before-and-after slider, a chat transcript, a chart), say so in the PR as a suggested ticket with one line on what it would show. Don't fake it with HTML in prose, and don't hold the article up for it.

## Figures and illustrations

**Every article gets a cover** from `sam-thumbnail`, and structured visual proof in the body that only Sam could have made. Don't force a diagram or screenshot when structured blocks already carry the proof: four of the seven AIdvent Week 1 articles (Days 1, 2, 6, and 7) use `figures`, `code` excerpts, `steps`, and `indexList` blocks with zero body images, while visual stories (Day 4's UI comparison, Day 5's architecture and redesign) use `liveCompare` and `image` blocks. When an article does want a picture, prefer in order:

1. **A real screenshot or `liveCompare`** of the thing: the app, the terminal, the PR, or the report. Crop it to what the section is about.
2. **A diagram of the real mechanism:** Sam's own Excalidraw sketch, or a new one in the same hand-drawn style (the `excalidraw-skill`, if your agent has it), exported as PNG. Draw what actually runs, with the real names, not a generic "agent → tool → result" picture.
3. **Real numbers** as `figures`, or a chart image (the `dataviz` skill, if your agent has it).

Rules for every image:

- **Confidentiality crop.** Before cropping, look for private repo names, colleague names, client systems, tokens, email addresses and personal details, and crop them out. Note what you cropped in the PR.
- **No AI images posing as real ones.** An image model may make a cover background (see `sam-thumbnail`). It never makes a screenshot, a diagram with text, or anything presented as real.
- **Text in images is real text.** Diagrams use real fonts or Excalidraw's hand-drawn font, never model-drawn lettering.
- **Alt text** in one sentence: what it shows and why it's there. Don't start with "Image of". Sam approves it in the PR (see `add-images`).
- **Masters** go through `add-images` (AVIF, at most 2400px, no metadata) into `src/assets/media/<slug>/`.

## Links and credit

- **Link generously, Sam's own work first.** Every time the piece mentions something Sam made, wrote, recorded or maintains (a package, an article, a video, the repo, another AIdvent day), link it. Inside a series, link the day that covers a thing rather than explaining it again.
- **Credit what isn't Sam's.** If an idea, a technique, a tool or a phrase came from someone else, name them and link to their work at the point it's used, with a word on what it gave him. This includes ideas: "the questions-first session is based on [their name's technique](link)" is the shape. If you can't find who it came from, ask Sam; don't leave it uncredited.
- Link text says where it goes ("the xStatic docs"), never "here".

## The bottom of the page

1. **Related reading (optional for standalone articles; omit on AIdvent articles):** for an AIdvent day, the `AdventHub` band at the bottom already surfaces related AIdvent articles automatically, so don't add a manual `cards` block (none of Week 1's seven articles use one). For a non-advent standalone article where related links help, add a `cards` block (`variant: text`, `columns: 2` or `3`) with two or three cards, Sam's own work first.
2. **The close:** a top-level `intro` block (with `surface:` alternating from the last section) holding one lead line and one or two CTA buttons (`cta`, optional `secondaryCta`) pointing to the next step, with no heading needed. When the piece's actionable next steps are already inline (like Day 6's `steps` blocks), ending on a closing outcome section works better than forcing a button. Either way, there's no "Conclusion" and no recap.
3. **Series hub / links** follow automatically (see "The default article").

Alternate surfaces through these too: if the last section is `muted`, a closing `intro` is `default`.

## Notes

A note (`kind: note`) is lighter: no hero (it gets a muted header), one or two sections, and the cards and intro at the end are optional. The visuals-over-prose rule still applies; one good screenshot or figure is usually enough.

## Before handing over

1. Run `pnpm check && pnpm build`.
2. Run `pnpm dev` and look at the article at 375px and at desktop width: the dark header, every band alternating, every image, the series links, and nothing scrolling sideways.
3. **The skim test:** read only the headings and look only at the components. Does the idea come across? If not, move more of it out of the prose.
4. Run the `sam-voice` self-check on the final text.
5. Put questions for Sam at the top of the PR body: the title options, any metric you couldn't source, any credit you couldn't trace, and any new component you'd suggest.
