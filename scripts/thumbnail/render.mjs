#!/usr/bin/env node
// Renders an article thumbnail (the `cover`) as HTML in Chromium, with real fonts, then checks it against the
// social-share crops. Used by the sam-thumbnail skill (ticket 1006).
//
// Two modes:
//   card    (default) a title card from the site's theme: kicker, title, logo, optional background picture.
//   design  (--design <file.html>) a bespoke, topical cover written for one article: an HTML fragment with
//           its own <style>, inline SVG art and real text. The script supplies the fonts, the theme tokens,
//           the safe-zone variables and every check, so a one-off design gets the same guarantees as a card.
//
// Text is always real type in a real font file, never drawn by an image model. Pictures (a photo, a
// screenshot, or an image-model background with no text in it) are allowed as art.
//
// Usage:
//   node scripts/thumbnail/render.mjs --slug <slug> --title "<title>" [--kicker "<line above>"]
//     [--theme default|christmas|...] [--scheme light|dark] [--layout centre|wide]
//     [--background <image>] [--scrim 0-100] [--mark watermark|none] [--no-logo] [--out .thumbnails]
//   node scripts/thumbnail/render.mjs --slug <slug> --design <file.html> [--theme …] [--scheme …] [--layout …]
//
// In a design, every element holding text is checked against the safe zone automatically; mark art that must
// survive the crops too with data-safe, and data-safe="square" holds it to the square crop whatever the layout. The safe zones are
// available as CSS variables: --safe-x, --safe-y, --safe-w, --safe-h (the chosen layout) and --square-x,
// --square-y, --square-w, --square-h. Local files only: any http(s) request is blocked and reported.
//
// Writes .thumbnails/<slug>/ (git-ignored):
//   cover.png        2400 x 1350 (16:9), the master to hand to scripts/media/add.mjs
//   guides.png       the cover with every crop and safe zone drawn on it
//   crop-og.png      1200 x 630  (1.91:1: Open Graph, LinkedIn, Facebook, Bluesky, Slack)
//   crop-x.png       1200 x 600  (2:1: X large card)
//   crop-square.png  1080 x 1080 (1:1: WhatsApp, iMessage, small previews)
// and prints one JSON line, including the text it found. Exit code 1 if a font failed to load, a file was
// fetched from the network, there is no real text, or checked text leaves its safe zone.

import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { chromium } from 'playwright';
import sharp from 'sharp';

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');

const { values: args } = parseArgs({
  options: {
    slug: { type: 'string' },
    title: { type: 'string' },
    kicker: { type: 'string', default: '' },
    design: { type: 'string' },
    theme: { type: 'string', default: 'default' },
    scheme: { type: 'string', default: 'light' },
    layout: { type: 'string', default: 'centre' },
    background: { type: 'string' },
    scrim: { type: 'string', default: '80' },
    mark: { type: 'string', default: 'watermark' },
    'no-logo': { type: 'boolean', default: false },
    out: { type: 'string', default: '.thumbnails' },
  },
});

function fail(message) {
  console.error(`thumbnail: ${message}`);
  process.exit(1);
}

const design = args.design ? resolve(args.design) : undefined;
if (!args.slug || !/^[a-z0-9-]+$/.test(args.slug)) fail('--slug is required (lowercase letters, digits, hyphens)');
if (!design && !args.title) fail('--title is required (or pass --design <file.html>)');
if (design && !existsSync(design)) fail(`no design at ${design}`);
if (!['light', 'dark'].includes(args.scheme)) fail('--scheme must be light or dark');
if (!['centre', 'wide'].includes(args.layout)) fail('--layout must be centre or wide');
if (!['watermark', 'none'].includes(args.mark)) fail('--mark must be watermark or none');
const scrim = Number(args.scrim);
if (!Number.isFinite(scrim) || scrim < 0 || scrim > 100) fail('--scrim must be 0 to 100');

const themeFile = join(REPO, 'src', 'styles', 'themes', `${args.theme}.css`);
if (!existsSync(themeFile)) fail(`no theme at src/styles/themes/${args.theme}.css`);
const background = args.background ? resolve(args.background) : undefined;
if (background && !existsSync(background)) fail(`no background image at ${background}`);

