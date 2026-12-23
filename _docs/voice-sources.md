# Voice guide sources

Analysed for [voice.md](voice.md) (initial pass: ticket 1001; AIdvent Week 1 pass: 6 December 2026). Paths are relative to `src/content/`.

## Written sources

### AIdvent 2026 Week 1 articles (7 files, 1 to 7 December 2026)

Actual site pages (`authorship: sam-ai`, directed, edited, and approved by Sam), not the draft Markdown files in the content repo. Days 1 to 6 were read from `main`; Day 7 was read from PR #131 (`content/xstatic-cloudflare-deployers`).

- `articles/constraints-stop-slop.md` (Day 1, 2026-12-01)
- `articles/one-issue-is-all-it-takes.md` (Day 2, 2026-12-02)
- `articles/claude-architect-foundations-vs-professional.md` (Day 3, 2026-12-03)
- `articles/dogfood-your-own-styles.md` (Day 4, 2026-12-04)
- `articles/curing-the-imposter-syndrome.md` (Day 5, 2026-12-05)
- `articles/quiet-local-ai-gpu.md` (Day 6, 2026-12-06)
- `articles/xstatic-cloudflare-deployers.md` (Day 7, 2026-12-07)

### Legacy articles (8 files, 2021 to 2022)

The ticket mentions 9 legacy articles. The repo holds 8 article files in `articles/`, and all 8 were read.

- `articles/5-cool-things-i-used-to-build-panocapture-and-postcapture.md`
- `articles/5-cool-things-i-used-to-build-the-imposter.md`
- `articles/5-cool-things-i-used-to-build-xstatic.md`
- `articles/what-s-new-in-xstatic-2.md`
- `articles/what-s-new-in-xstatic-3.md`
- `articles/xstatic-adds-git-and-ftp-support.md`
- `articles/xstatic-v1-with-wildcard-asset-paths.md`
- `articles/xstatic-wins-an-umbraco-package-award.md`

### Top-level software pages (8 files)

Only the top-level product pages were read. Nested docs under `software/xstatic-for-umbraco/` and `software/xpedite-for-umbraco/` were out of scope.

- `software/is-baby-in-a-book.md`
- `software/panocapture.md`
- `software/postcapture.md`
- `software/sage-of-empires.md`
- `software/the-imposter.md`
- `software/umbracofolio.md`
- `software/xpedite-for-umbraco.md`
- `software/xstatic-for-umbraco.md`

### Pages (2 files)

Re-checked in December 2026 after the symmetry redesign, home page copy pass, and CCAR-P update.

- `pages/home.md`
- `pages/cv.md`

### Photography album intros (8 files)

Read for tone only. Photo captions were not treated as prose.

- `albums/reptiles.md`
- `albums/star-wars-day.md`
- `albums/around-the-disney-world.md`
- `albums/art-of-animation.md`
- `albums/disney-in-the-dark.md`
- `albums/festival-of-fantasy.md`
- `albums/kingfishers-in-winter.md`
- `albums/los-picos-piscinas-y-puertos-de-espana.md`

### Checks run

- **Initial pass (2021 to 2022 corpus):** a grep of `src/content` for em and en dashes found one occurrence, in `software/xstatic-for-umbraco/deploying-using-git.md`, which is outside the top-level set. A grep of the articles for "we" and British and American spellings is reflected in the British spelling section of `voice.md`.
- **AIdvent Week 1 pass (6 December 2026, 7 articles):**
  - **Dashes:** zero em or en dashes in prose across all 7 articles (the one `—` in `articles/constraints-stop-slop.md` sits inside a literal `code` excerpt quoting `_docs/voice.md`).
  - **Semicolons:** 33 across the 7 pages, doing the clause-joining work dashes would otherwise do.
  - **Word counts:** 521 to 1,475 prose words (median 1,089), and 928 to 1,565 total words including structured block text (median 1,299).
  - **Exclamation marks:** 1 in running body text (`10 Umbraco versions!` in `articles/constraints-stop-slop.md`) and 1 in a section heading (`Oh no! The generic page looked better` in `articles/dogfood-your-own-styles.md`).
  - **Leaks caught in published pages:** `"data center"` in `articles/quiet-local-ai-gpu.md` (American spelling; YAML `align: "center"` in Day 3 is schema syntax, not prose) and `"game changer"` in `articles/dogfood-your-own-styles.md` (unhyphenated noun form of banned `"game-changing"`).
  - **Bottom of page and body media:** 0 of 7 articles use a manual `cards` block (the `AdventHub` band now surfaces related AIdvent articles automatically); 5 of 7 end with a top-level `intro` CTA band, 1 wraps it in a `section`, and 1 (`articles/quiet-local-ai-gpu.md`) ends on a prose outcome section because its actionable `steps` are already inline. Only 2 of 7 use body screenshots or diagrams (`dogfood-your-own-styles.md` and `curing-the-imposter-syndrome.md`); the rest rely on structured blocks (`figures`, `indexList`, `steps`, `code` excerpts, and `split` comparisons).

## YouTube

- Channel URL tried: https://www.youtube.com/@sam_mullins
- Status: not reachable for this run. The request redirected to Google's cookie consent page (`consent.youtube.com`). I did not follow the redirect or accept consent, so the channel's video list and About text were not read.
- A web search for "@sam_mullins YouTube channel" returned a channel at `youtube.com/channel/UCiyENpA3eWxskgaU1vMpqxQ` named "Sam Mullins", but the results did not connect it to this handle. Other results belonged to different people with the same name (a Toronto comedian, a home-services business owner, a museum director). None of them were used.
- Instead, the four videos linked from Sam's own site were checked with public oEmbed metadata (title and author name only). Each author is "Sam Mullins":
  - https://www.youtube.com/watch?v=LwaZ4JD5AeU: "PanoCapture - Capture One Installation And How To Use" (embedded in `software/panocapture.md`)
  - https://www.youtube.com/watch?v=AW3xLKlumw8: "PostCapture -  Run process on image" (embedded in `software/postcapture.md`)
  - https://youtu.be/mb-dPQU-3Tc: "TagCapture proof of concept - Machine learning based image tagging" (linked from `articles/5-cool-things-i-used-to-build-panocapture-and-postcapture.md`)
  - https://www.youtube.com/watch?v=uSQ823rxnVc: "XPEDITE for Umbraco - Create headless sites FAST! How to install and get started." (embedded in `software/xpedite-for-umbraco.md`)
- Tone notes from those titles: plain, product-first titles with a hyphen separator, and the occasional capitalised "FAST!" that matches the XPEDITE page copy.
- No video files, captions or transcripts were downloaded or stored.
- Until someone does a transcript pass, articles should say the guide comes from Sam's old articles and software pages, not his videos.
