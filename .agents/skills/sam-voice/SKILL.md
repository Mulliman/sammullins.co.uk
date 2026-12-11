---
name: sam-voice
description: Write or edit any words that go out under Sam's name (articles, notes, software pages, the CV, posts, PR copy for the site) so they sound like Sam, using the voice guide at _docs/voice.md and what the AIdvent drafts taught us. Use whenever drafting, rewriting, tightening or checking prose for sammullins.co.uk, or when Sam asks "does this sound like me". Pairs with sam-article-style (structure) and sam-thumbnail (cover).
---

# sam-voice

How to sound like Sam. The rules live in one place, [`_docs/voice.md`](../../../_docs/voice.md). This skill says how to use them; it never restates them, so there is only ever one voice to follow. If `voice.md` is missing, stop and say so. Don't rebuild the voice from memory.

## Before writing

1. **Read `_docs/voice.md` in full**, not only the Essentials. Section 6 ("Learned from the AIdvent drafts") and Section 7 ("Confirmed and refined from Week 1 published pages") hold the corrections Sam made most often and what actually shipped, and they outrank anything older that they disagree with.
2. **Read the source in Sam's own words.** In the content repo that's the `## Sam's direction` section and the "Sam's answers" (often dictated) in `piece.md`. Otherwise it's whatever Sam gave you. Direction beats the brief, the research and your own view.
3. **Read two of the newest published articles** in `src/content/articles/` to hear the current register. The AIdvent 2026 articles are `authorship: sam-ai` because AI drafted them, but Sam directed, edited, and approved each one; read those for the current 2026 register, and pair them with a 2021 to 2022 `authorship: sam` piece only when checking the baseline tone.

## While writing

- **Keep Sam's phrases.** Dictated answers carry his voice ("just from me being a cheapskate", "It was just hard work", "the simplest tool for the job"). Tidy the grammar, but keep the phrase. If a sentence of his does the job, use it rather than paraphrasing it into something smoother and blander.
- **Show judgement, not tools.** The reader is a technical person deciding whether Sam knows what he is doing. Say what he decided, why, what broke and what came out of it. Competence shows; it is never claimed.
- **Keep the candid admissions.** Don't polish out why a project sat untouched, what he avoided using, or what he hasn't timed ("I haven't timed it", "may only backport it to 17 if someone asks"). That honesty is what separates Sam's writing from overly disciplined AI prose.
- **Scope every claim to its evidence.** Use the narrower true sentence ("most days", "two of the 22") rather than the wider one that sounds better ("every day", "all"). If you can't back it, use a `[placeholder]` and a question for Sam, never a guess.
- **Name, link and explain once.** Every tool or product gets a link and a one-clause explanation the first time it appears. In a series, link the day that covers it rather than explaining it again.
- **Oxford comma and semicolons.** Use the Oxford comma in lists of three or more, and reach for semicolons or colons instead of dashes. Switch from "I" (what Sam built) to "you" for practical advice and takeaways.
- **Humour is subtle, and references count.** Sam's humour is dry. He likes a quiet nod to a song, a film, a metaphor, or a well-known standard, carried through a title and its section headings using a `Hook: plain gloss` colon pattern ("Don't start now: fixing the process before diving into the release", "Born healthy: the version I built by hand"), so readers who miss the joke still skim cleanly. In the prose, keep to one aside, use his own line if he gave one, and don't write gags for him. See the guide's sections on humour and Week 1 headings, and `sam-article-style` for titles.

## After writing: the self-check

Run these on the finished text, then fix what they find:

1. **Dashes:** `grep -n -e '—' -e '–' <file>` finds em and en dashes (it works in Git Bash on Windows, where `grep -P` doesn't). There must be none in prose, the front matter `title` included (quoted code excerpts that display the guide itself are the only exception).
2. **Banned words (and variants):** search for every word in the guide's Don't list, item 2, including inflections and unhyphenated forms (such as `"game changer"` as well as `"game-changing"`).
3. **The rest of the guide's Do and Don't lists:** British spelling in prose (flag `"data center"` while ignoring YAML fields like `align: "center"`), Oxford comma in lists of three or more, "we" only for a named team or explicit group, default to zero exclamation marks in body text (at most one), an opening without throat-clearing, and a close with one step (or the outcome when steps are already inline) and no recap.
4. **The guide's Sections 6 and 7** ("Learned from the AIdvent drafts" and "Confirmed and refined from Week 1 published pages"), line by line.
5. **Numbers and dates:** every number, date and version traces to Sam or to a source you can name, and no exact day-and-month date is left in prose (`grep -n -iE "[0-9]{1,2}(st|nd|rd|th)? (jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)" <file>`); loosen any you find to a month or a relative time.
6. **The cold read:** read it once as a stranger. Mark any sentence that could have been written by someone who wasn't there, and replace it with the first-hand detail or cut it.

In the content repo, the deeper checks are skills of their own: `voice-check` for the rules, `ai-slop-check` for prose that reads as AI-written, and `peer-review` for a second model. Use them before a piece goes to Sam. Don't re-implement them here.

## Questions for Sam

Sam has under half an hour per piece. Put every question for him at the top of the PR body or of `piece.md`'s `missing:` list as one short numbered list, each answerable in a line. Don't bury questions in the text.

## Authorship

If you wrote or rewrote the words, the page is `authorship: sam-ai`. Only Sam sets `sam`.
