#!/usr/bin/env node
// Renders a short square LinkedIn video for an article:
//
// 1. Slideshow mode (default): a title card, one quick card per numbered section heading, then the
//    AIdvent social frame (social.png) to finish. Soft chimes rise in pitch on each card. Built first
//    by hand for AIdvent Days 17 and 18.
//
// 2. Clip mode (--clip <mp4|json>, ticket 1507): composites trimmed segments of a phone screen
//    recording (with optional speed multiplier and step labels/dots) beside a left text panel, framed
//    inside a rounded phone bezel, between the branded title card and social.png outro.
//
// Usage:
//   Slideshow mode:
//     node scripts/thumbnail/social-video.mjs --slug <slug>
//       [--day <1-24>] [--title "<text>"] [--heading "<text>" ...] [--emblem <png|avif|svg>]
//       [--accent <css colour>] [--title-secs 3.2] [--card-secs 1.8] [--outro-secs 4.2]
//       [--no-audio] [--keep-frames] [--out .thumbnails]
//
//   Clip mode:
//     node scripts/thumbnail/social-video.mjs --slug <slug> --clip <video.mp4|config.json>
//       [--segments <segments.json>] [--segment "<start>-<end>[@<speed>][:<label>]" ...]
//       [--max-secs <seconds>] [--day <1-24>] [--title "<text>"] [--emblem <png|avif|svg>]
//       [--accent <css colour>] [--title-secs 2.6] [--outro-secs 3.6]
//       [--no-audio] [--keep-frames] [--out .thumbnails]
//
//   JSON config shape (for --clip config.json or --segments segments.json):
//     {
//       "clip": "./demo.mp4",
//       "maxSecs": 20,
//       "titleSecs": 2.6,
//       "outroSecs": 3.6,
//       "segments": [
//         { "start": 0, "end": 6, "speed": 2, "label": "Snap a shelf photo" },
//         { "start": "0:08", "end": "0:16", "speed": 2.5, "label": "Confirm the detected books" }
//       ]
//     }
//
// Defaults come from the article's front matter: `title`, `advent.day`, and the headings of the
// numbered `intro` blocks (number: N, heading: "..."). Pass --heading once per card to override them.
// The emblem defaults to .thumbnails/<slug>/<slug>-emblem.png, then src/assets/media/<slug>/header-emblem.*.
// The outro is .thumbnails/<slug>/social.png; if it is missing, social-frame.mjs renders it first.
// Needs ffmpeg (and ffprobe when probing clip length) on PATH.
// Writes .thumbnails/<slug>/social.mp4 (1080 x 1080, H.264 yuv420p +faststart, optional AAC, 30 fps).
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
export const SIZE = 1080;
export const FPS = 30;
export const XFADE = 0.4;

/** Phone bezel and transparent screen cutout geometry inside the 1080 x 1080 frame. */
export const PHONE_LAYOUT = {
  bezelX: 594,
  bezelY: 104,
  bezelW: 414,
  bezelH: 872,
  bezelR: 48,
  screenX: 610,
  screenY: 120,
  screenW: 382,
  screenH: 840,
  screenR: 34,
};

/** Parse a timestamp in seconds ("12.5") or mm:ss ("1:05.5") into a non-negative number of seconds. */
export function parseTimecode(raw) {
  if (typeof raw === 'number') {
    if (!Number.isFinite(raw) || raw < 0) throw new Error(`invalid timecode: ${raw}`);
    return raw;
  }
  const text = String(raw ?? '').trim();
  if (/^\d+(?:\.\d+)?$/.test(text)) return Number(text);
  const parts = text.split(':');
  if (parts.length === 2 || parts.length === 3) {
    const nums = parts.map((p) => Number(p));
    if (nums.every((n) => Number.isFinite(n) && n >= 0)) {
      return nums.reduce((acc, n) => acc * 60 + n, 0);
    }
  }
  throw new Error(`invalid timecode "${raw}" (use seconds or mm:ss)`);
}

/**
 * Parse a CLI --segment spec: "<start>-<end>[@<speed>][:<label>]".
 * Examples: "0-6@2:Snap the shelf", "0:08-0:16@2.5:Review matches", "2-5".
 */
