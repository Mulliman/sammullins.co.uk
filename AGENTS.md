# AGENTS.md

Instructions for AI coding agents (Claude Code, Hermes, Codex, Gemini CLI…) working in this repo. Humans: see [README.md](README.md).

## What this is

The source of [www.sammullins.co.uk](https://www.sammullins.co.uk/): a static Astro 7 site. Every page is a **typed list of blocks** in Markdown front matter, validated by Zod at build time. It's hosted on Netlify as plain files plus security headers.

## Golden rules

1. **Merges are tiered by risk; the required checks are the review.** Work on a branch and open a PR. The `Merge policy` check (`pnpm merge-policy` locally, rules in `scripts/merge-policy.mjs`) puts every PR in a tier:
   - **Tier 0, bots and bookkeeping** (Renovate non-major updates, `_tasks/`, docs): merges itself on green. Renovate does its own; for yours, run `gh pr merge --auto --squash`.
   - **Tier 1, code** (`src/` outside content and data, scripts, tests, styles, skills): once the PR is ready, run `gh pr merge --auto --squash`. GitHub merges it when every required check is green. Read the AI review and the visual-changes summary first, and fix anything they find.
   - **Tier 2, Sam** (content in `src/content/`, `src/data/` (nav, socials, redirects), `netlify.toml` and headers, `integrations/`, `.github/workflows`, dependencies and the toolchain, `AGENTS.md`, `.claude/settings.json`, the decisions record and voice guide, and the merge policy itself): stop at the PR. The check stays red until Sam adds the `sam-approved` label after the latest push. **Never add that label, never enable auto-merge (`gh pr merge --auto`) on a tier 2 PR (Sam does that himself), never use `--admin`, and never push to `main`.** If Sam has added `sam-approved` and asks for the merge in the thread, squash merge it once the checks are green.
   - **Scheduled PRs (any tier):** add `Merge after: YYYY-MM-DD [HH:MM]` to the PR body (Europe/London; date-only defaults to `00:01`). Added or modified `src/content/**/*.md` files with a future front matter `date:` are also held automatically. `Merge policy` stays red until the time passes. A sweep just after midnight (and again at about 07:07) Europe/London re-runs failed `Merge policy` checks, so approved PRs with auto-merge enabled merge from 00:01 on the day. GitHub can start scheduled runs late, so allow a few minutes, occasionally more. As a second guard, production builds leave out articles and albums dated in the future, and a nightly deploy publishes them on the day (`src/lib/scheduled.ts`, `.github/workflows/scheduled-publish.yml`).
   - **The gate only holds if GitHub enforces it.** `pnpm merge-gate` checks that `Merge policy` is a required check on `main` and that its workflow is starting. If it fails, auto-merge ignores the tiers and the schedule: don't enable auto-merge on any scheduled or tier 2 PR, and tell Sam. (On 4 Dec 2026 both were broken, and AIdvent Day 5, PR #119, went live a day early.)
   - **Once auto-merge is on, the PR is frozen.** GitHub merges the head it has when the checks go green, so a later push can miss the merge and be left behind on the branch (#119's cover had to go in #121). To change it, run `gh pr merge --disable-auto` first, push, and leave re-enabling to whoever enabled it. After any merge, check your commits are on `origin/main`; put stragglers in a new PR.
     If a change mixes tiers, it is tier 2: split it so the code can go ahead without waiting. Netlify can roll back any deploy instantly, and until cutover every build is `noindex` on `*.netlify.app`.
2. **Never break a URL.** URLs come from file paths. To rename or remove a page, add a redirect in `src/data/redirects.json` (use the `redirect` skill). `pnpm build` fails on broken or chained redirects.
3. **Content is not code.** Pages live in `src/content/**` as `.md` files. Don't hand-write `.astro` pages for content; compose blocks.
4. **Authorship is honest.** Every entry has `authorship: sam` (Sam wrote the words) or `sam-ai` (Sam + AI). If you drafted the words, it's `sam-ai`. Sam changes it if he rewrites.
5. **Accessibility and security are not optional.** Alt text on every meaningful image. No inline `style=""` attributes or inline scripts in components (strict CSP). No third-party scripts, fonts or embeds that load before user action.
6. **No new dependencies without a reason** stated in the PR. Direct deps are deliberately tiny (supply-chain hardening; see `pnpm-workspace.yaml`).
7. **No hard-coded colours.** Every colour value lives in `src/styles/themes/`; everything else uses tokens (`var(--color-…)`). A test fails the build on a colour literal anywhere else. For a campaign or season, add a page theme there and set `theme:` in the page's front matter (see `src/styles/themes/README.md`).

## Commands

| Command                                 | What                                                                                                           |
| --------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `pnpm install --frozen-lockfile`        | Install (new package versions must be ≥ 7 days old)                                                            |
| `pnpm dev`                              | Dev server on http://localhost:4321                                                                            |
| `pnpm build`                            | Static build to `dist/`: validates content, writes `_redirects`                                                |
| `pnpm check`                            | Type and content check (`tsc` from TypeScript 7.1 beta with the Astro content mapper)                          |
| `pnpm test`                             | Unit tests, legacy URL test, hygiene checks                                                                    |
| `pnpm lint`                             | ESLint (Astro, jsx-a11y, TypeScript) and Prettier; `pnpm lint:fix` fixes what it can                           |
| `pnpm verify` (or `--quick`)            | Every local CI gate in CI's order, stopping at the first failure. Run it before every push                     |
| `pnpm tasks:status`                     | Tickets checked against git and open PRs; "in review" comes from an open PR, and drift is listed               |
| `pnpm merge-policy` (or `--pr N`)       | The merge tier of this branch or a PR, and why                                                                 |
| `pnpm merge-gate`                       | Checks GitHub enforces `Merge policy` (required on `main`, workflow starting); fails if not                    |
| `pnpm changelog --write`                | Regenerates the Unreleased section of `CHANGELOG.md` from merged PR titles                                     |
| `pnpm compare:base` then `pnpm compare` | Before/after screenshots of the style guide and key pages; reports what changed (on demand, nothing committed) |

## Repo map

```
src/content/      ← CONTENT. pages/, articles/, software/, albums/ (.md with YAML front matter)
src/content.config.ts ← The schema: every field and block type. Source of truth.
src/blocks/       ← One .astro component per block type
src/components/   ← Layout pieces (header, footer, colophon, agent view, renderer)
src/assets/media/ ← Image masters (AVIF, ≤ 2400px, no EXIF)
src/data/         ← site.yaml (nav, socials, footer) and redirects.json
integrations/     ← Build hooks (_redirects, legacy media copies)
scripts/          ← media conversion, migration (one-shot), checks
_tasks/           ← The rebuild as tickets. Read _tasks/README.md before picking work.
_docs/            ← Decisions (source of truth), audit, content model, voice guide
```

## Content model in one minute

```yaml
---
title: 'Page title'
description: 'One or two sentences, ≤ 200 chars (used for SEO and cards)'
date: 2027-01-15 # required for articles
authorship: sam-ai # sam | sam-ai
kind: note # articles only: article | note
archived: false # true = dated; shows the archive banner, listed on /archive/
hidden: false # true = never listed anywhere (still reachable by URL)
theme: default # page theme from src/styles/themes/ (default | christmas | xstatic)
cover: { src: ~/assets/media/x/y.avif, alt: 'Describe the image' }
blocks:
  - type: hero
    variant: plain # blurred | plain
    heading: 'Big thin heading'
  - type: body # the Markdown below the front matter goes here
  - type: cards
    query: { from: articles, limit: 3 }
---
Markdown body (long-form text, code blocks get Prism highlighting).
```

Block types: `hero`, `intro`, `prose`, `body`, `callout`, `image`, `gallery`, `cards`, `listing`, `logoWall`, `quote`, `code`, `nextPrev`, `timeline`, `embed`, `slider`, `liveCompare`, `diagram`, `steps`, `figures`, `indexList`, `statement`, `adventCalendar`, `adventHub`, `split`, `disclosure`, `section`. Use `diagram` for build-time Mermaid diagrams rendered as accessible, theme-aware inline SVG. Use `steps` for numbered instructions with commands (each gets a Copy button) and `disclosure` for rows that open on click. Use `liveCompare` for one picture of several versions of a page with a button that opens the real files (kept in `public/demos/`). Use a `section` to put a heading and its content in one band (background and spacing), as the original site did. Full field reference with an example of each: [`_docs/content-model.md`](_docs/content-model.md). Live examples: the unlisted [components page](/style-guide/components/), with examples in `src/content/style-guide/components.yaml`.

Where things go:

- An article lives at `src/content/articles/[<folder>/]<slug>.md` and is served at `/articles/<slug>/`. Folders there (and in `albums/`) are only for tidiness and never change the URL, so an article can move between them without a redirect. Two articles with the same file name fail the build.
- In `pages/` and `software/`, folders are part of the URL, except one in brackets: `pages/(landing)/offer.md` is `/offer/`.
- A note is the same, with `kind: note`.
- A software page or docs lives at `src/content/software/<product>[/<doc>].md`. Docs set `series` and `order` to get prev/next automatically.
- Images: put masters in `src/assets/media/<folder>/` (use the `add-images` skill) and reference them as `~/assets/media/<folder>/<name>.avif` (`~/` is `src/`). Paths relative to the .md file also work, but break when the file moves.

## Design

Every page follows the symmetry design rules in [`_docs/decisions.md`](_docs/decisions.md) ("Symmetry design rules"): centred headings with short subtitles, left-aligned longer text, balanced components, no hairlines, compact images on phones. The home page (`src/content/pages/home.md`) is the reference: copy its band recipe.

## Voice

- Write as Sam, in the first person ("I"), switching to "you" for practical advice and takeaways. Use "we" only when a real team, family, or explicit group ("As developers, we…") is named in the sentence.
- British English: favourite, honour, customisation, licence (noun). Prefer -ise spellings. Keep "program" for software, as Sam does.
- Plain and specific. Name the tool, library, version or platform, and say what it was used for.
- Say what broke, stalled, or was harder than expected. Be honest about limits and what wasn't measured.
- Light, dry humour: at most one wry aside per piece. No jokes in code, steps or warnings.
- No hype. Never use "revolutionary", "game-changing", "game changer", "seamless", "delve", "leverage", "unlock", "supercharge", "cutting-edge", "robust" or "empower".
- No em dashes (—) or en dashes as punctuation. Use full stops, commas, semicolons or brackets.
- Use the Oxford comma in lists of three or more.
- Mix sentence lengths: mostly medium, comma-led sentences, with semicolons for linked points and the odd short closer.
- Hedge once where unsure: "as far as I know", "I think", "seems to be".
- Explain tech in one clause ("X is a Y that does Z"), then say why it was chosen.
- Credit other people's tools and writing by name with a link, and say what each one saved.
- Open with what the thing is or the problem that started it. No throat-clearing.
- Close with one practical next step (a link, a command, or a short lead line with one or two CTA buttons), or end on the outcome when actionable steps are already inline. Once per piece.
- Use the house structures: numbered series ("5 cool things I used to build..."), "What's New in...", "Other articles in the series", "Week N:" albums.
- Sentence case for every title, heading and button: capitalise only the first word and proper nouns ("Five constraints that stop my site becoming slop"). Never Title Case, even where an old article used it.
- Exclamation marks: fine in titles and CTAs; default to zero in running body text (at most one if an aside earns it).
- No emojis. No bullet lists of hyped benefits.
- Never invent numbers, versions, dates, benchmarks or links. Put a placeholder in square brackets and ask Sam.
- Keep dates loose in prose. Say "in November", "a couple of weeks before release" or "the same week", not "on 23 November" or "10 December 2026". The page's own date is in the header, and exact release dates belong in changelogs and the docs' version history.
- No job-seeking language: no "open to opportunities", "hire me", "passionate about", "excited to".
- AI tooling pieces: practical and honest. Give the setup (model, hardware, versions), what worked, what failed, and where it should not be trusted.
- If an AI drafted the words, set `authorship: sam-ai`. Sam decides whether it is `sam`.
- Content is tier 2: Sam reviews and merges every content PR. Never publish or merge one on his behalf unless he has approved it and asked you to (rule 1, tier 2).
- Show, don't tell: decisions, judgement and results, never claims of expertise. Headings name the decision or the gap, not the product.
- Keep Sam's own phrases from his answers, and scope every claim to what's backed (the narrower true word over the wider one).
- Questions for Sam go at the top as a short numbered list, not buried in the text.
- Full guide and examples: `_docs/voice.md`.

## Skills

Agent Skills (`SKILL.md` format) live in `.agents/skills/` (see `_docs/agent-tooling.md` for how each tool discovers them): `new-article`, `new-note`, `new-page`, `add-images`, `redirect`, and `pm-pass` (what needs Sam, as a desk page; backed by `pnpm tasks:status`). For anything written for the site, `sam-voice` (how it sounds), `sam-article-style` (how it is shaped and illustrated) and `sam-thumbnail` (the cover) apply as well (ticket 1006).

## Tickets

Work is tracked in `_tasks/` as Markdown tickets. Pick a `ready` ticket, branch as `NNN-short-slug`, meet every acceptance criterion, set `status: done` **in the same PR** and open it. Don't write `review`: an open PR already says so, and `pnpm tasks:status` shows it. The ticket is done the moment the PR merges, with no follow-up commit. Don't silently widen scope; propose a new ticket instead. `_docs/decisions.md` beats a ticket if they disagree.

## Branches and PRs

Small PRs merge fastest: a tier 1 PR merges itself once the checks pass, and a tier 2 PR is quick for Sam to read. A 33-commit stack is neither.

- **One ticket, one branch, one PR, cut from `origin/main`.** Don't build on another unmerged branch. If you truly must, open the lower PR first and say so at the top of the upper one.
- **Open the PR as a draft as soon as the branch has a first commit**, then mark it ready. Don't keep finished work on a local branch overnight; push it as you go.
- **Keep a stacked branch current by rebasing** onto `origin/main` (`git rebase origin/main`, then `git push --force-with-lease` to your own branch only). Don't merge one feature branch into another.
- **Work in a git worktree**, not in the main checkout, when another agent might be running. Remove the worktree once its PR merges.
- **PR titles follow Conventional Commits**: `type(scope): summary`, where type is one of `feat fix docs style refactor perf test build ci chore content revert`. CI fails anything else. Examples: `feat(blocks): add hero`, `content: new note on local models`, `ci: cache Playwright browsers`.
- **Run `pnpm verify` before every push.** CI is the confirmation, not the place to find out.
- **Lighthouse budgets are a required check.** If one fails, read the report artifact and fix the page. Don't loosen a budget or drop a page without Sam saying so.
- **The ticket goes to `done` in its own PR**, once every acceptance criterion is ticked. If some aren't, leave it `in-progress` and say which in the PR.
- **Don't edit `CHANGELOG.md` by hand.** The PR title is the changelog line (`pnpm changelog --write` collects them), so write it for a reader: `feat(blocks): add a gallery lightbox`, not `feat: wip`.
- **Use a squash merge** (`--squash`), so the PR title is the commit on `main`.
