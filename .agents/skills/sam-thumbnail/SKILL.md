---
name: sam-thumbnail
description: Make the cover image (thumbnail) for an article or note on sammullins.co.uk. Either a topical cover designed for that article (its pun, its central object, its moment) as HTML and SVG, or a plain title card from the site theme. Both are rendered with real fonts and checked against the crops used by Open Graph, LinkedIn, Bluesky, X and square previews. Use when an article needs a cover, a social share image or a "thumbnail", when an AIdvent door needs its picture, or when Sam has an idea for one ("pun it with…"). Never lets an image model draw text.
---

# sam-thumbnail

Makes `cover` for an article. The site uses it on cards (16:9), behind an advent door, and as the `og:image` (resized to 1200px wide, then cropped by each platform). One master has to survive all of them, and the same script renders and checks both kinds of cover.

## The rules

1. **Text is real type.** Every word is live text in a real font file, set by the browser: Figtree and Atkinson Hyperlegible Next from `public/fonts` by default. An image model never draws letters, not even "just the title".
2. **Everything that matters sits in the safe zone.** The script checks every element that holds text, plus any art marked `data-safe`, and fails if one leaves its zone.
3. **The cover says what the article says.** A pun or a picture can be playful, but the claim has to be true of the piece.
4. **Sam sees the guides before it ships.** Show him `guides.png` and the cover (in chat, or in the PR body).

## Two kinds of cover

