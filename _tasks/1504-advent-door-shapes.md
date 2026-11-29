---
id: "1504"
title: "Advent doors without a cover show varied Christmas shapes"
epic: Campaigns
status: in-progress
priority: p1
size: S
owner: agent
depends_on: ["1501"]
---

## Why

An opened door whose article has no `cover` shows one gold star, so a board of uncovered days looks the same everywhere. Sam wants the opened windows to vary.

## Scope

- A few flat, one- or two-colour shapes alongside the star: bauble, bell, holly, snowflake, stocking, present.
- Coloured only from `--color-advent-*` tokens (no colour literals outside `src/styles/themes/`).
- Picked deterministically from the door's board position, so a door always shows the same shape and no door matches its neighbours across or down (7 shapes against rows of 4, 6 or 8).
- Decorative: inside the `aria-hidden` door inside, no ids.
- Doors with a cover still show the cover.
- `_docs/content-model.md` updated.

## Done when

- [ ] `pnpm verify` passes.
- [ ] Sam has seen a screenshot of opened doors.
