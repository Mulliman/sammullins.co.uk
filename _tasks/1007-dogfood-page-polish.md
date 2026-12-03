---
id: "1007"
title: "Dogfood-page skill, and five component fixes a generic agent page showed up"
epic: Blocks
status: done
priority: p2
size: M
owner: agent
depends_on: ["1004", "1005"]
---

## Why

For an article on dogfooding, the 3 December desk page was rendered four ways: raw Markdown, a generic Markdown preview, a generic agent HTML page and the site's own blocks. Side by side, the generic page did five things better, and Sam agreed with two of them on sight (3 December 2026): the badges stacked under each title, and headings that didn't share a left edge with what they headed. Each one is a component gap, so each is fixed in the component, not on the page. Sam also asked for working pages to drop the site footer and the sticky header. A second review (Gemini) agreed with Sam that the 800px rows were too narrow once the badges moved onto the title's line, and found the page slow to scan on a desktop; Sam chose a spacing toggle over tighter spacing for everyone.

Building these pages had lived inside the pm-pass skill. It is now its own skill, so any report an agent writes for Sam can use it, with the updated recipe.

## Scope

- `Badge`: the tone tints the whole badge instead of a 4px edge on one side.
- `Disclosure`: on screens 48rem and wider the badges sit on the title's line, right-aligned; on a phone they wrap under the title as before. Neutral badges keep the muted fill on the row's own surface.
- `Callout`: with a title, the visible label is the title alone ("Recommendation", not "Tip: Recommendation"). The tone stays in the icon's shape and in a visually hidden prefix.
- Code figure: a single line with no filename or foot drops the header bar and keeps its Copy button inside the box (`code--compact`). The language stays in the markup for screen readers.
- `Section`: a left-aligned intro snaps to the container's left edge only when its band holds a full-width block; in a band of narrow blocks it stays on the narrow column.
- `Disclosure` gains `width: wide` (960px, a new `--container-wide` token). Text inside keeps its reading measure. The style guide has an example.
- `BaseLayout` gains `footer` (default true) and `densityToggle` (default false). The desk route sets `footer={false}`, `stickyHeader={false}` and `densityToggle={true}`.
- A spacing toggle (`DensityToggle`) beside the theme toggle sets `data-density="compact"` on `<html>`, which redefines the between-component and between-section space tokens (about 60% of normal) and nothing else. The choice is kept in localStorage and applied before first paint, only on pages that offer the toggle.
- New skill `.agents/skills/dogfood-page/`: the rule, the build, the page recipe (centred hero and band headings with one-line subtitles, short disclosure titles, at most three badges), public-version rules, checks (light and dark, 375px and 1280px) and how to handle a gap. `pm-pass` now points at it and no longer names a fixed checkout path.

## Acceptance criteria

- [x] One-line code renders compact with a Copy button; multi-line, named and footed code keep the bar (`tests/blocks-1007.test.mjs`).
- [x] A titled callout shows the title alone, with the tone in a visually hidden prefix (`tests/blocks-1007.test.mjs`).
- [x] A desk page built with `pnpm pm:desk` has no `<footer>` and a non-sticky header.
- [x] A wide disclosure is 960px on a desktop and its title and three badges share one line (`tests/blocks-1007.test.mjs`).
- [x] The spacing toggle tightens the page, survives a reload, and changes only `--space-*` tokens (`tests/blocks-1007.test.mjs`).
- [x] At 375px and 1280px, with every disclosure open, the desk page doesn't scroll sideways, in light and dark.
- [x] `node scripts/skills/sync.mjs --check` passes with the new skill.
- [x] `pnpm verify` passes.

## Notes

`width: wide` and the spacing toggle are opt-in, so no live page changes with them. The other changes are site-wide. Pages that change: every titled callout (the "Tip:" prefix goes), every one-line code block (no header bar), and the style guide's disclosure and badge examples. Nothing in site content uses badges or a left-aligned intro outside the style guide.

## Verification (3 December 2026)

- Built the public desk from `.desk/public/desk.json` with `scripts/pm/desk.mjs`: no `<footer>` in the markup; the header has no `site-header--sticky` class and `position: relative`; `scrollWidth` equals the window at 375px and 1280px with all seven disclosures open; screenshots checked in light and with `data-theme="dark"`.
- After the wide width and the toggle: rows are 960px at 1280px and every closed row is one line (61px); compact spacing cuts the distance from the first row to the last from 1,260px to 978px and the page from 3,340px to 2,651px; still no sideways scroll at 375px or 1280px in either mode; the compact choice survives a reload in the single-file build.
