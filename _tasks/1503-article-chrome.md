---
id: "1503"
title: "Article chrome: a dark header, AIdvent day links with the calendar between them, honest reading time"
epic: Campaigns
status: done
priority: p0
size: S
owner: agent
depends_on: ["1501"]
---

## Why

Sam reviewed day 1 of AIdvent ("The new site: the stack and why") on 29 November 2026 and set how articles should look from now on:

- The top of an article sits on a dark band, or at least a muted one, so it stands apart from the page under it. The light header from ticket 313 was too quiet.
- Articles are written in banded sections, like the home page, rather than one long Markdown body. A sectioned article has little body text, so its reading time came out as "1 min read", and it has no `##` headings in the body, so the contents list goes away by itself. Sam isn't bothered about the contents list.
- At the bottom, a series gets previous and next tiles with the series itself in the middle, as the old site's PhotoShare21 weeks did. AIdvent should have its own version.

## Scope

- `ArticleHeader` takes a `surface`. An article whose plain hero becomes the header opens on the inverse (dark) band. A note, or an article with no hero, opens on the muted band. An article with a picture hero keeps the plain header above its picture, as before.
- `nextPrev` gains an optional `hub` (title, text, link, button), a `label` per link to replace "Previous" or "Next", and an `image` per link that fills the tile under a dark scrim.
- An article with `advent: { calendar, day }` gets the series nav automatically. It links the nearest published days either side, labelled "Day N", with each day's cover if it has one, and puts the calendar page in the middle (the page that holds the `adventCalendar` block with that id). The header meta says "Day N of 24".
- Reading time counts the words in an article's blocks (prose, intros, quotes, callouts, steps, figures, lists, statements and timelines, inside sections, splits and disclosures), not just the body. Cards and listings at the end don't count.
- The agent view's Markdown twin lists the hub and uses the labels.

## Acceptance criteria

- [x] `pnpm verify --quick` passes.
- [x] An AIdvent day shows "Day N of 24", a dark header, and the calendar card in the series nav; with no other day published, the hub stays in the middle column.
- [x] Software docs series still show Previous and Next as before.
- [x] Archived articles keep a readable archive note on the dark header.

## Out of scope

- Removing the contents list from older articles that still have three or more `##` headings in their body. Ask Sam first.
- Rewriting day 1 in sections: that's content, in PR #73.
