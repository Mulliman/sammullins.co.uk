#!/usr/bin/env node
// Renders a short square LinkedIn video for an article: a title card, one quick card per numbered
// section heading, then the AIdvent social frame (social.png) to finish. Soft chimes rise in pitch on
// each card. Built first by hand for AIdvent Days 17 and 18.
//
// Usage:
//   node scripts/thumbnail/social-video.mjs --slug <slug>
//     [--day <1-24>] [--title "<text>"] [--heading "<text>" ...] [--emblem <png|avif|svg>]
//     [--accent <css colour>] [--title-secs 3.2] [--card-secs 1.8] [--outro-secs 4.2]
//     [--no-audio] [--keep-frames] [--out .thumbnails]
//
// Defaults come from the article's front matter: `title`, `advent.day`, and the headings of the
// numbered `intro` blocks (number: N, heading: "..."). Pass --heading once per card to override them.
// The emblem defaults to .thumbnails/<slug>/<slug>-emblem.png, then src/assets/media/<slug>/header-emblem.*.
// The outro is .thumbnails/<slug>/social.png; if it is missing, social-frame.mjs renders it first.
// Needs ffmpeg on PATH. Writes .thumbnails/<slug>/social.mp4 (1080 x 1080, H.264 and AAC, 30 fps).
//
// Crossfades run in gbrp and convert to yuv420p only at the end: fading in yuv420p leaves a green
// fringe on the sliding edge.

import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { chromium } from 'playwright';
import sharp from 'sharp';
import { articlePath } from '../article-path.mjs';

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const SIZE = 1080;
const FPS = 30;
const XFADE = 0.4;

const { values: args } = parseArgs({
  options: {
    slug: { type: 'string' },
    day: { type: 'string' },
    title: { type: 'string' },
    heading: { type: 'string', multiple: true },
    emblem: { type: 'string' },
    accent: { type: 'string', default: '#8fe6d4' },
    'title-secs': { type: 'string', default: '3.2' },
    'card-secs': { type: 'string', default: '1.8' },
    'outro-secs': { type: 'string', default: '4.2' },
    'no-audio': { type: 'boolean', default: false },
    'keep-frames': { type: 'boolean', default: false },
    out: { type: 'string', default: '.thumbnails' },
  },
});

function fail(message) {
  console.error(`social-video: ${message}`);
  process.exit(1);
}

if (!args.slug || !/^[a-z0-9-]+$/.test(args.slug)) fail('--slug is required (lowercase letters, digits, hyphens)');

const seconds = (name) => {
  const n = Number(args[name]);
  if (!Number.isFinite(n) || n <= XFADE) fail(`--${name} must be a number above ${XFADE}`);
  return n;
};
const titleSecs = seconds('title-secs');
const cardSecs = seconds('card-secs');
const outroSecs = seconds('outro-secs');

if (spawnSync('ffmpeg', ['-version'], { stdio: 'ignore' }).status !== 0) fail('ffmpeg is not on PATH');

// Front matter: title, advent day, numbered intro headings.
const articleFile = articlePath(REPO, args.slug);
const frontMatter = articleFile
  ? (readFileSync(articleFile, 'utf8').match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? '')
  : '';
const unquote = (m) => (m?.[1] ?? m?.[2] ?? m?.[3] ?? '').trim();

