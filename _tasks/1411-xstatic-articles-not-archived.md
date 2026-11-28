---
id: "1411"
title: "xStatic articles and the xStatic 14 page out of the archive"
epic: Site-wide design
status: done
priority: p1
size: S
owner: agent
depends_on: ["1404"]
---

## Why

Sam (28 November 2026): "xstatic shouldn't be archived". Ticket 1404 took the product and its docs out of the archive; the xStatic articles and `/xstatic14/` were still archived.

## Scope

- `archived: false` on every article about xStatic (`src/content/articles/*xstatic*.md`, including the package award and "5 cool things" pieces) and on `src/content/pages/xstatic14.md`.
- The PanoCapture/PostCapture and Imposter "5 cool things" articles only mention xStatic in their related links, so they stay as they are.

## Acceptance criteria

- [x] No xStatic article or page shows the "From the archive" banner, and they list with current articles, not on `/archive/`.
- [x] `pnpm verify` passes.