- **Topical (preferred when there's a hook).** A one-off design built from the article: a pun on its title or its key line, the one object the story turns on (the cassette, the scales, the dog bowl, the GPU loudspeaker), or its moment (a release tag, a door opening). Written as an HTML fragment with inline SVG art. Live Week 1 examples in `scripts/thumbnail/designs/`: Day 2's blue cassette single sleeve (`one-issue-is-all-it-takes`), Day 3's balanced brass scales (`claude-architect-foundations-vs-professional`), Day 4's dog bowl (`dogfood-your-own-styles`), Day 5's plastered logo (`curing-the-imposter-syndrome`), Day 6's GPU drawn as a loudspeaker (`quiet-local-ai-gpu`), and Day 7's orange cloud (`xstatic-cloudflare-deployers`).
- **Title card (the fallback).** The site's own look: a kicker, the title, the logo and a quiet logo watermark, coloured by the theme. Use it when the piece has no visual hook, for a note, or when time is short.

## Crops and safe zones

The master is **2400 × 1350 (16:9)**. Platforms crop from the centre:

| Crop   | Size from the master                            | Used by                                                 |
| ------ | ----------------------------------------------- | ------------------------------------------------------- |
| 16:9   | the whole image                                 | site cards, the advent door (ticket 1501)               |
| 1.91:1 | 2400 × 1257 (about 46px off the top and bottom) | Open Graph, LinkedIn, Facebook, Bluesky, Slack, Discord |
| 2:1    | 2400 × 1200 (75px off the top and bottom)       | X large card                                            |
| 1:1    | 1350 × 1350 (525px off each side)               | WhatsApp, iMessage and other small previews             |

Two safe zones follow from that:

- **`--layout centre` (default):** text stays inside the square crop, 60px in, and inside the 2:1 crop, 120px in. It survives every crop.
- **`--layout wide`:** text may use the full 2:1 width, 120px in, and the square crop will cut it. Use it only for long titles, and tell Sam.

The outer bands (left and right of the square) are free for art that can be lost: atmosphere, reflections, a second object. Keep the idea itself in the middle.

## Procedure: a topical cover

1. **Find the hook.** Read the article (or `draft.md` and `## Sam's direction` in the content repo). If Sam has suggested a pun or an idea, start there. Otherwise write **three one-line concepts**, each pairing a hook (a pun, an object or a moment) with a visual treatment (a neon sign, a blueprint, a terminal, a sticky note, an Excalidraw sketch, a record sleeve, a sign on a door…), and let Sam pick one before you build. Skip this step only when Sam has already chosen.
2. **References to songs, films and people.** A pun on a title or a famous line is fine ("One issue is all it takes"). Beyond that:
   - no likeness of a real person;
   - no copy of a specific artwork, sleeve or poster;
   - no logos or trademarks;
   - no lyrics beyond the punned phrase.

   The cover must still make sense to someone who doesn't get the reference.

3. **Build the design** as an HTML fragment: a `<style>` block followed by the markup. The script supplies the fonts, a reset, the theme tokens and these variables:
   - `--safe-x`, `--safe-y`, `--safe-w`, `--safe-h` (the chosen layout's zone);
   - `--square-x`, `--square-y`, `--square-w`, `--square-h`;
   - `--cover-w`, `--cover-h`.

   Position text with them, not with magic numbers.
   - **Text:** live HTML or SVG `<text>`, in Figtree or Atkinson by default. Another font is allowed only if it's openly licensed (OFL), its `.woff2` sits next to the design and is loaded with `@font-face` from that local file, and the PR names it and its licence.
   - **Art:** inline SVG drawn by you (glyphs, shapes, glow filters, gradients), a local picture next to the design (a screenshot, Sam's photo, or an image-model picture with no text in it, as in "Pictures" below), or both.
   - **Colour:** the design is a picture, so it may use its own palette, like a project screenshot keeps its colours. Text must stay readable at phone size (aim for at least 4.5:1 against what is behind it), and the cover should sit happily next to the site's monochrome cards.
   - **Mark art that has to survive:** `data-safe` (the chosen zone) or `data-safe="square"`.
   - **Local only:** any network request is blocked and fails the render.

4. **Render:**

   ```bash
   node scripts/thumbnail/render.mjs --slug <slug> --design path/to/cover.html [--scheme dark] [--layout centre|wide]
   ```

5. **Look, then iterate.** Open `guides.png` and the three crops. Check the JSON `text` list: it should hold every word on the cover and nothing else. Two or three passes are normal; show Sam the one you'd pick.
6. **Keep the design.** Once Sam approves it, commit the fragment (and any local art or font) with the article's content PR at `scripts/thumbnail/designs/<slug>/cover.html`, so the cover can be re-rendered and the next agent can learn from it. Until then, keep it outside the repo or in `.thumbnails/`.
   Before pushing the cover to an open content PR, check `gh pr view <n> --json autoMergeRequest,state`. If auto-merge is on, run `gh pr merge <n> --disable-auto` first and tell Sam; if the PR has merged, open a new PR. A push after auto-merge is on can miss the merge: #119's cover was left behind and went in #121.

## Procedure: a title card

1. **Words:** the title, or a shorter form of 70 characters or fewer that says nothing the article doesn't, plus an optional kicker such as `AIdvent 2026 · Day 3`. Theme: the page's `theme` (AIdvent days use `christmas`), scheme `light` unless the background is dark.
2. **Optional background,** behind a scrim of the theme background (`--scrim`, default 80): a real screenshot or photo first, or an image-model picture (see "Pictures").
3. **Render:**

   ```bash
   node scripts/thumbnail/render.mjs --slug <slug> --title "<title>" \
     [--kicker "AIdvent 2026 · Day 3"] [--theme christmas] [--scheme light|dark] \
     [--layout centre|wide] [--background path/to/picture.png] [--scrim 80] [--mark watermark|none] [--no-logo]
   ```

   The title sizes itself (at most three lines). `ok: false` lists the problems. Fix them by shortening the title, switching layout or dropping the kicker; never by editing the script's geometry.

## Pictures from an image model

Only ever **Nano Banana, through an Antigravity agent**. Antigravity has a built-in `image-generator` subagent with a `generate_image` tool, signed in through Antigravity itself, so no API key is needed. Don't use OpenArt, ComfyUI, other image models or API keys, even if they're available.

1. **Ask Sam first** whether this cover wants a generated picture at all. Use one only when SVG, a screenshot or his own photo won't do, usually for atmosphere: a backdrop, a texture, a scene for the outer bands.
2. **Delegate it** with `delegate_task` to provider `antigravity` (a fast model such as `gemini-3.8-flash`, `thought_level: low`). Never shell out to the `agy` CLI. The task says:
   - use the built-in `image-generator` subagent's `generate_image` tool, with `AspectRatio: "16:9"`;
   - the prompt, which must end with "Absolutely no text, letters, numbers, signs, logos or UI anywhere.";
   - copy the result to an absolute path outside the repo (the scratchpad or `.thumbnails/<slug>/`) and report the original path;
   - no scripts, HTTP calls or API keys if the tool is missing: report it and stop.

   `ImagePaths` can take an earlier picture for an edit ("same wall, cooler light").

3. **Check what comes back.**
   - It is a **JPEG, about 1376 × 768**, whatever the filename says, so name it `.jpg`.
   - It's half the master's width, so use it as a background, behind a scrim, blurred, or in the outer bands. Never put it where sharp detail matters.
   - Look at it yourself, and regenerate or drop anything with letter-like marks, a recognisable person, a logo or a copied artwork.
4. **Use it** as `--background` for a title card, or as a local `<img>` or CSS `background` next to the design.
5. **In the PR**, say "Background picture made with Nano Banana (Antigravity)" and give the prompt.

## Both kinds: finish

1. **Convert and place it.** Run the `next` command the script printed (`node scripts/media/add.mjs .thumbnails/<slug>/cover.png --to <slug>`), then set:

   ```yaml
   cover:
     src: ~/assets/media/<slug>/cover.avif
     alt: '<every word on the cover, in reading order>. <one clause on the picture, if it carries meaning>'
   ```

   For example: `'xstatic: one issue is all it takes, AIdvent 2026 Day 2, styled as a blue cassette single sleeve with a pull-request icon on the spine and 546 tests on the flap.'`

2. **In the PR:** attach or describe `guides.png`, list the alt text under "Alt text for approval" as `add-images` does, name any extra font with its licence, and say whether an image model was used.
3. **AIdvent social frame (for LinkedIn).** For any AIdvent article (`advent.day` set), also render the `1080 × 1080` square AIdvent-framed image for native LinkedIn uploads:

   ```bash
   pnpm thumbnail:social --slug <slug> [--with-title]
   ```

   Pass `--with-title` when the cover art uses a thematic hook rather than the full article title (for example, Day 2's cassette cover); omit it when the cover already displays the full title. Output lands at `.thumbnails/<slug>/social.png` (git-ignored, ready for Sam to attach to the LinkedIn post).

4. **Social video (for LinkedIn, when Sam asks for one).** A 1080 × 1080 MP4 of about 15 to 20 seconds: the title card with the header emblem, one quick card per numbered section heading, then `social.png` to finish, with a soft rising chime on each card. It needs ffmpeg on `PATH`:

   ```bash
   node scripts/thumbnail/social-video.mjs --slug <slug>
   ```

   The title, day and headings come from the article's front matter (the numbered `intro` blocks). For an article without them, pass `--heading "<text>"` once per card. It renders `social.png` first if it is missing. Output lands at `.thumbnails/<slug>/social.mp4`. `--card-secs`, `--title-secs` and `--outro-secs` change the pacing, `--accent` the colour, and `--no-audio` drops the chimes.

   **Phone screen recording demos (`--clip` mode):** pass `--clip <recording.mp4>` (with repeatable `--segment "<start>-<end>[@<speed>][:<label>]"` or `--segments <file.json>`) or `--clip <config.json>` to composite trimmed video segments beside the step-label panel inside a rounded phone bezel, between the title card and `social.png` outro:

   ```bash
   node scripts/thumbnail/social-video.mjs --slug <slug> --clip demo.mp4 \
     --segment "0-6@2:Snap the shelf" --segment "7-15@2.5:Review matches" --max-secs 18
   ```

   `--max-secs` speeds segments up proportionally when needed to stay under a target duration. Crossfades run in `gbrp` before the final `yuv420p` H.264 `+faststart` encode so sliding edges stay clean. Copy both files to `~/Pictures/AIdvent/day<N>-social.{png,mp4}` before the worktree goes.

## Not this skill

- In-article images and diagrams: `sam-article-style` and `add-images`.
- The site-wide default social card (`og-default.png`): the brand kit (`pnpm brand:kit`).
