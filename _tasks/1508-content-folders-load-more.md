---
id: "1508"
title: "Content folders, a Load more button on listings, and a closed archive on /articles/"
epic: Campaigns
status: done
priority: p1
size: S
owner: agent
depends_on: []
---

## Why

Sam, 24 December 2026: `src/content/articles/` is getting big, so articles and pages should be able to sit in folders. The articles page now has enough on it for "load more" pagination, and the archive can be hidden by default.

## Scope

- Articles and albums can sit in any folder without changing their URL. In pages and software, where folders are part of the URL, a folder in brackets is left out. Two files with the same URL fail the build.
- `~/assets/...` image paths, so moving a file needs no edits. A move doesn't change a page's "last changed" date.
- The existing articles are filed under `aidvent-2026/`, `xstatic/`, `archive/` and `examples/`, and the example pages under `(examples)/`.
- `listing` gains `pageSize`: a "Load more" button that shows the next page of items. `/articles/` shows 12 at a time.
- "From the archive" on `/articles/` is a `disclosure`, closed by default.

## Acceptance criteria

- [x] Every URL in the build is the same before and after the move.
- [x] Without JS, a listing with `pageSize` shows every item and no button.
- [x] "Load more" moves focus to the first new item, says how many are showing, and going Back from an article keeps the list as it was.
- [x] The archive on `/articles/` is closed on load and opens with a click or the keyboard.
- [x] `pnpm verify` passes.
