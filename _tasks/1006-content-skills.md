---
id: "1006"
title: "Skills: sam-voice, sam-article-style, sam-thumbnail"
epic: AI authoring
status: in-progress
priority: p1
size: M
owner: agent
depends_on: ["1001", "1002"]
---

## Why

Articles now get drafted in two places: straight into this repo with `new-article`, or in the private content repo and handed over with `publish-to-site`. Either way, three things have to come out the same. The words have to sound like Sam, the piece has to be shaped like his articles, and it needs a cover that holds up on every social share. Until now the voice lived only in `_docs/voice.md`, the article shape was spread across the example page and the symmetry rules, and covers had no process at all. The AIdvent pieces need covers for the calendar doors and the LinkedIn posts.

Only this repo can do the layout work, because it holds the components, the schema and the build. So all three skills live here.

## Scope

- `.agents/skills/sam-voice/SKILL.md`: how to use `_docs/voice.md` (read it, keep Sam's own phrases, scope claims, self-check, put questions for Sam up front). It points to the guide and never restates it (content repo decision, 10 November 2026).
- `.agents/skills/sam-article-style/SKILL.md`: length, the default block order, body anatomy (headings name decisions, not products), which component to use and when, and how figures, screenshots and diagrams are chosen and cropped.
- `.agents/skills/sam-thumbnail/SKILL.md` and `scripts/thumbnail/render.mjs`: a 2400 × 1350 cover rendered with Playwright, either a topical design written for the article (an HTML fragment with SVG art; approved designs are kept in `scripts/thumbnail/designs/<slug>/`) or a title card from an HTML template. It uses the real site fonts and the theme tokens, and can sit over an optional background picture (which may come from an image model, never with text). It checks the text against the 1.91:1, 2:1 and 1:1 crops and writes a guides overlay and crop previews to the git-ignored `.thumbnails/`.
- `new-article` and `new-note` point to the three skills.
- The learnings from the AIdvent reviews go into `_docs/voice.md` in a separate tier 2 PR under ticket 1001, not here.

## Acceptance criteria

- [x] `node scripts/skills/sync.mjs --check` passes with the three new skills.
- [x] `render.mjs` renders title cards (centre and wide) and a topical design with real fonts, exits 0 with `ok: true`, and exits 1 when any text leaves the safe zone, a font fails to load, a design fetches from the network, or there is no real text.
- [x] No colour literal in the template outside the guide overlay (the overlay is a private preview, never published).
- [ ] Sam reads the three skills and says they match how he wants articles to look and sound.
- [ ] One real AIdvent cover made with `sam-thumbnail` and approved by Sam.

## Out of scope

- A user-level shim so the skills load when a session opens in `C:\Projects\sammullins` (as `site-pm-pass` does). That lives outside the repo.
- Changing the content repo's skills or `images.md` template to plan covers.
