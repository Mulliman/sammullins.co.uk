---
name: dogfood-page
description: Turn anything an agent writes for Sam to read (a PM desk, a plan, a review, a comparison, a report) into a page built from the site's own blocks by the site's real build, then publish it as one HTML file. Use whenever a report would otherwise be Markdown or a one-off HTML page, when the pm-pass skill gets to its desk page, or when Sam wants a public-safe version of a report for an article or screenshot. Do NOT use for real site pages (use new-page) or to style anything by hand.
---

# dogfood-page

Agent reports for Sam are built from the site's own components, not written as Markdown and not styled from scratch. Two reasons, and both matter:

1. **It reads better.** Collapsing items, numbered steps with Copy buttons, badges and callouts beat a wall of Markdown.
2. **It tests the design system every day.** A page made only of real blocks can't hide a gap. When something looks worse than a generic agent page would, that is a gap in a component, and it gets fixed there, for every page on the site.

## The one rule

**You write no CSS, no HTML and no `style` attributes for a dogfooded page, ever.** The page is a JSON list of ordinary site blocks, validated by the real schema in `src/content.config.ts` and rendered by `astro build`. If a block can't do what the page needs, that is a component change on its own branch and ticket (below), never page CSS. Hand-written CSS that copies the token values is a lookalike, not a use of the site, and it drifts the moment a token changes.

## How it is built

| Piece                                                                                              | What it does                                                                                                                                                                                      |
| -------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `.desk/<name>.json`                                                                                | `{ id, title, description, blocks }`. Git-ignored: these pages describe Sam's own work and the repo is public.                                                                                    |
| `src/pages/pm-desk/[id].astro`                                                                     | Renders the file only when `PM_DESK` is set, so a normal build never ships it. Masthead logo, spacing toggle and theme toggle only: no nav, no footer, and the header scrolls away with the page. |
| `node scripts/pm/desk.mjs <in.json> <out.html>` (`pnpm pm:desk` for the default `.desk/desk.json`) | Runs the real build, then folds the page into one file: compiled CSS inlined, fonts as data URIs, site links pointed at the live site. Also writes `<out>.preview.html` for a local look.         |

Run everything from the repo root (`git rev-parse --show-toplevel`). Use a worktree if another agent may be working in the main checkout. Never assume a fixed path: Sam works on more than one machine.

If writing Markdown inside JSON by hand gets awkward, generate the JSON with a small script in your scratchpad. Read `.agents/skills/_shared/block-catalogue.md` and the style guide's components page for what exists.

## Page recipe

This follows the site's symmetry rules (`_docs/decisions.md`): centred headings with short subtitles, left-aligned longer text, one column, no eyebrows.

1. **Hero:** `variant: plain`, centred (the default). The heading names the page ("Desk: Thursday 3 December"). The subheading is **one line**: the state of things.
2. **Bands:** every part of the page is a `section`. Alternate `surface: default` and `muted`, so bands separate with no styling of your own. Finish with `surface: inverse` for what changed on disk, if anything did.
3. **Each band opens with an `intro`:** centred heading and a **one-line** subtitle (under about 90 characters, so it stays on one or two lines on a desktop). Anything longer goes in a `prose` block under it, which is left-aligned on the same column. Don't use `align: left` intros in a band of narrow blocks unless every band does it; a centred heading over a left column is the site's pattern.
4. **Items are `disclosure`s,** closed by default, one per thing to act on, every one with `width: wide` (960px), so a title and three badges fit on one line:
   - `summary`: the item number and a title of **about 60 characters at most**, so the title and its badges share one line on a desktop.
   - `badges`: at most three, short: the kind first (toned), then the ids ("Tickets 704, 1204"), then where it can be done (`Phone`, `PC` or `Phone or PC`). Tones: review `tip`, account `warning`, content and decision `note`, housekeeping `neutral`. Tone tints the badge, but the label must carry the meaning on its own.
   - Inside: a `prose` saying what the thing is (assume Sam remembers nothing), a `callout` with `tone: tip` and `title: "Recommendation"`, then a `steps` block whose commands go in `code`, so each gets a Copy button. A one-line command renders as a compact box; keep commands to one line where that's honest.
   - `status: done` when an item is finished, with a line saying what happened. Never delete an item from a page Sam has seen.
5. **Corrections** (something an earlier page, ticket or backlog said that was wrong) go at the top as `callout`s with `tone: warning`, never folded into a paragraph.
6. **Tables** go in `prose`. They stack into label and value pairs on a phone.
7. **A gaps band** (`muted`) lists what the blocks couldn't do this time, and where each was fixed or ticketed. "None new" is a fine answer.

## Public versions

When the page will be seen by anyone but Sam (an article, a screenshot, a shared link), build a **separate** JSON file from the same content, in `.desk/public/`, and make it safe:

- No local paths or usernames: write commands against `~/code/my-site`.
- No commit hashes, PR numbers, branch names, hosting site names, account names or email addresses.
- Nothing about family, health or money, and nothing from private repos (the content repo's drafts and idea lists included).
- Domains in examples are `example.co.uk`. Ticket ids can stay: the tickets are public.
- Say "a few dozen commits", not "34", wherever the number only matters to Sam.

Then grep the built file for the user's name, GitHub handle, paths and email before publishing. Matches inside the bundled CSS or scripts (class names, the console easter egg) are fine; matches in the page's own markup are not.

## Checks before publishing

Build, then check `<out>.preview.html` once with Playwright:

- At 375px and 1280px, with every `disclosure` open, `document.documentElement.scrollWidth` is no wider than the window. Long commands scroll inside their own box; the page never does.
- Light and dark. The site defaults to light, so set `document.documentElement.dataset.theme = 'dark'` to see the dark theme; `colorScheme: 'dark'` alone is not enough.
- There is no `<footer>` in the markup, and the header is not sticky.
- Click the spacing toggle (`[data-density-toggle]`): `data-density="compact"` lands on `<html>` and the page gets shorter. Don't pick the spacing for Sam; the toggle is his.

## Publish

Load the `artifact-design` skill for the Artifact tool's page contract only; this page's design is the site's. Publish the built HTML file with the Artifact tool (icon `checklist` for a desk, otherwise one plain word). Republish the same file path to update it in place.

## When a block falls short

If the built page looks worse than a generic agent page would at something, name it precisely ("the badges wrap under the title and double the row height") and check it on the built page first. Gaps drafted from memory have been wrong before.

Then fix it in the component, on its own branch and ticket in the Blocks epic, with the reason in a code comment that names the ticket. Ticket 1007 is the model: five gaps found by comparing a desk page with a generic one, each fixed in `Badge`, `Disclosure`, `Callout`, the code figure or `Section`, so every page on the site got the fix. A second opinion from another model found two more (rows too narrow, too much air), fixed with an opt-in wide disclosure and a spacing toggle. Where a fix suits working pages but not articles, make it opt-in rather than changing the default. Component changes are tier 1 and touch live pages; say which pages change in the PR. If it is not obvious that the change suits the rest of the site, leave the PR for Sam rather than turning on auto-merge.

Never paper over a gap with page CSS, and never leave one unrecorded: it goes in the page's gaps band either way.