const title = args.title?.trim() || unquote(frontMatter.match(/^title:\s*(?:"([^"]+)"|'([^']+)'|(.+))\s*$/m));
if (!title) fail('no title (pass --title or add the article)');

let day = args.day !== undefined ? Number(args.day) : Number(frontMatter.match(/^\s*day:\s*(\d+)\s*$/m)?.[1]);
if (!Number.isInteger(day) || day < 1 || day > 24) day = undefined;

let headings = args.heading?.map((h) => h.trim()).filter(Boolean) ?? [];
if (headings.length === 0) {
  const re = /^\s*number:\s*(\d+)\s*\r?\n\s*heading:\s*(?:"([^"]+)"|'([^']+)'|(.+))\s*$/gm;
  headings = [...frontMatter.matchAll(re)]
    .map((m) => ({ n: Number(m[1]), text: unquote(m.slice(1)) }))
    .sort((a, b) => a.n - b.n)
    .map((h) => h.text.replace(/'/g, '’'));
}
if (headings.length === 0) fail('no numbered intro headings found (pass --heading once per card)');

const outDir = resolve(REPO, args.out, args.slug);
const framesDir = join(outDir, '_video');
mkdirSync(framesDir, { recursive: true });

// Outro: the AIdvent social frame.
const outroPath = join(outDir, 'social.png');
if (!existsSync(outroPath)) {
  const extra = args.day ? ['--day', args.day] : [];
  const r = spawnSync(
    process.execPath,
    [join(REPO, 'scripts', 'thumbnail', 'social-frame.mjs'), '--slug', args.slug, '--out', args.out, ...extra],
    { stdio: 'inherit' },
  );
  if (r.status !== 0 || !existsSync(outroPath)) fail('could not render social.png (run pnpm thumbnail:social first)');
}

// Emblem for the title card, as a data URI so the page needs no file access beyond fonts.
let emblemPath = args.emblem ? resolve(args.emblem) : undefined;
if (!emblemPath) {
  const candidates = [
    join(outDir, `${args.slug}-emblem.png`),
    ...['png', 'avif', 'webp', 'svg'].map((ext) =>
      join(REPO, 'src', 'assets', 'media', args.slug, `header-emblem.${ext}`),
    ),
  ];
  emblemPath = candidates.find((p) => existsSync(p));
}
if (args.emblem && !existsSync(emblemPath)) fail(`emblem not found: ${args.emblem}`);
let emblemUri = '';
if (emblemPath) {
  const buf = extname(emblemPath) === '.svg' ? readFileSync(emblemPath) : await sharp(emblemPath).png().toBuffer();
  emblemUri = `data:image/${extname(emblemPath) === '.svg' ? 'svg+xml' : 'png'};base64,${buf.toString('base64')}`;
}

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const font = pathToFileURL(join(REPO, 'public', 'fonts', 'figtree-latin-wght-normal.woff2')).href;
const kicker = day ? `AIdvent 2026 · Day ${day}` : '';
const css = `@font-face{font-family:Figtree;src:url('${font}') format('woff2');font-weight:300 900}
*{margin:0;box-sizing:border-box}
body{width:${SIZE}px;height:${SIZE}px;overflow:hidden;font-family:Figtree,sans-serif;color:#fff;text-align:center;
  background:radial-gradient(ellipse at 50% 80%,#17284a 0%,#0e1a33 55%,#070c18 100%);
  display:flex;flex-direction:column;align-items:center;justify-content:center;padding:0 90px}
.k{font-size:30px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:${args.accent}}
.t{font-size:${title.length > 60 ? 80 : 92}px;font-weight:800;letter-spacing:-.03em;line-height:1.02;margin-top:22px;text-wrap:balance}
.top{position:absolute;top:80px;left:90px;right:90px;font-size:26px;text-wrap:balance}
.n{width:150px;height:150px;border-radius:50%;background:${args.accent};color:#0e1a33;font-size:96px;font-weight:800;display:flex;align-items:center;justify-content:center}
.h{font-size:84px;font-weight:800;letter-spacing:-.025em;line-height:1.06;margin-top:44px;text-wrap:balance}
.dots{position:absolute;bottom:90px;display:flex;gap:18px}
.d{width:18px;height:18px;border-radius:50%;background:#2c3d63}.d.on{background:${args.accent}}
img{width:720px;max-height:420px;object-fit:contain;margin-top:40px}`;

const cards = [
  `${kicker ? `<div class="k">${esc(kicker)}</div>` : ''}<div class="t">${esc(title)}</div>${emblemUri ? `<img src="${emblemUri}" alt="">` : ''}`,
  ...headings.map(
    (h, i) =>
      `<div class="k top">${esc(title)}</div><div class="n">${i + 1}</div><div class="h">${esc(h)}</div>` +
      `<div class="dots">${headings.map((_, j) => `<div class="d${j <= i ? ' on' : ''}"></div>`).join('')}</div>`,
  ),
];

const frames = [];
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: SIZE, height: SIZE }, deviceScaleFactor: 1 });
  const htmlFile = join(framesDir, '_card.html');
  for (const [i, body] of cards.entries()) {
    writeFileSync(
      htmlFile,
      `<!doctype html><html lang="en-GB"><meta charset="utf-8"><style>${css}</style><body>${body}</body></html>`,
      'utf8',
    );
    await page.goto(pathToFileURL(htmlFile).href, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    const png = join(framesDir, `${String(i).padStart(2, '0')}.png`);
    await page.screenshot({ path: png, type: 'png' });
    frames.push(png);
  }
} finally {
  await browser.close();
}
frames.push(outroPath);