export function parseSegmentSpec(spec) {
  const text = String(spec ?? '').trim();
  const m = text.match(/^([0-9:.]+)-([0-9:.]+)(?:@([0-9.]+))?(?::([\s\S]+))?$/);
  if (!m) throw new Error(`invalid --segment "${spec}" (expected start-end[@speed][:label])`);
  const start = parseTimecode(m[1]);
  const end = parseTimecode(m[2]);
  if (end <= start) throw new Error(`segment end (${end}s) must be after start (${start}s)`);
  const speed = m[3] !== undefined ? Number(m[3]) : 1;
  if (!Number.isFinite(speed) || speed <= 0) throw new Error(`invalid speed "${m[3]}" in segment "${spec}"`);
  const label = m[4]?.trim() || '';
  return { start, end, speed, label };
}

/** Normalise a segment object from JSON config. */
export function normalizeSegment(raw, index, fallbackLabels = []) {
  if (typeof raw === 'string') {
    const parsed = parseSegmentSpec(raw);
    return { ...parsed, label: parsed.label || fallbackLabels[index] || `Step ${index + 1}` };
  }
  const start = parseTimecode(raw.start);
  const end = parseTimecode(raw.end);
  if (end <= start) throw new Error(`segment ${index + 1}: end (${end}s) must be after start (${start}s)`);
  const speed = raw.speed !== undefined ? Number(raw.speed) : 1;
  if (!Number.isFinite(speed) || speed <= 0) throw new Error(`segment ${index + 1}: invalid speed "${raw.speed}"`);
  const label = String(raw.label ?? raw.heading ?? fallbackLabels[index] ?? `Step ${index + 1}`).trim();
  return { start, end, speed, label };
}

/**
 * Compute durations, start offsets, and total length for clip mode.
 * When `maxSecs` is set and the natural timeline exceeds it, segment speeds scale up proportionally so
 * the output stays at or under `maxSecs` while keeping every segment comfortably longer than `XFADE`.
 */
export function computeClipTimeline({ segments, titleSecs, outroSecs, maxSecs }) {
  if (!segments.length) throw new Error('clip mode requires at least one segment');
  const minSeg = XFADE + 0.4;
  let adjusted = segments.map((s) => {
    const rawDuration = s.end - s.start;
    const duration = rawDuration / s.speed;
    if (duration <= XFADE) {
      throw new Error(
        `segment "${s.label}" lasts ${duration.toFixed(2)}s after speed ${s.speed}x (must exceed ${XFADE}s)`,
      );
    }
    return { ...s, rawDuration, duration };
  });

  const sceneCount = adjusted.length + 2;
  const overlapTotal = (sceneCount - 1) * XFADE;
  const naturalSegSum = adjusted.reduce((sum, s) => sum + s.duration, 0);
  const naturalTotal = titleSecs + naturalSegSum + outroSecs - overlapTotal;

  if (maxSecs !== undefined && naturalTotal > maxSecs) {
    const budget = maxSecs - titleSecs - outroSecs + overlapTotal;
    if (budget < adjusted.length * minSeg) {
      throw new Error(
        `--max-secs ${maxSecs} is too short for title (${titleSecs}s), outro (${outroSecs}s) and ${adjusted.length} segment(s)`,
      );
    }
    const factor = naturalSegSum / budget;
    adjusted = adjusted.map((s) => {
      const speed = Number((s.speed * factor).toFixed(4));
      const duration = s.rawDuration / speed;
      return { ...s, speed, duration };
    });
  }

  const durations = [titleSecs, ...adjusted.map((s) => Number(s.duration.toFixed(3))), outroSecs];
  const starts = [];
  let t = 0;
  for (const d of durations) {
    starts.push(Number(t.toFixed(3)));
    t += d - XFADE;
  }
  const total = Number((t + XFADE).toFixed(2));
  return { segments: adjusted, durations, starts, total };
}