/* ------------------------------------------------------------------ */
/* Geometry: one 16:9 master, cropped from the centre by each platform */
/* ------------------------------------------------------------------ */

const W = 2400;
const H = 1350;
const centred = (w, h) => ({
  x: Math.round((W - w) / 2),
  y: Math.round((H - h) / 2),
  w: Math.round(w),
  h: Math.round(h),
});
const CROPS = {
  card: { ...centred(W, H), out: null, label: '16:9 card, advent door' },
  og: { ...centred(W, W / 1.91), out: [1200, 630], label: '1.91:1 Open Graph, LinkedIn, Bluesky' },
  x: { ...centred(W, W / 2), out: [1200, 600], label: '2:1 X' },
  square: { ...centred(H, H), out: [1080, 1080], label: '1:1 square previews' },
};
const inset = (r, m) => ({ x: r.x + m, y: r.y + m, w: r.w - 2 * m, h: r.h - 2 * m });
// Text must survive the tightest crop it is meant for, with a margin for rounded corners and UI overlays.
const SAFE = {
  wide: inset(CROPS.x, 120), // all the landscape crops; the square crop may cut it
  square: { ...inset(CROPS.square, 60), y: inset(CROPS.x, 120).y, h: inset(CROPS.x, 120).h }, // every crop
};
const textSafe = args.layout === 'centre' ? SAFE.square : SAFE.wide;

/* ------------------------------------------------------------------ */
/* Template                                                            */
/* ------------------------------------------------------------------ */

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const fileUrl = (p) => pathToFileURL(p).href;
const font = (file) => fileUrl(join(REPO, 'public', 'fonts', file));
// The brand SVGs carry a black fill for standalone use; here the theme tokens colour them.
const svg = (name) =>
  readFileSync(join(REPO, 'src', 'assets', 'brand', `${name}.svg`), 'utf8')
    .replace(/\sfill="[^"]*"/g, '')
    .replace(/\srole="img"/, ' aria-hidden="true"');

const css = [readFileSync(join(REPO, 'src', 'styles', 'themes', 'default.css'), 'utf8')];
if (args.theme !== 'default') css.push(readFileSync(themeFile, 'utf8'));
const px = (r, prefix) =>
  `--${prefix}-x: ${r.x}px; --${prefix}-y: ${r.y}px; --${prefix}-w: ${r.w}px; --${prefix}-h: ${r.h}px;`;

const cardCss = `
  .bg { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
  .scrim { position: absolute; inset: 0; background: color-mix(in srgb, var(--color-bg) ${scrim}%, transparent); }
  .watermark { position: absolute; left: 50%; top: 50%; width: ${Math.round(H * 1.5)}px; transform: translate(-50%, -50%); }
  .watermark svg { width: 100%; height: auto; display: block; fill: var(--color-bg-muted); }
  .stack {
    position: absolute; left: var(--safe-x); top: var(--safe-y); width: var(--safe-w); height: var(--safe-h);
    display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 48px; text-align: center;
  }
  .kicker {
    font-family: 'Atkinson Hyperlegible Next'; font-weight: 700; font-size: 48px; letter-spacing: 0.06em;
    text-transform: uppercase; color: var(--color-link);
  }
  .title {
    font-family: 'Figtree'; font-weight: 600; line-height: 1.08; letter-spacing: -0.01em; color: var(--color-text-strong);
    text-wrap: balance; overflow-wrap: break-word; max-width: 100%;
  }
  .logo svg { height: 64px; width: auto; display: block; fill: var(--color-heading); }`;

const cardBody = `
${background ? `<img class="bg" src="${fileUrl(background)}" alt=""><div class="scrim"></div>` : ''}
${args.mark === 'watermark' ? `<div class="watermark">${svg('mark')}</div>` : ''}
<div class="stack" data-fit>
  ${args.kicker ? `<p class="kicker">${esc(args.kicker ?? '')}</p>` : ''}
  <h1 class="title">${esc(args.title ?? '')}</h1>
  ${args['no-logo'] ? '' : `<div class="logo" data-safe>${svg('logo-horizontal')}</div>`}
</div>`;

// A design is a fragment, but a whole page pasted in by mistake should still work: keep only its body.
const designBody = design
  ? readFileSync(design, 'utf8')
      .replace(/^[\s\S]*<body[^>]*>/i, '')
      .replace(/<\/body>[\s\S]*$/i, '')
  : '';