// Timeline: each clip overlaps the next by XFADE.
const durations = [titleSecs, ...headings.map(() => cardSecs), outroSecs];
const starts = [];
let t = 0;
for (const d of durations) {
  starts.push(t);
  t += d - XFADE;
}
const total = Number((t + XFADE).toFixed(2));

const inputs = frames.flatMap((f, i) => ['-loop', '1', '-t', String(durations[i]), '-framerate', String(FPS), '-i', f]);
const filters = frames.map((_, i) => `[${i}:v]scale=${SIZE}:${SIZE},setsar=1,format=gbrp[v${i}]`);
let prev = 'v0';
for (let i = 1; i < frames.length; i++) {
  const transition = i === 1 ? 'smoothleft' : i === frames.length - 1 ? 'fade' : 'slideleft';
  filters.push(
    `[${prev}][v${i}]xfade=transition=${transition}:duration=${XFADE}:offset=${starts[i].toFixed(2)}[x${i}]`,
  );
  prev = `x${i}`;
}
filters.push(`[${prev}]format=yuv420p[vout]`);

const audioArgs = [];
if (!args['no-audio']) {
  // A rising major scale from C5, one note per card.
  const scale = [0, 2, 4, 7, 9, 11, 12, 14, 16, 19, 21, 23, 24, 26, 28];
  const chimes = frames.map((_, i) => {
    const freq = (523.25 * 2 ** (scale[i % scale.length] / 12)).toFixed(2);
    const delay = Math.round((i === 0 ? 0.1 : starts[i] + 0.2) * 1000);
    return `sine=frequency=${freq}:duration=1.2:sample_rate=48000,volume=0.18,afade=t=out:st=0.02:d=1.15,adelay=${delay}|${delay},aformat=channel_layouts=stereo[a${i}]`;
  });
  filters.push(...chimes);
  filters.push(
    `${frames.map((_, i) => `[a${i}]`).join('')}amix=inputs=${frames.length}:normalize=0,atrim=0:${total},afade=t=out:st=${(total - 1).toFixed(2)}:d=1[aout]`,
  );
  audioArgs.push('-map', '[aout]', '-c:a', 'aac', '-b:a', '128k');
}

const outPath = join(outDir, 'social.mp4');
const ffmpeg = spawnSync(
  'ffmpeg',
  [
    '-hide_banner',
    '-loglevel',
    'error',
    ...inputs,
    '-filter_complex',
    filters.join(';'),
    '-map',
    '[vout]',
    ...audioArgs,
    '-c:v',
    'libx264',
    '-preset',
    'slow',
    '-crf',
    '20',
    '-pix_fmt',
    'yuv420p',
    '-r',
    String(FPS),
    '-movflags',
    '+faststart',
    '-t',
    String(total),
    '-y',
    outPath,
  ],
  { stdio: 'inherit' },
);
if (!args['keep-frames']) rmSync(framesDir, { recursive: true, force: true });
if (ffmpeg.status !== 0) fail('ffmpeg failed');

console.log(
  JSON.stringify({ slug: args.slug, day: day ?? null, cards: headings.length, seconds: total, output: outPath }),
);