/** Build the HTML overlay for one clip segment: left text panel + transparent rounded phone cutout. */
export function buildClipOverlayHtml({ fontUrl, accent, title, label, stepIndex, stepCount }) {
  const esc = (s) =>
    String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const { bezelX, bezelY, bezelW, bezelH, bezelR, screenX, screenY, screenW, screenH, screenR } = PHONE_LAYOUT;
  const dots = Array.from({ length: stepCount }, (_, j) => `<div class="d${j <= stepIndex ? ' on' : ''}"></div>`).join(
    '',
  );
  const labelSize = label.length > 42 ? 48 : label.length > 26 ? 56 : 64;
  return `<!doctype html><html lang="en-GB"><meta charset="utf-8"><style>
@font-face{font-family:Figtree;src:url('${fontUrl}') format('woff2');font-weight:300 900}
*{margin:0;box-sizing:border-box}
html,body{width:${SIZE}px;height:${SIZE}px;overflow:hidden;background:transparent;font-family:Figtree,sans-serif;color:#fff;position:relative}
.bg{position:absolute;inset:0;width:${SIZE}px;height:${SIZE}px;display:block}
.panel{position:absolute;top:0;bottom:0;left:56px;width:496px;display:flex;flex-direction:column;justify-content:center;align-items:flex-start;text-align:left;padding:96px 0}
.k{position:absolute;top:76px;left:0;right:0;font-size:24px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:${accent};text-wrap:balance}
.n{width:104px;height:104px;border-radius:50%;background:${accent};color:#0e1a33;font-size:64px;font-weight:800;display:flex;align-items:center;justify-content:center}
.h{font-size:${labelSize}px;font-weight:800;letter-spacing:-.025em;line-height:1.08;margin-top:32px;text-wrap:balance}
.dots{position:absolute;bottom:84px;left:0;display:flex;gap:16px}
.d{width:16px;height:16px;border-radius:50%;background:#2c3d63}.d.on{background:${accent}}
</style><body>
<svg class="bg" viewBox="0 0 ${SIZE} ${SIZE}" width="${SIZE}" height="${SIZE}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="sky" cx="50%" cy="80%" r="75%">
      <stop offset="0%" stop-color="#17284a"/>
      <stop offset="55%" stop-color="#0e1a33"/>
      <stop offset="100%" stop-color="#070c18"/>
    </radialGradient>
    <mask id="cutout">
      <rect width="${SIZE}" height="${SIZE}" fill="#ffffff"/>
      <rect x="${screenX}" y="${screenY}" width="${screenW}" height="${screenH}" rx="${screenR}" ry="${screenR}" fill="#000000"/>
    </mask>
    <filter id="bezel-shadow" x="-15%" y="-10%" width="130%" height="125%">
      <feDropShadow dx="0" dy="18" stdDeviation="24" flood-color="#000000" flood-opacity="0.65"/>
    </filter>
  </defs>
  <g mask="url(#cutout)">
    <rect width="${SIZE}" height="${SIZE}" fill="url(#sky)"/>
    <rect x="${bezelX}" y="${bezelY}" width="${bezelW}" height="${bezelH}" rx="${bezelR}" ry="${bezelR}" fill="#0b101b" filter="url(#bezel-shadow)"/>
    <rect x="${bezelX + 1.5}" y="${bezelY + 1.5}" width="${bezelW - 3}" height="${bezelH - 3}" rx="${bezelR - 1.5}" ry="${bezelR - 1.5}" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="3"/>
  </g>
  <rect x="${screenX}" y="${screenY}" width="${screenW}" height="${screenH}" rx="${screenR}" ry="${screenR}" fill="none" stroke="rgba(255,255,255,0.14)" stroke-width="2"/>
  <circle cx="${bezelX + bezelW / 2}" cy="${screenY + 20}" r="7" fill="#0b101b" stroke="rgba(255,255,255,0.18)" stroke-width="1.5"/>
</svg>
<div class="panel">
  <div class="k">${esc(title)}</div>
  <div class="n">${stepIndex + 1}</div>
  <div class="h">${esc(label)}</div>
  <div class="dots">${dots}</div>
</div>
</body></html>`;
}

/** Probe a media file's duration in seconds via ffprobe. */
function probeDuration(mediaPath) {
  const r = spawnSync(
    'ffprobe',
    ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', mediaPath],
    { encoding: 'utf8' },
  );
  if (r.status !== 0) throw new Error(`ffprobe failed on ${mediaPath}`);
  const sec = Number(r.stdout.trim());
  if (!Number.isFinite(sec) || sec <= XFADE) throw new Error(`could not read duration of ${mediaPath}`);
  return sec;
}