const html = `<!doctype html>
<html lang="en-GB" data-theme="${args.scheme}"${args.theme === 'default' ? '' : ` data-page-theme="${esc(args.theme)}"`}>
<head>
<meta charset="utf-8">
<style>
@font-face { font-family: 'Figtree'; src: url('${font('figtree-latin-wght-normal.woff2')}') format('woff2'); font-weight: 300 900; }
@font-face { font-family: 'Figtree'; src: url('${font('figtree-latin-wght-italic.woff2')}') format('woff2'); font-weight: 300 900; font-style: italic; }
@font-face { font-family: 'Atkinson Hyperlegible Next'; src: url('${font('atkinson-hyperlegible-next-latin-wght-normal.woff2')}') format('woff2'); font-weight: 200 800; }
@font-face { font-family: 'Atkinson Hyperlegible Next'; src: url('${font('atkinson-hyperlegible-next-latin-wght-italic.woff2')}') format('woff2'); font-weight: 200 800; font-style: italic; }
${css.join('\n')}
@layer thumbnail {
  * { box-sizing: border-box; margin: 0; }
  :root { ${px(textSafe, 'safe')} ${px(SAFE.square, 'square')} --cover-w: ${W}px; --cover-h: ${H}px; }
  html, body { width: ${W}px; height: ${H}px; overflow: hidden; }
  body { position: relative; background: var(--color-bg); color: var(--color-text-strong); font-family: 'Figtree'; }
  ${design ? '' : cardCss}
}
</style>
</head>
<body>
${design ? designBody : cardBody}
</body>
</html>`;

const outDir = resolve(args.out, args.slug);
mkdirSync(outDir, { recursive: true });
// The page sits beside the design, so a design's relative paths (art, fonts) resolve from its own folder.
const htmlPath = design ? join(dirname(design), `.render-${args.slug}.html`) : join(outDir, 'thumbnail.html');
writeFileSync(htmlPath, html);

/* ------------------------------------------------------------------ */
/* Render                                                              */
/* ------------------------------------------------------------------ */

const blocked = [];
const browser = await chromium.launch();
let report;
try {
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  await page.route('**/*', (route) => {
    const url = route.request().url();
    if (url.startsWith('file:') || url.startsWith('data:')) return route.continue();
    blocked.push(url);
    return route.abort();
  });
  await page.goto(fileUrl(htmlPath));
  report = await page.evaluate(async () => {
    // Load every declared face, used or not, so a broken font file can't hide behind a fallback.
    await Promise.allSettled([...document.fonts].map((f) => f.load()));
    await document.fonts.ready;
    const fonts = [...document.fonts].map((f) => ({ family: f.family, style: f.style, status: f.status }));

    // Fit a card title: the largest size, at most three lines, that keeps the whole stack inside its box.
    const stack = document.querySelector('[data-fit]');
    const title = document.querySelector('.title');
    let size = null;
    let lines = null;
    if (stack && title) {
      const count = () => Math.round(title.getBoundingClientRect().height / (size * 1.08));
      for (size = 168; size >= 72; size -= 4) {
        title.style.fontSize = `${size}px`;
        if (count() <= 3 && stack.scrollHeight <= stack.clientHeight && title.scrollWidth <= stack.clientWidth) break;
      }
      if (size < 72) size = 72; // nothing fitted: report the smallest size actually set
      lines = count();
    }

    const rect = (r) => ({ x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) });
    // Text is measured by its ink (a range around its contents), art by its box.
    const measure = (el) => {
      const hasText = el.textContent.trim().length > 0 && !el.querySelector('svg, img');
      if (!hasText) return rect(el.getBoundingClientRect());
      const range = document.createRange();
      range.selectNodeContents(el);
      return rect(range.getBoundingClientRect());
    };
    // Every element that holds text of its own is checked, so no line can slip past by being unmarked; data-safe
    // adds art. An element inside one already checked is skipped (its parent's box covers it).
    const ownsText = (el) =>
      [...el.childNodes].some((n) => n.nodeType === Node.TEXT_NODE && n.textContent.trim()) &&
      !el.closest('style, script, svg defs');
    const candidates = [...document.body.querySelectorAll('*')].filter(
      (el) => el.matches('.title, .kicker, [data-safe]') || ownsText(el),
    );
    const checked = candidates
      .filter((el) => !candidates.some((other) => other !== el && other.contains(el)))
      .map((el) => ({
        name: el.className.baseVal ?? el.className ?? el.tagName.toLowerCase(),
        zone: el.dataset.safe === 'square' ? 'square' : 'layout',
        text: el.textContent.replace(/\s+/g, ' ').trim(),
        box: measure(el),
      }));
    return { fonts, titleSize: size, titleLines: lines, checked };
  });
  await page.screenshot({ path: join(outDir, 'cover.png'), clip: { x: 0, y: 0, width: W, height: H } });
} finally {
  await browser.close();
  if (design) rmSync(htmlPath, { force: true }); // leave nothing beside the design
}

