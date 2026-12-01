---
id: "1505"
title: "Code excerpts: say when a snippet is part of a bigger file, and link to the whole file"
epic: Campaigns
status: done
priority: p1
size: XS
owner: agent
depends_on: []
---

## Why

Sam, reviewing AIdvent day 1 on 1 December 2026: the `code` block quoting four lines of `_docs/voice.md` hints that this is the whole guide, when the file is far bigger. The full file doesn't belong in the page, but the component should make it clear there's more and link to the source on GitHub.

## Scope

- `code` gains `excerpt` (optional boolean) and `source` (a URL).
- `excerpt` ends the code with a muted ellipsis line (not copied by the Copy button). Either one adds a foot under the code, styled like the top bar: "An excerpt" on the left, and a link on the right, "Read the full voice.md on GitHub" (or "View the file on GitHub" when it isn't an excerpt).
- The Agent view's Markdown says the same under the fenced code.
- Documented in `_docs/content-model.md`, with an example on `/style-guide/components/`, and in `sam-article-style`.

## Acceptance criteria

- [x] A `code` block with neither field renders as before.
- [x] Day 1's two code blocks are marked as excerpts and link to their files on GitHub (`?plain=1`, the raw source).
- [x] `pnpm verify --quick` passes, apart from the cross-spawn audit advisory that fails on every branch (1 December 2026).