/** Build the ffmpeg audio filter chain for rising major-scale chimes across scenes. */
function buildChimeFilters(starts, total) {
  const scale = [0, 2, 4, 7, 9, 11, 12, 14, 16, 19, 21, 23, 24, 26, 28];
  const chimes = starts.map((st, i) => {
    const freq = (523.25 * 2 ** (scale[i % scale.length] / 12)).toFixed(2);
    const delay = Math.round((i === 0 ? 0.1 : st + 0.2) * 1000);
    return `sine=frequency=${freq}:duration=1.2:sample_rate=48000,volume=0.18,afade=t=out:st=0.02:d=1.15,adelay=${delay}|${delay},aformat=channel_layouts=stereo[a${i}]`;
  });
  const mix = `${starts.map((_, i) => `[a${i}]`).join('')}amix=inputs=${starts.length}:normalize=0,atrim=0:${total},afade=t=out:st=${Math.max(0, total - 1).toFixed(2)}:d=1[aout]`;
  return [...chimes, mix];
}

async function main() {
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
      clip: { type: 'string' },
      segments: { type: 'string' },
      segment: { type: 'string', multiple: true },
      'max-secs': { type: 'string' },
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

  // Optional JSON config when --clip points to a .json file.
  let clipConfig = null;
  let clipConfigDir = process.cwd();
  if (args.clip && extname(args.clip).toLowerCase() === '.json') {
    const cfgPath = resolve(args.clip);
    if (!existsSync(cfgPath)) fail(`clip config not found: ${args.clip}`);
    clipConfig = JSON.parse(readFileSync(cfgPath, 'utf8'));
    clipConfigDir = dirname(cfgPath);
  }

  const seconds = (value, label) => {
    const n = Number(value);
    if (!Number.isFinite(n) || n <= XFADE) fail(`--${label} must be a number above ${XFADE}`);
    return n;
  };
  const titleSecs = seconds(clipConfig?.titleSecs ?? args['title-secs'], 'title-secs');
  const cardSecs = seconds(args['card-secs'], 'card-secs');
  const outroSecs = seconds(clipConfig?.outroSecs ?? args['outro-secs'], 'outro-secs');
  const maxSecsRaw = args['max-secs'] ?? clipConfig?.maxSecs;
  const maxSecs = maxSecsRaw !== undefined ? seconds(maxSecsRaw, 'max-secs') : undefined;
  const accent = clipConfig?.accent ?? args.accent;

  if (spawnSync('ffmpeg', ['-version'], { stdio: 'ignore' }).status !== 0) fail('ffmpeg is not on PATH');

  // Front matter: title, advent day, numbered intro headings.
  const articleFile = articlePath(REPO, args.slug);
  const frontMatter = articleFile
    ? (readFileSync(articleFile, 'utf8').match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? '')
    : '';
  const unquote = (m) => (m?.[1] ?? m?.[2] ?? m?.[3] ?? '').trim();

  const title =
    args.title?.trim() ||
    clipConfig?.title?.trim() ||
    unquote(frontMatter.match(/^title:\s*(?:"([^"]+)"|'([^']+)'|(.+))\s*$/m));
  if (!title) fail('no title (pass --title or add the article)');

  const rawDay = args.day ?? clipConfig?.day;
  let day = rawDay !== undefined ? Number(rawDay) : Number(frontMatter.match(/^\s*day:\s*(\d+)\s*$/m)?.[1]);
  if (!Number.isInteger(day) || day < 1 || day > 24) day = undefined;

  let headings = args.heading?.map((h) => h.trim()).filter(Boolean) ?? [];
  if (headings.length === 0) {
    const re = /^\s*number:\s*(\d+)\s*\r?\n\s*heading:\s*(?:"([^"]+)"|'([^']+)'|(.+))\s*$/gm;
    headings = [...frontMatter.matchAll(re)]
      .map((m) => ({ n: Number(m[1]), text: unquote(m.slice(1)) }))
      .sort((a, b) => a.n - b.n)
      .map((h) => h.text.replace(/'/g, '’'));
  }

  const clipMode = Boolean(args.clip);
  if (!clipMode && headings.length === 0) fail('no numbered intro headings found (pass --heading once per card)');

  const outDir = resolve(REPO, args.out, args.slug);
  const framesDir = join(outDir, '_video');
  mkdirSync(framesDir, { recursive: true });

  // Outro: the AIdvent social frame.
  const outroPath = join(outDir, 'social.png');
  if (!existsSync(outroPath)) {
    const extra = day !== undefined ? ['--day', String(day)] : [];
    const r = spawnSync(
      process.execPath,
      [join(REPO, 'scripts', 'thumbnail', 'social-frame.mjs'), '--slug', args.slug, '--out', args.out, ...extra],
      { stdio: 'inherit' },
    );
    if (r.status !== 0 || !existsSync(outroPath)) {
      fail('could not render social.png (run pnpm thumbnail:social first)');
    }
  }

  // Emblem for the title card, as a data URI so the page needs no file access beyond fonts.
  const emblemArg = args.emblem ?? (clipConfig?.emblem ? resolve(clipConfigDir, clipConfig.emblem) : undefined);
  let emblemPath = emblemArg ? resolve(emblemArg) : undefined;
  if (!emblemPath) {
    const candidates = [
      join(outDir, `${args.slug}-emblem.png`),
      ...['png', 'avif', 'webp', 'svg'].map((ext) =>
        join(REPO, 'src', 'assets', 'media', args.slug, `header-emblem.${ext}`),
      ),
    ];
    emblemPath = candidates.find((p) => existsSync(p));
  }
  if (emblemArg && !existsSync(emblemPath)) fail(`emblem not found: ${emblemArg}`);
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
.k{font-size:30px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:${accent}}
.t{font-size:${title.length > 60 ? 80 : 92}px;font-weight:800;letter-spacing:-.03em;line-height:1.02;margin-top:22px;text-wrap:balance}
.top{position:absolute;top:80px;left:90px;right:90px;font-size:26px;text-wrap:balance}
.n{width:150px;height:150px;border-radius:50%;background:${accent};color:#0e1a33;font-size:96px;font-weight:800;display:flex;align-items:center;justify-content:center}
.h{font-size:84px;font-weight:800;letter-spacing:-.025em;line-height:1.06;margin-top:44px;text-wrap:balance}
.dots{position:absolute;bottom:90px;display:flex;gap:18px}
.d{width:18px;height:18px;border-radius:50%;background:#2c3d63}.d.on{background:${accent}}
img{width:720px;max-height:420px;object-fit:contain;margin-top:40px}`;

  const titleCardBody = `${kicker ? `<div class="k">${esc(kicker)}</div>` : ''}<div class="t">${esc(title)}</div>${emblemUri ? `<img src="${emblemUri}" alt="">` : ''}`;

  if (!clipMode) {
    // --- Existing slideshow mode (unchanged) -------------------------------------------------------
    const cards = [
      titleCardBody,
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

    const inputs = frames.flatMap((f, i) => [
      '-loop',
      '1',
      '-t',
      String(durations[i]),
      '-framerate',
      String(FPS),
      '-i',
      f,
    ]);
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
      filters.push(...buildChimeFilters(starts, total));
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
    return;
  }

  // --- Clip mode (ticket 1507) ---------------------------------------------------------------------
  const clipPath = clipConfig ? resolve(clipConfigDir, clipConfig.clip) : resolve(args.clip);
  if (!existsSync(clipPath)) fail(`clip video not found: ${clipPath}`);

  let rawSegments;
  if (args.segment?.length) {
    rawSegments = args.segment;
  } else if (args.segments) {
    const segPath = resolve(args.segments);
    if (!existsSync(segPath)) fail(`segments file not found: ${args.segments}`);
    const parsed = JSON.parse(readFileSync(segPath, 'utf8'));
    rawSegments = Array.isArray(parsed) ? parsed : (parsed.segments ?? []);
  } else if (clipConfig?.segments?.length) {
    rawSegments = clipConfig.segments;
  } else {
    const clipDur = probeDuration(clipPath);
    rawSegments = [{ start: 0, end: clipDur, speed: 1, label: headings[0] || title }];
  }

  let timeline;
  try {
    const normalized = rawSegments.map((s, i) => normalizeSegment(s, i, headings));
    timeline = computeClipTimeline({ segments: normalized, titleSecs, outroSecs, maxSecs });
  } catch (err) {
    fail(err instanceof Error ? err.message : String(err));
  }

  // Render title card PNG and one transparent-cutout phone overlay PNG per segment.
  const titlePng = join(framesDir, '00-title.png');
  const overlayPngs = [];
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: SIZE, height: SIZE }, deviceScaleFactor: 1 });
    const htmlFile = join(framesDir, '_card.html');

    writeFileSync(
      htmlFile,
      `<!doctype html><html lang="en-GB"><meta charset="utf-8"><style>${css}</style><body>${titleCardBody}</body></html>`,
      'utf8',
    );
    await page.goto(pathToFileURL(htmlFile).href, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: titlePng, type: 'png' });

    for (const [i, seg] of timeline.segments.entries()) {
      const html = buildClipOverlayHtml({
        fontUrl: font,
        accent,
        title,
        label: seg.label,
        stepIndex: i,
        stepCount: timeline.segments.length,
      });
      writeFileSync(htmlFile, html, 'utf8');
      await page.goto(pathToFileURL(htmlFile).href, { waitUntil: 'load' });
      await page.evaluate(() => document.fonts.ready);
      const png = join(framesDir, `${String(i + 1).padStart(2, '0')}-overlay.png`);
      await page.screenshot({ path: png, type: 'png', omitBackground: true });
      overlayPngs.push(png);
    }
  } finally {
    await browser.close();
  }

  // Assemble ffmpeg inputs and gbrp filter graph.
  const { screenX, screenY, screenW, screenH } = PHONE_LAYOUT;
  const inputs = ['-loop', '1', '-t', String(timeline.durations[0]), '-framerate', String(FPS), '-i', titlePng];
  const filters = [`[0:v]scale=${SIZE}:${SIZE},setsar=1,fps=${FPS},settb=1/${FPS},format=gbrp[v0]`];

  for (const [i, seg] of timeline.segments.entries()) {
    const segDur = timeline.durations[i + 1];
    const vidIdx = 1 + i * 2;
    const ovIdx = 2 + i * 2;
    inputs.push('-ss', String(seg.start), '-t', String(seg.rawDuration), '-i', clipPath);
    inputs.push('-loop', '1', '-t', String(segDur), '-framerate', String(FPS), '-i', overlayPngs[i]);

    filters.push(
      `[${vidIdx}:v]setpts=(PTS-STARTPTS)/${seg.speed},fps=${FPS},` +
        `scale=${screenW}:${screenH}:force_original_aspect_ratio=decrease,` +
        `pad=${screenW}:${screenH}:(ow-iw)/2:(oh-ih)/2:color=black,` +
        `pad=${SIZE}:${SIZE}:${screenX}:${screenY}:color=black,` +
        `setsar=1,trim=0:${segDur},setpts=PTS-STARTPTS,format=gbrp[bg${i}]`,
    );
    filters.push(`[${ovIdx}:v]scale=${SIZE}:${SIZE},setsar=1,format=rgba[ov${i}]`);
    filters.push(`[bg${i}][ov${i}]overlay=0:0:shortest=1:format=rgb,fps=${FPS},settb=1/${FPS},format=gbrp[v${i + 1}]`);
  }

  const outroIdx = 1 + timeline.segments.length * 2;
  const outroSceneIdx = timeline.segments.length + 1;
  inputs.push(
    '-loop',
    '1',
    '-t',
    String(timeline.durations[outroSceneIdx]),
    '-framerate',
    String(FPS),
    '-i',
    outroPath,
  );
  filters.push(
    `[${outroIdx}:v]scale=${SIZE}:${SIZE},setsar=1,fps=${FPS},settb=1/${FPS},format=gbrp[v${outroSceneIdx}]`,
  );

  let prev = 'v0';
  for (let i = 1; i <= outroSceneIdx; i++) {
    const transition = i === 1 ? 'smoothleft' : i === outroSceneIdx ? 'fade' : 'slideleft';
    filters.push(
      `[${prev}][v${i}]xfade=transition=${transition}:duration=${XFADE}:offset=${timeline.starts[i].toFixed(3)}[x${i}]`,
    );
    prev = `x${i}`;
  }
  filters.push(`[${prev}]format=yuv420p[vout]`);

  const audioArgs = [];
  if (!args['no-audio']) {
    filters.push(...buildChimeFilters(timeline.starts, timeline.total));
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
      String(timeline.total),
      '-y',
      outPath,
    ],
    { stdio: 'inherit' },
  );
  if (!args['keep-frames']) rmSync(framesDir, { recursive: true, force: true });
  if (ffmpeg.status !== 0) fail('ffmpeg failed');

  console.log(
    JSON.stringify({
      slug: args.slug,
      mode: 'clip',
      day: day ?? null,
      segments: timeline.segments.length,
      seconds: timeline.total,
      output: outPath,
    }),
  );
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await main();
}
