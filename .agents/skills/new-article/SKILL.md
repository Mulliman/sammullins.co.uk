---
name: new-article
description: Draft a new article for sammullins.co.uk from bullet points, a transcript or chat-history excerpts, in Sam's voice, as src/content/articles/<folder>/<slug>.md, then open a PR. Use when Sam asks for a new article or blog post. Never merges.
---

# new-article

Turns source material into one article file, on its own branch, with a PR for Sam to review and merge. Sam always merges. Never merge, never enable auto-merge.

## Reference

- Schema and every field: `_docs/content-model.md` (source of truth: `src/content.config.ts`).
- Block fields and examples, generated from the schema: `../_shared/block-catalogue.md`.
- Voice: the `sam-voice` skill, which reads `_docs/voice.md`. If the guide is missing, say so in the PR body and draft from the Voice section of `AGENTS.md`.
- Shape, components, figures and length: the `sam-article-style` skill. The cover image: the `sam-thumbnail` skill.
- Example structure: `/style-guide/page-structures/#article` (block order and front matter), with the example file `src/content/articles/examples/page-structure-example-article.md`.
- Repo rules: `AGENTS.md`.

## Preconditions

1. Working tree is clean (`git status --porcelain` is empty). If not, stop and report.
2. The input is one of: bullet points, a transcript, or chat-history excerpts. Note which one in the PR body.
3. Sam has said what the article is about, or the input makes it clear. If the input has no clear subject, stop and report instead of guessing.
4. `gh auth status` succeeds, so `gh pr create` will work.

## Procedure

1. **Decide the slug.** Lowercase, hyphenated, from the title. It becomes the URL: `/articles/<slug>/`. Check that no `<slug>.md` exists in any folder under `src/content/articles/`. If one does, stop. Then pick the folder: folders are only for tidiness and never change the URL. Use the one that fits (`aidvent-2026/`, `xstatic/`), or none.
2. **Create the branch.** `git switch -c content/<slug>`.
3. **Read the sources.** Follow `sam-voice` ("Before writing") and `sam-article-style`, then read two of the newest published articles in `src/content/articles/` (including recent Sam-edited AIdvent articles) for current tone and structure.
4. **Write the front matter.** Required: `title`, `description` (1 to 200 characters), `date` (quoted, `"YYYY-MM-DD"`, today unless Sam gives one), `authorship`. Optional: `tags`, `cover`, `kind` (leave as `article`). For an Umbraco or xStatic piece, only suggest adding `fyi` to its tags if the wider Umbraco community would be interested: a technique, lesson, or story other Umbraco developers can use. Leave it off product announcements, release notes, and version updates. `fyi` puts the article in the Umbraco feed, so it goes to UMB.FYI, the Umbraco Discord bot, and the community blog directory. Ask Sam before adding it; never add it by default.
   - `authorship: sam-ai` if you drafted the words. `authorship: sam` only if Sam wrote the words verbatim, which is rare for this skill. When unsure, use `sam-ai`.
   - Set `archived: false` for new work.
5. **Blocks.** Follow "The default article" and "Sections" in `sam-article-style` unless Sam asks otherwise:
   - `hero` with `variant: plain`, `heading` (the title) and `subheading` (the description). It becomes the dark article header.
   - The text in `section` blocks that alternate `default` and `muted`. Each one opens with an `intro` heading, then `prose` and visual components. There's no `body` block and no Markdown body.
   - A `cards` block of related reading is optional for standalone articles and omitted on AIdvent articles (where `AdventHub` surfaces related articles automatically). Where used, link only pages that exist (check the path under `src/content/`); `href` values are site paths with trailing slashes, for example `/software/the-imposter/`.
   - A top-level closing `intro` (alternating `surface:`) with a short lead line and one or two CTA buttons (no heading needed; see `sam-article-style`). Omit it when actionable `steps` already live inline and the final section closes cleanly on the outcome.
   - Use only blocks and fields from the catalogue. If the piece wants a component that doesn't exist, suggest it in the PR.
6. **Write the text** in the `prose` blocks. Plain, specific, first person, British English. Show what was built and what went wrong. Use `###` for subheadings (the section's `intro` heading is the h2), one or two per section, and at most three paragraphs under each. No raw HTML (it is escaped). No inline `style`. Link external sites with full URLs.
7. **Images.** Choose figures with `sam-article-style` and make the cover with `sam-thumbnail`. If the article needs images, use the `add-images` skill first, then reference them as `~/assets/media/<folder>/<name>.avif` (`~/` is `src/`, so it works from any folder).
8. **Validate locally.** Run the `sam-voice` self-check on the text, then `pnpm check`. Fix any schema error by changing the file, not the schema.
9. **Run the gates.** `pnpm check && pnpm build && pnpm test`. The build takes several minutes. If a gate fails, fix the content and rerun. Do not disable a check.
10. **Commit.** Stage only the files you changed (`git add src/content/articles/<folder>/<slug>.md` and any new media). Message: `content: add article <slug>`. End the body with a `Co-Authored-By:` trailer naming the agent and model that did the work.
11. **Push and open the PR.** `git push -u origin content/<slug>`, then `gh pr create --title "content: add article <slug>"` with a body containing:
    - the URL the article will have,
    - `authorship` and why,
    - the input type (bullets, transcript, chat),
    - a checklist of the gates you ran and their result,
    - any open questions for Sam,
    - the footer line `🤖 Generated with [Claude Code](https://claude.com/claude-code)`.
    - for an article that must go live on a set day, `Merge after: YYYY-MM-DD [HH:MM]` (Europe/London; date-only means 00:01). A future front matter `date:` holds it too.
      Do not pass `--auto`, do not run `gh pr merge`, even when Sam has added `sam-approved` or the PR is scheduled: the hold only works if GitHub enforces `Merge policy` (`pnpm merge-gate`), and enabling auto-merge is Sam's call.
    - If Sam has enabled auto-merge and you must push again (a cover, a fix), run `gh pr merge --disable-auto` first and tell him: a push after auto-merge is on can miss the merge, as #119's cover did.
12. **Stop.** Report the PR URL. Sam reviews and merges.

## Outputs

- `src/content/articles/<folder>/<slug>.md` (new file, plus any media files it references).
- Branch `content/<slug>` pushed to origin.
- An open PR against `main`, not merged.
