---
name: linkedin-carousel
description: Create a brand-matched LinkedIn Document carousel PDF (1080x1080 square slides) and link-free companion post for a sammullins.co.uk article. Uses the site's real fonts (Figtree and Atkinson Hyperlegible Next), theme tokens (default.css), and brand SVGs. Use whenever Sam wants a LinkedIn carousel, PDF slides, or a native link-free LinkedIn version of an article.
---

# linkedin-carousel

Turns an article on `sammullins.co.uk` into a native LinkedIn Document carousel (`1080 × 1080` multi-page PDF) plus a link-free post that follows the site's visual brand and LinkedIn's feed mechanics.

## Why this exists

Posting bare article links or repeating the same framed cover card trains a feed to scroll past. A native PDF carousel builds dwell time, breaks banner blindness, and lets readers get the full takeaway on LinkedIn without leaving the app.

## LinkedIn post rules (follow every time)

1. **No outbound link** in the post body or first comment unless Sam specifically asks for one. Curious readers can find `www.sammullins.co.uk` on his profile / Featured section.
2. **Stand alone inside 3,000 characters.** LinkedIn posts cap at 3,000 characters. Either put a slightly simplified full version of the article in the post text (~2,500–2,850 chars) or pair a tighter 4–6 line hook with the slides.
3. **Write for discussion, not just education.** End the post (and the last slide) with a genuine question Sam wants to hear answers to, and remind him to post when he has an hour or two to answer early replies.
4. **Honest British English.** Follow `AGENTS.md` voice rules: British `-ise` spellings, zero em dashes (`—`) or en dashes as punctuation, Oxford commas, sentence case, zero hype words, zero emojis.

## Brand design rules

`scripts/thumbnail/carousel.mjs` enforces Sam's brand automatically using `src/styles/themes/default.css`, `public/fonts/` (`Figtree` + `Atkinson Hyperlegible Next`), and `src/assets/brand/` (`mark.svg`, `logo-horizontal.svg`):

- **Default surface rhythm:** `inverse` (`#1c1c1c`) cover slide → alternating `light` (`#ffffff`) and `muted` (`#f2f2f2`) content slides, ending on `muted` (or `light`).
- **Accent:** brand orange (`--brand-orange` / `--color-link` / `--color-link-inverse`) only — never generic LinkedIn blue or rainbow palettes.
- **Keep each slide scannable on a phone:** 4–6 slides total, short headings, `**bold**` emphasis for key phrases, and `\n` where a manual break prevents an orphaned word.

## Slide spec format (JSON)

Write a temporary JSON spec (e.g., in `.thumbnails/<slug>/spec.json` or scratch) with `slides` using any mix of these five layouts:

- **`cover`:** `kicker`, `heading` (supports `**bold**` and `\n`), optional `sub`, optional `bars` (array of 0–100 numbers for a subtle trend strip), `cta`.
- **`stats`:** `kicker`, `heading`, `items: [{ value, title, text, accent? }]` (3 rows max), optional `footnote`, `cta`.
- **`points`:** `kicker`, `heading`, `items: [{ title, body, accent? }]` (3 cards max), `cta`.
- **`steps`:** `kicker`, `heading`, `items: [{ title, body }]` (3–5 numbered items), `cta`.
- **`compare`:** `kicker`, `heading`, `left: { label, title, body }`, `right: { label, title, body }`, optional `prompt` (discussion question box), `cta`.

Each slide accepts an optional `surface`: `"light" | "muted" | "inverse"`.

## Procedure

1. **Draft the slide spec** from the published/draft article (aim for 4–6 slides).
2. **Render the PDF and slide PNGs:**
   ```bash
   node scripts/thumbnail/carousel.mjs --slug <slug> --spec path/to/spec.json \
     [--copy-to ~/Pictures/AIdvent/day<N>-carousel.pdf]
   ```
   The script writes `.thumbnails/<slug>/carousel.pdf` and `slide-1.png` … `slide-N.png`, blocks external network calls, verifies both local fonts loaded, and fails if any slide overflows `1080 × 1080`.
3. **Inspect every `slide-*.png`** visually before showing Sam. Fix any orphaned words, cramped cards, or awkward wraps and re-render.
4. **Write the companion post text** in `sammullins-content/posts/<slug>/linkedin.md` (verify character count stays safely under 3,000 characters).
5. **Show Sam the slide previews and upload steps:**
   - On LinkedIn: **Start a post** → **`+` (More)** → **Add a document** (not Image) → select the PDF → set a clean Document title → paste the link-free post text.
