---
id: "1001"
title: Voice guide from articles + YouTube
epic: AI authoring
status: in-progress
priority: p0
size: M
owner: agent
depends_on: ["503"]
---

## Why

AI-drafted content should still sound like Sam (decisions: *Voice*).

## Scope

- Analyse the 9 legacy articles (post-migration Markdown) and transcripts from the **@sam_mullins** YouTube channel. Use auto-captions and fetch only public videos. Store transcripts outside the repo or in a git-ignored folder; quote sparingly.
- Produce `_docs/voice.md`:
  - tone, sentence length, humour, British spelling, recurring structures (e.g. "5 cool things…")
  - words and phrases Sam uses and avoids
  - 3 short before/after examples
- Adapt it for the 2027 AI focus without losing recognisability.
- Summarise the essentials (≤ 40 lines) into the AGENTS.md voice section and link to the full guide.

## Acceptance criteria

- [ ] Sam reads it and confirms it sounds like him.
- [ ] A blind test: an AI-drafted paragraph using the guide, which Sam judges "close enough to edit, not rewrite".

## Update (29 November 2026)

Section 6 of `voice.md`, "Learned from the AIdvent drafts", adds what writing 26 pieces with Sam showed: his direction, his dictated answers, his notes on the first drafts, and the findings that kept coming up in the reviews. Three of those lines went into the Essentials and the AGENTS.md Voice section. YouTube is still unread (see section 6, "Open"). The acceptance criteria above are unchanged; both still need Sam.
