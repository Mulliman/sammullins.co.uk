---
id: "1502"
title: "AIdvent calendar page and day 1"
epic: Campaigns
status: done
priority: p0
size: S
owner: agent
depends_on: ["1501"]
---

## Why

AIdvent 2026 starts on Tuesday 1 December. It needs the /aidvent/ page, plus day 1 as the first door.

## Scope

- `src/content/pages/aidvent.md`: christmas theme, the `adventCalendar` block as the hero (`aidvent-2026`, from 2026-12-01) with the AIdvent wordmark (`src/assets/media/aidvent-2026/aidvent-title.svg`, Sam's lettering from Mountains of Christmas, SIL OFL), then a plain `listing` of the days so far (tag `aidvent-2026`, oldest first). Day 1 has no cover yet, so its door shows a gold star and its dialog a small night forest.
- `src/content/articles/the-new-site-stack.md`: day 1, from the content workspace draft, `advent: { calendar: aidvent-2026, day: 1 }`, dated 2026-12-01.

## Acceptance criteria

- [x] /aidvent/ builds, with door 1 open and doors 2 to 24 shut.
- [x] Day 1 is listed on /articles/ like any other article.
- [x] `/aidvent/?day=1` opens door 1.

## Out of scope

- Days 2 to 24: each is its own content PR, merged on its day.
- A nav link (Sam's call).

## Notes

How a day is released: the day's article gets `advent: { calendar: aidvent-2026, day: N }` and `date: 2026-12-NN`, goes up as a content PR, and its door opens when Sam merges it.
