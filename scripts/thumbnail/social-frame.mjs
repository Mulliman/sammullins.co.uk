#!/usr/bin/env node
// Renders a LinkedIn-ready AIdvent social frame around an article's thumbnail:
// AIdvent wordmark at the top, the article thumbnail in a thick white frame in the middle,
// and the day number over the pine forest at the bottom.
//
// Usage:
//   node scripts/thumbnail/social-frame.mjs --slug <slug> [--day <1-24>]
//     [--title "<text>" | --with-title] [--thumbnail <path>] [--ratio square|portrait] [--out .thumbnails]
//
// If --day is omitted, it is read from `advent.day` in the article's front matter.
// Pass --title "<text>" (or --with-title to read `title` from front matter) to show the article title below the frame.
// If --thumbnail is omitted, it resolves src/assets/media/<slug>/cover.{avif,png,jpg,jpeg,webp}.
// Writes .thumbnails/<slug>/social.png (1080x1080 for square, 1080x1350 for portrait).

import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { chromium } from 'playwright';
import sharp from 'sharp';
import { articlePath } from '../article-path.mjs';

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');

const { values: args } = parseArgs({
  options: {
    slug: { type: 'string' },
    day: { type: 'string' },
    title: { type: 'string' },
    'with-title': { type: 'boolean', default: false },
    thumbnail: { type: 'string' },
    ratio: { type: 'string', default: 'square' },
    out: { type: 'string', default: '.thumbnails' },
  },
});

function fail(message) {
  console.error(`social-frame: ${message}`);
  process.exit(1);
}

if (!args.slug || !/^[a-z0-9-]+$/.test(args.slug)) {
  fail('--slug is required (lowercase letters, digits, hyphens)');
}
if (!['square', 'portrait'].includes(args.ratio)) {
  fail('--ratio must be square or portrait');
}

// Resolve day number (and optional title) from article front matter when needed.
const articleFile = articlePath(REPO, args.slug);
const frontMatter = articleFile
  ? (readFileSync(articleFile, 'utf8').match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? '')
  : '';

let dayNum = args.day !== undefined ? Number(args.day) : undefined;
if (dayNum === undefined) {
  const dayMatch = frontMatter.match(/^\s*day:\s*(\d+)\s*$/m);
  if (dayMatch) dayNum = Number(dayMatch[1]);
}
if (!Number.isInteger(dayNum) || dayNum < 1 || dayNum > 24) {
  fail('--day must be an integer from 1 to 24 (or set advent.day in the article front matter)');
}

let captionTitle = args.title?.trim() || '';
if (!captionTitle && args['with-title']) {
  const titleMatch = frontMatter.match(/^title:\s*(?:"([^"]+)"|'([^']+)'|(.+))\s*$/m);
  captionTitle = (titleMatch?.[1] ?? titleMatch?.[2] ?? titleMatch?.[3] ?? '').trim();
}
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Resolve thumbnail path: explicit --thumbnail or default src/assets/media/<slug>/cover.{avif,png,jpg,jpeg,webp}.
let thumbPath = args.thumbnail ? resolve(args.thumbnail) : undefined;
if (!thumbPath) {
  for (const ext of ['avif', 'png', 'jpg', 'jpeg', 'webp']) {
    const candidate = join(REPO, 'src', 'assets', 'media', args.slug, `cover.${ext}`);
    if (existsSync(candidate)) {
      thumbPath = candidate;
      break;
    }
  }
}
if (!thumbPath || !existsSync(thumbPath)) {
  fail(`no thumbnail found for slug "${args.slug}" (pass --thumbnail <path>)`);
}

const W = 1080;
const H = args.ratio === 'portrait' ? 1350 : 1080;

const fileUrl = (p) => pathToFileURL(p).href;
const font = (file) => fileUrl(join(REPO, 'public', 'fonts', file));

const wordmarkSvg = readFileSync(join(REPO, 'src', 'assets', 'media', 'aidvent-2026', 'aidvent-title.svg'), 'utf8');
const themeCss = [
  readFileSync(join(REPO, 'src', 'styles', 'themes', 'default.css'), 'utf8'),
  readFileSync(join(REPO, 'src', 'styles', 'themes', 'christmas.css'), 'utf8'),
].join('\n');

const thumbPng = await sharp(thumbPath).png().toBuffer();
const thumbDataUri = `data:image/png;base64,${thumbPng.toString('base64')}`;

