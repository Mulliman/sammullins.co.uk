---
id: "1412"
title: Make the xStatic section one page that signposts the xStatic docs
epic: Site-wide design
status: done
priority: p1
size: M
owner: agent
depends_on: ["604", "1411"]
---

## Why

The 16 xStatic docs pages under `/software/xstatic-for-umbraco/` were written for v1 and v2 (`Startup.cs` registration,
`web.config` settings). Each one duplicates a page in the xStatic wiki, which is kept up to date with the code and
published at https://mulliman.github.io/xStatic-for-Umbraco/. Sam wants the section to point at those docs, not copy
them (29 November 2026), and xStatic shouldn't read as archived.

## Scope

- Rewrite `/software/xstatic-for-umbraco/` as one page with these sections:
  - what xStatic is, with buttons to the Umbraco Marketplace, NuGet and GitHub
  - "Is xStatic for you?" (Sam's six reasons, refreshed)
  - get started
  - deploy it anywhere
  - ready for AI
  - extend it
  - upgrades and help
  - a milestone timeline, linking to the version history
  - every article tagged `xstatic`
  - a closing "Give it a go!"
  Each card links to the matching wiki page.
- Delete the 16 docs pages and `/xstatic14/`. 301 each docs URL to its wiki page, and `/xstatic14/` to
  `/articles/xstatic-14-get-started/`, which has the same video.
- Tag the six untagged xStatic articles `xstatic`, and point their links to the old docs pages at the wiki.
- Small block additions: an optional `logo` on `hero`, `moreCtas` on `intro`, an `xstatic` page theme, and more
  room above a subheading inside a section.
- Replace the xStatic docs examples on the page structures style guide with the XPEDITE docs pages.
- Note the change in `_docs/decisions.md`.

## Acceptance criteria

- [x] No page on the site duplicates a wiki page.
- [x] Every old xStatic docs URL and `/xstatic14/` resolves in one hop (`pnpm test`).
- [x] Every xStatic article is listed on the page.
- [x] `pnpm verify` passes.

## Out of scope

- Archiving, unarchiving or adding version notes to articles (Sam: keep them as they are for now).
- The AIdvent drafts. They appear on the page once they're published with the `xstatic` tag.

## Notes

The wiki lists the pages these redirects point at in `Tools/Wiki/CONTENT-PLAN.md` ("Pages other sites link to"), so
they don't get renamed. The page has no versions table, so a new xStatic release needs no change here; add a
timeline item for a new major.
