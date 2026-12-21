---
id: "1506"
title: "Reject unknown keys in cardItem (and block) Zod schemas"
epic: Tooling
status: ready
priority: p2
size: XS
owner: agent
depends_on: []
---

## Why

While drafting AIdvent Day 21 (`scanning-books-from-a-photo`), a `cards` item used `description:` instead of `text:`. Because Zod strips unknown keys by default, `pnpm check` passed silently and the rendered cards showed bare floating titles with no descriptions.

## Scope

- Switch `cardItem` (and optionally other content block objects in `src/content.config.ts`) to `z.strictObject(...)` after confirming no existing content uses extra keys.
- Ensure `pnpm check` and `pnpm test` fail clearly with the offending field name when an unknown key is passed.

## Acceptance criteria

- [ ] `cardItem` rejects unknown keys (e.g. `description:`) during `pnpm check`.
- [ ] All existing content under `src/content/` passes `pnpm check` and `pnpm test`.
- [ ] A unit test in `tests/` verifies an unknown key on `cardItem` fails schema validation.
