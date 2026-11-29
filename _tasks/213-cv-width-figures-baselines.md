---
id: "213"
title: Line up the CV list with its intro and the figures on shared baselines
epic: Design
status: done
priority: p1
size: S
owner: agent
depends_on: ["212"]
---

## Why

Ticket 212 scaled the type and spacing down and left two layout bugs: the CV's ruled lists ran wider than the centred intro above them, and figures with a prefix or suffix pushed their number, bar and text out of line with the rest of the row (symmetry rules 2 and 3 in `_docs/decisions.md`).

## Scope

- `src/blocks/IndexList.astro`: the ruled variant is capped at `--container-narrow` (800px, what the intro renders at) and centred. Columns, numbered and icon variants are unchanged.
- `src/blocks/Figures.astro`: from 48rem each item is a subgrid over six rows (title, prefix, value, suffix, bar, text), with the logo order (prefix, value, suffix, bar, title, text) kept. Phones keep the single-column flex layout.

## Acceptance criteria

- [x] On /cv/ at 1024, 1440 and 1920px the Employment and Personal projects lists are 800px wide and share the intro's left edge.
- [x] On the style guide's figures examples, the numbers in a row share a top edge when only some items have a prefix or suffix.
- [x] The home page's "Into enterprise" figures (logo variant) look as before.

## Out of scope

- Other index-list variants and the phone layout of figures.
