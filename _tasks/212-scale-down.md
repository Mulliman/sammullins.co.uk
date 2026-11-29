---
id: "212"
title: Scale the type, space and header down to suit 100% zoom
epic: Design
status: done
priority: p1
size: M
owner: agent
depends_on: []
---

## Why

The site was tuned while previewed at about 80% browser zoom. At 100% the display type, stat figures, section padding and header were oversized: a single section band filled an HD screen.

## Scope

- Utopia type scale: 17px body at 1280px (was 18px), desktop ratio 1.2 (was 1.25), smaller display steps (4 to 7) on phones too.
- Space: `--space-section` 44 to 68px (was 56 to 96px), and the l-xl and m-l pairs to match.
- Header: compact bar 44px (was 56px), masthead 80px (was 100px), smaller logos, desktop nav at `--step--1`.
- Index-list titles at `--step-1`, icon discs 48px; the inline contents and text share one measure below 1100px.

## Acceptance criteria

- [x] Every size comes from tokens; no new literals beyond the logo and disc sizes.
- [x] Before/after screenshots at 390, 1024, 1440 and 1920px reviewed (Claude, plus a Gemini Neon second opinion).
- [x] `pnpm test` and `pnpm lint` pass.

## Out of scope

- Aligning `figures--columns` baselines with and without prefix/suffix (subgrid).
- The style guide's sticky `.guide-bar` wrapping on narrow screens.
- Narrowing the CV's ruled employment list to the intro's width.
