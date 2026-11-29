---
id: "604"
title: Allow redirects to https pages on other sites
epic: URLs & redirects
status: done
priority: p1
size: S
owner: agent
depends_on: ["602"]
---

## Why

The xStatic section is being cut down to one landing page that signposts the xStatic docs at
`https://mulliman.github.io/xStatic-for-Umbraco/`. The 16 outdated xStatic docs pages under
`/software/xstatic-for-umbraco/` will 301 to their wiki pages. The build already accepts external targets
(`integrations/site-files.mjs` only checks targets that start with `/`), but the legacy URL test counted them as
broken.

## Scope

- `tests/helpers.mjs`: `resolve()` treats an `https://` redirect target as a resolved redirect.
- `tests/redirect-targets.test.mjs`: covers that, and fails if a target in `redirects.json` is neither a site path
  nor an `https://` URL.

## Acceptance criteria

- [x] An `https://` target resolves as a 301, not a 404.
- [x] An internal target that doesn't exist is still broken.
- [x] Targets other than `/…` and `https://…` fail `pnpm test`.

## Out of scope

- The xStatic redirects and the new landing page themselves (content, tier 2).
- Checking that an external page exists. This build can't see it; the xStatic wiki keeps its page names stable.