const html = `<!doctype html>
<html lang="en-GB" data-page-theme="christmas">
  <head>
    <meta charset="utf-8" />
    <style>
      @font-face {
        font-family: 'Figtree';
        src: url('${font('figtree-latin-wght-normal.woff2')}') format('woff2');
        font-weight: 300 900;
        font-style: normal;
      }
      @font-face {
        font-family: 'Atkinson Hyperlegible Next';
        src: url('${font('atkinson-hyperlegible-next-latin-wght-normal.woff2')}') format('woff2');
        font-weight: 400 700;
        font-style: normal;
      }
      ${themeCss}
      * { box-sizing: border-box; margin: 0; padding: 0; }
      html, body {
        width: ${W}px;
        height: ${H}px;
        overflow: hidden;
        font-family: 'Figtree', system-ui, sans-serif;
      }
      .canvas {
        position: relative;
        width: ${W}px;
        height: ${H}px;
        background: var(--color-advent-sky);
        padding: ${captionTitle ? '36px 56px 40px' : '46px 56px 52px'};
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: space-between;
        overflow: hidden;
      }
      .snow {
        position: absolute;
        inset: 0;
        background-image:
          radial-gradient(circle at 9% 14%, var(--color-advent-snow) 0 3px, transparent 4.5px),
          radial-gradient(circle at 22% 28%, var(--color-advent-snow) 0 2px, transparent 3.5px),
          radial-gradient(circle at 38% 10%, var(--color-advent-snow) 0 3.5px, transparent 5px),
          radial-gradient(circle at 64% 12%, var(--color-advent-snow) 0 2.5px, transparent 4px),
          radial-gradient(circle at 82% 20%, var(--color-advent-snow) 0 3.5px, transparent 5px),
          radial-gradient(circle at 91% 11%, var(--color-advent-snow) 0 2px, transparent 3.5px),
          radial-gradient(circle at 12% 72%, var(--color-advent-snow) 0 3px, transparent 4.5px),
          radial-gradient(circle at 89% 68%, var(--color-advent-snow) 0 3px, transparent 4.5px);
        opacity: 0.72;
        pointer-events: none;
      }
      .forest {
        position: absolute;
        inset: auto 0 0;
        width: 100%;
        height: 280px;
        pointer-events: none;
      }
      .pines-1 { fill: var(--color-advent-pine-1); }
      .pines-2 { fill: var(--color-advent-pine-2); }
      .pines-3 { fill: var(--color-advent-pine-3); }
      .wordmark {
        position: relative;
        z-index: 2;
        width: ${captionTitle ? '330px' : '390px'};
      }
      .wordmark svg {
        display: block;
        width: 100%;
        height: auto;
      }
      .frame {
        position: relative;
        z-index: 2;
        width: 100%;
        padding: 12px;
        background: #fffdf8;
        border-radius: 16px;
        box-shadow: 0 24px 60px rgb(0 0 0 / 0.7);
      }
      .thumb-img {
        display: block;
        width: 100%;
        aspect-ratio: 16 / 9;
        object-fit: cover;
        border-radius: 8px;
      }
      .caption {
        position: relative;
        z-index: 2;
        max-width: 920px;
        text-align: center;
        font-family: 'Figtree', sans-serif;
        font-weight: 700;
        font-size: 34px;
        line-height: 1.2;
        color: var(--color-advent-heading);
        text-wrap: balance;
        text-shadow: 0 2px 16px rgb(0 0 0 / 0.85);
      }
      .footer {
        position: relative;
        z-index: 2;
        display: flex;
        align-items: center;
        gap: 18px;
        padding: 12px 28px;
        border-radius: 999px;
        background: rgb(6 20 14 / 0.78);
        border: 1.5px solid rgb(248 229 173 / 0.45);
      }
      .day {
        font-family: 'Figtree', sans-serif;
        font-weight: 800;
        font-size: 38px;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        color: var(--color-advent-accent);
        line-height: 1;
      }
      .of {
        font-family: 'Atkinson Hyperlegible Next', sans-serif;
        font-weight: 600;
        font-size: 22px;
        letter-spacing: 0.06em;
        text-transform: uppercase;
        color: var(--color-advent-sub);
        line-height: 1;
      }
    </style>
  </head>
  <body>
    <div class="canvas">
      <div class="snow"></div>
      <svg class="forest" viewBox="0 0 1080 280" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
        <path class="pines-1" d="M-30 250L55 85L140 250ZM95 250L185 55L275 250ZM225 250L315 95L405 250ZM355 250L445 50L535 250ZM485 250L575 95L665 250ZM615 250L705 60L795 250ZM745 250L835 90L925 250ZM875 250L965 55L1055 250ZM990 250L1070 85L1150 250ZM0 240H1080V280H0Z"/>
        <path class="pines-2" d="M10 265L90 125L170 265ZM140 265L225 110L310 265ZM275 265L360 135L445 265ZM410 265L495 115L580 265ZM545 265L630 130L715 265ZM680 265L765 108L850 265ZM815 265L900 130L985 265ZM945 265L1030 112L1115 265ZM0 258H1080V280H0Z"/>
        <path class="pines-3" d="M-15 280L60 170L135 280ZM120 280L200 155L280 280ZM265 280L345 175L425 280ZM410 280L490 160L570 280ZM555 280L635 172L715 280ZM700 280L780 155L860 280ZM845 280L925 175L1005 280ZM975 280L1055 162L1135 280ZM0 272H1080V280H0Z"/>
      </svg>
      <div class="wordmark">${wordmarkSvg}</div>
      <div class="frame"><img class="thumb-img" src="${thumbDataUri}" alt="" /></div>
      ${captionTitle ? `<p class="caption">${esc(captionTitle)}</p>` : ''}
      <div class="footer">
        <span class="day">Day ${dayNum}</span>
        <span class="of">of 24</span>
      </div>
    </div>
  </body>
</html>`;

const outDir = resolve(REPO, args.out, args.slug);
mkdirSync(outDir, { recursive: true });

const htmlFile = join(outDir, '_social.html');
writeFileSync(htmlFile, html, 'utf8');

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
const page = await context.newPage();

const outPath = join(outDir, 'social.png');
try {
  await page.goto(fileUrl(htmlFile), { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: outPath, type: 'png' });
} finally {
  await browser.close();
  rmSync(htmlFile, { force: true });
}

console.log(JSON.stringify({ slug: args.slug, day: dayNum, ratio: args.ratio, width: W, height: H, output: outPath }));