/* ------------------------------------------------------------------ */
/* Checks, crops and the guides overlay                                */
/* ------------------------------------------------------------------ */

const problems = [];
for (const f of report.fonts) if (f.status !== 'loaded') problems.push(`font ${f.family} (${f.style}) did not load`);
for (const url of blocked) problems.push(`blocked a network request (designs must be local): ${url}`);
if (!report.checked.some((c) => c.text))
  problems.push('no real text found: every word on a cover must be live text in a font');
const inside = (b, r) => b.x >= r.x && b.y >= r.y && b.x + b.w <= r.x + r.w && b.y + b.h <= r.y + r.h;
for (const c of report.checked) {
  const zone = c.zone === 'square' ? SAFE.square : textSafe;
  const zoneName = c.zone === 'square' || args.layout === 'centre' ? 'square' : 'wide';
  if (c.box.w && !inside(c.box, zone)) problems.push(`${c.text || c.name} leaves the ${zoneName} safe zone`);
}
if (report.titleSize !== null && report.titleSize <= 72)
  problems.push('the title only fits at the smallest size; shorten it or use --layout wide');

const cover = join(outDir, 'cover.png');
const crops = {};
for (const [name, c] of Object.entries(CROPS)) {
  if (!c.out) continue;
  const file = join(outDir, `crop-${name}.png`);
  await sharp(cover)
    .extract({ left: c.x, top: c.y, width: c.w, height: c.h })
    .resize(c.out[0], c.out[1])
    .png()
    .toFile(file);
  crops[name] = file;
}

// Guide colours are fixed review colours on a private preview, not site colours, so they live here.
const rect = (r, stroke, dash, label) =>
  `<rect x="${r.x + 3}" y="${r.y + 3}" width="${r.w - 6}" height="${r.h - 6}" fill="none" stroke="${stroke}" stroke-width="6" stroke-dasharray="${dash}"/>` +
  `<text x="${r.x + 24}" y="${label.startsWith('2:1') ? r.y + r.h - 24 : r.y + 52}" font-family="sans-serif" font-size="32" font-weight="700" fill="${stroke}">${esc(label)}</text>`;
const guides = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  ${rect(CROPS.og, '#00a3ff', '0', CROPS.og.label)}
  ${rect(CROPS.x, '#ff8a00', '28 14', CROPS.x.label)}
  ${rect(CROPS.square, '#e100ff', '0', CROPS.square.label)}
  ${rect(textSafe, '#00c853', '10 10', `text safe (${args.layout})`)}
  ${report.checked
    .map(
      ({ box: b }) =>
        `<rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" fill="none" stroke="#ff1744" stroke-width="3"/>`,
    )
    .join('')}
</svg>`;
await sharp(cover)
  .composite([{ input: Buffer.from(guides) }])
  .png()
  .toFile(join(outDir, 'guides.png'));

console.log(
  JSON.stringify({
    ok: problems.length === 0,
    problems,
    mode: design ? 'design' : 'card',
    text: report.checked.filter((c) => c.text).map((c) => c.text),
    cover,
    guides: join(outDir, 'guides.png'),
    crops,
    titleSize: report.titleSize,
    titleLines: report.titleLines,
    next: `node scripts/media/add.mjs ${join(args.out, args.slug, 'cover.png')} --to ${args.slug}`,
  }),
);
process.exit(problems.length === 0 ? 0 : 1);
