---
id: "1501"
title: "Advent calendar block: doors that open into the day's outline"
epic: Campaigns
status: done
priority: p0
size: M
owner: agent
depends_on: []
---

## Why

AIdvent 2026 is 24 articles in 24 days from Tuesday 1 December. Each one is a normal article on /articles/, and Sam also wants a /aidvent/ page that looks like an advent calendar: a door per day that swings open into a popup outlining that day's article, with a link that reads it in a new tab, and links like `/aidvent/?day=3` that open door 3 on arrival.

Pages are blocks (`_docs/decisions.md`), so the calendar is a block, and the page that uses it is content (ticket 1502).

## Scope

- `adventCalendar` block: `calendar` id, `start` date, `doors` (default 24), optional `heading`, `subheading` and `wordmark` (an SVG drawn in place of the heading text, which stays for screen readers), and `hero` (the page's h1, sized to fit the screen).
- `advent: { calendar, day }` on articles. The block fills each door from the article with that day; a door with no article stays shut and shows its date. Two articles on one day, or a day past the last door, fail the build.
- The board (Sam, 28 November 2026: "a bit more fun"): doors in four colours, an "Open me" tag on doors that can open, and a shut door rattles and tells you off for being impatient.
- The scene (Sam, 29 November 2026): the whole hero is the calendar, a black sky over a forest of overlapping green triangles with snow falling. A straight grid with just the number on each door (4, 6 or 8 across), the doors in a fixed mixed-up order like a real calendar (seeded from the calendar id, so a door never moves between visits). One door open at a time. Behind an open door, and at the top of its dialog, is the article's cover; without one, a gold star behind the door and a small night forest with "Day N" in the dialog.
- Releasing a day is merging its article (tier 2, Sam). Nothing is scheduled (decisions record: no scheduled publishing).
- Opening a door: the leaf swings back on its hinge (a fade with reduced motion), then a native modal `<dialog>` (light dismiss, Esc, close button) shows the title, day and date, reading time, description, the `##` headings and a "Read the article" button that opens a new tab.
- `?day=N` on arrival scrolls to door N and opens it; opening a door writes `?day=N` into the address so it can be shared, and closing removes it. A shut door asked for by `?day` tells you off instead.
- Without JS a door is a link to its article. Opening a door closes the one that was open. Today's door is marked, using London time.
- Agent view, style guide examples, content model docs, block catalogue, AGENTS.md block list.

## Acceptance criteria

- [x] `pnpm check` passes, and the block renders in the style guide under Cards and lists.
- [x] A door for an article on the site opens a dialog. A door for an article that isn't there yet has no link or outline; clicking it rattles the door and tells the visitor off (a shared dialog, with words that change each click and an "Open day N instead" button).
- [x] `?day=N` opens door N on load, or tells the visitor off if day N is still shut.
- [x] No colour literals; tokens only, so the christmas page theme and dark mode apply.
- [x] Duplicate days fail the build with a message naming both articles.

## Out of scope

- The /aidvent/ page and the day 1 article (ticket 1502, content).
- A link to the calendar in the site nav (Sam's call, `src/data/site.yaml`).

## Notes

Shut doors carry no link, title or dialog, so nothing about a day is in the HTML before its article is merged.
