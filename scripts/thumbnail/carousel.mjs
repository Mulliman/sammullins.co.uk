#!/usr/bin/env node
// Renders a brand-matched LinkedIn Document carousel PDF (1080 x 1080 square slides)
// using the site's real fonts (Figtree + Atkinson Hyperlegible Next), theme tokens
// (src/styles/themes/default.css), and brand SVGs (src/assets/brand/).
//
// Usage:
//   node scripts/thumbnail/carousel.mjs --slug <slug> --spec <slides.json>
//     [--theme default|christmas|xstatic] [--out .thumbnails] [--copy-to <dest.pdf>]
//
// Writes .thumbnails/<slug>/ (git-ignored):
//   carousel.pdf      multi-page 1080 x 1080 PDF ready for LinkedIn "Add a document"
//   slide-1.png .. N  per-slide PNGs for visual inspection before posting
//
// Prints one JSON line to stdout. Exits 1 if a font fails to load, a network request is
// attempted, or any slide overflows its 1080 x 1080 bounds.

import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { chromium } from 'playwright';

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const SIZE = 1080;

const { values: args } = parseArgs({
  options: {
    slug: { type: 'string' },
    spec: { type: 'string' },
    theme: { type: 'string', default: 'default' },
    out: { type: 'string', default: '.thumbnails' },
    'copy-to': { type: 'string' },
  },
});

function fail(message) {
  console.error(`carousel: ${message}`);
  process.exit(1);
}

if (!args.slug || !/^[a-z0-9-]+$/.test(args.slug)) {
  fail('--slug is required (lowercase letters, digits, hyphens)');
}
if (!args.spec) fail('--spec <slides.json> is required');
const specPath = resolve(args.spec);
if (!existsSync(specPath)) fail(`no spec file at ${specPath}`);

const themeFile = join(REPO, 'src', 'styles', 'themes', `${args.theme}.css`);
if (!existsSync(themeFile)) fail(`no theme at src/styles/themes/${args.theme}.css`);

let spec;
try {
  spec = JSON.parse(readFileSync(specPath, 'utf8'));
} catch (err) {
  fail(`could not parse JSON spec: ${err.message}`);
}

if (!Array.isArray(spec.slides) || spec.slides.length < 2 || spec.slides.length > 15) {
  fail('spec.slides must be an array of 2 to 15 slides');
}

const esc = (s) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

// Allows **bold** inline emphasis and \n line breaks inside headings without raw HTML.
const rich = (s) =>
  esc(s)
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\n/g, '<br>');

const fileUrl = (p) => pathToFileURL(p).href;
const font = (file) => fileUrl(join(REPO, 'public', 'fonts', file));
const svg = (name) =>
  readFileSync(join(REPO, 'src', 'assets', 'brand', `${name}.svg`), 'utf8')
    .replace(/\sfill="[^"]*"/g, '')
    .replace(/\srole="img"/, ' aria-hidden="true"');

const themeCss = [readFileSync(join(REPO, 'src', 'styles', 'themes', 'default.css'), 'utf8')];
if (args.theme !== 'default') themeCss.push(readFileSync(themeFile, 'utf8'));

const markSvg = svg('mark');
const logoSvg = svg('logo-horizontal');
const author = spec.author ?? 'Sam Mullins';
const site = spec.site ?? 'sammullins.co.uk';

function renderBody(slide) {
  switch (slide.type) {
    case 'cover': {
      const bars = Array.isArray(slide.bars) && slide.bars.length > 0 ? slide.bars : null;
      const barHtml = bars
        ? `<div class="mini-bars" aria-hidden="true">${bars
            .map((pct, i) => {
              const clamped = Math.max(4, Math.min(100, Number(pct) || 0));
              const tone = i < bars.length * 0.6 ? 'var(--bar-hi)' : 'var(--bar-lo)';
              return `<div class="bar" style="height:${clamped}%;background:${tone}"></div>`;
            })
            .join('')}</div>`
        : '';
      return `
        <h1>${rich(slide.heading)}</h1>
        ${slide.sub ? `<p class="sub">${rich(slide.sub)}</p>` : ''}
        ${barHtml}`;
    }
    case 'stats': {
      const items = Array.isArray(slide.items) ? slide.items : [];
      return `
        <h2>${rich(slide.heading)}</h2>
        <div class="stats">
          ${items
            .map(
              (item) => `<div class="stat-card">
            <div class="stat-val${item.accent ? ' accent' : ''}">${esc(item.value)}</div>
            <div class="stat-text"><strong>${esc(item.title)}</strong> ${rich(item.text)}</div>
          </div>`,
            )
            .join('')}
        </div>
        ${slide.footnote ? `<p class="footnote">${rich(slide.footnote)}</p>` : ''}`;
    }
    case 'points': {
      const items = Array.isArray(slide.items) ? slide.items : [];
      return `
        <h2>${rich(slide.heading)}</h2>
        <div class="points">
          ${items
            .map(
              (item) => `<div class="point${item.accent ? ' accent' : ''}">
            <div class="point-title">${esc(item.title)}</div>
            <div class="point-body">${rich(item.body)}</div>
          </div>`,
            )
            .join('')}
        </div>`;
    }
    case 'steps': {
      const items = Array.isArray(slide.items) ? slide.items : [];
      return `
        <h2>${rich(slide.heading)}</h2>
        <div class="steps">
          ${items
            .map(
              (item, idx) => `<div class="step">
            <div class="step-num">${idx + 1}</div>
            <div class="step-copy"><strong>${esc(item.title)}</strong>${rich(item.body)}</div>
          </div>`,
            )
            .join('')}
        </div>`;
    }
    case 'compare': {
      const left = slide.left ?? {};
      const right = slide.right ?? {};
      return `
        <h2>${rich(slide.heading)}</h2>
        <div class="cols">
          <div class="col-card">
            ${left.label ? `<div class="col-label">${esc(left.label)}</div>` : ''}
            <div class="col-title">${esc(left.title)}</div>
            <div class="col-body">${rich(left.body)}</div>
          </div>
          <div class="col-card panel">
            ${right.label ? `<div class="col-label">${esc(right.label)}</div>` : ''}
            <div class="col-title">${esc(right.title)}</div>
            <div class="col-body">${rich(right.body)}</div>
          </div>
        </div>
        ${slide.prompt ? `<div class="prompt-box">${rich(slide.prompt)}</div>` : ''}`;
    }
    default:
      fail(`unknown slide type "${slide.type}" (expected cover, stats, points, steps, or compare)`);
  }
}

const total = spec.slides.length;
const slidesHtml = spec.slides
  .map((slide, idx) => {
    const surface = slide.surface ?? (idx === 0 ? 'inverse' : idx % 2 === 1 ? 'light' : 'muted');
    if (!['light', 'muted', 'inverse'].includes(surface)) {
      fail(`slide ${idx + 1}: surface must be light, muted, or inverse`);
    }
    const isLast = idx === total - 1;
    const footerBrand = isLast && site ? `${esc(author)} · ${esc(site)}` : esc(author);
    return `
<section class="slide surface-${surface}" id="slide-${idx + 1}">
  ${slide.type === 'cover' ? `<div class="watermark-clip"><div class="watermark">${markSvg}</div></div>` : ''}
  <div class="top-row">
    <span class="kicker">${esc(slide.kicker ?? '')}</span>
    <span class="page-num">${idx + 1} / ${total}</span>
  </div>
  <div class="main">${renderBody(slide)}</div>
  <div class="footer">
    <div class="brand-lockup">${logoSvg}<span class="brand-site">${isLast && site ? `· ${esc(site)}` : ''}</span></div>
    <span class="swipe">${esc(slide.cta ?? (isLast ? footerBrand : 'Swipe →'))}</span>
  </div>
</section>`;
  })
  .join('\n');

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<style>
  @page { size: ${SIZE}px ${SIZE}px; margin: 0; }
  @font-face {
    font-family: 'Figtree';
    font-weight: 300 900;
    font-style: normal;
    src: url('${font('figtree-latin-wght-normal.woff2')}') format('woff2');
  }
  @font-face {
    font-family: 'Atkinson Hyperlegible Next';
    font-weight: 200 800;
    font-style: normal;
    src: url('${font('atkinson-hyperlegible-next-latin-wght-normal.woff2')}') format('woff2');
  }
  ${themeCss.join('\n')}

  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    font-family: 'Atkinson Hyperlegible Next', system-ui, sans-serif;
    background: var(--color-bg);
    color: var(--color-text);
    -webkit-font-smoothing: antialiased;
  }

  .slide {
    --bar-hi: var(--brand-orange);
    --bar-lo: var(--color-text-muted);
    width: ${SIZE}px;
    height: ${SIZE}px;
    padding: 80px 88px 68px;
    background: var(--color-bg);
    color: var(--color-text);
    position: relative;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    page-break-after: always;
    overflow: hidden;
  }
  .slide:last-child { page-break-after: auto; }
  .slide.surface-muted { background: var(--color-bg-muted); }
  .slide.surface-inverse {
    --bar-hi: var(--color-link-inverse);
    --bar-lo: var(--color-inverse-border);
    background: var(--color-bg-inverse);
    color: var(--color-text-inverse-muted);
  }

  .slide::before {
    content: "";
    position: absolute;
    top: 0; left: 0; right: 0;
    height: 8px;
    background: var(--brand-orange);
  }

  .watermark-clip {
    position: absolute;
    inset: 0;
    overflow: hidden;
    pointer-events: none;
  }
  .watermark {
    position: absolute;
    right: -60px;
    top: 80px;
    width: 520px;
    opacity: 0.7;
  }
  .watermark svg { width: 100%; height: auto; display: block; fill: var(--color-hero-mark-soft); }
  .surface-light .watermark svg,
  .surface-muted .watermark svg { fill: var(--color-bg-muted); opacity: 0.8; }

  .top-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    position: relative;
    z-index: 1;
  }
  .kicker {
    font-family: 'Figtree', sans-serif;
    font-size: 23px;
    font-weight: 700;
    letter-spacing: 0.09em;
    text-transform: uppercase;
    color: var(--color-link);
  }
  .surface-inverse .kicker { color: var(--color-link-inverse); }

  .page-num {
    font-family: 'Figtree', sans-serif;
    font-size: 22px;
    font-weight: 600;
    color: var(--color-nav);
    letter-spacing: 0.06em;
  }
  .surface-inverse .page-num { color: var(--color-text-inverse-muted); }

  .main {
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 34px;
    padding: 20px 0;
    position: relative;
    z-index: 1;
  }

  h1 {
    font-family: 'Figtree', sans-serif;
    font-size: 98px;
    font-weight: 300;
    line-height: 1.03;
    letter-spacing: -0.03em;
    color: var(--color-text-strong);
  }
  h1 strong { font-weight: 700; color: var(--color-link); }
  .surface-inverse h1 { color: var(--color-inverse-heading); }
  .surface-inverse h1 strong { color: var(--color-link-inverse); }

  h2 {
    font-family: 'Figtree', sans-serif;
    font-size: 62px;
    font-weight: 300;
    line-height: 1.08;
    letter-spacing: -0.025em;
    color: var(--color-text-strong);
  }
  h2 strong { font-weight: 700; }
  .surface-inverse h2 { color: var(--color-inverse-heading); }

  .sub {
    font-size: 32px;
    line-height: 1.42;
    max-width: 840px;
  }

  .mini-bars {
    display: flex;
    align-items: flex-end;
    gap: 16px;
    height: 152px;
    padding: 28px 32px;
    background: var(--color-bg-muted);
    border: 1px solid var(--color-border);
    border-radius: 12px;
    margin-top: 8px;
  }
  .surface-inverse .mini-bars {
    background: var(--color-inverse-panel);
    border-color: var(--color-inverse-border);
  }
  .bar { flex: 1; border-radius: 4px 4px 2px 2px; }

  .stats { display: flex; flex-direction: column; gap: 22px; }
  .stat-card {
    background: var(--color-surface);
    border-radius: 10px;
    box-shadow: var(--shadow-card-rest);
    border: 1px solid var(--color-border);
    padding: 28px 34px;
    display: flex;
    align-items: center;
    gap: 34px;
  }
  .stat-val {
    font-family: 'Figtree', sans-serif;
    font-size: 48px;
    font-weight: 700;
    letter-spacing: -0.025em;
    color: var(--color-text-strong);
    min-width: 285px;
    white-space: nowrap;
    line-height: 1;
  }
  .stat-val.accent { color: var(--color-link); }
  .stat-text { font-size: 26px; line-height: 1.38; color: var(--color-text); }
  .stat-text strong { color: var(--color-text-strong); font-weight: 700; }
  .footnote { font-size: 23px; color: var(--color-text-muted); }

  .points { display: flex; flex-direction: column; gap: 22px; }
  .point {
    background: var(--color-surface);
    border-radius: 10px;
    box-shadow: var(--shadow-card-rest);
    border-left: 6px solid var(--color-heading);
    padding: 26px 32px;
  }
  .point.accent { border-left-color: var(--brand-orange); }
  .point-title {
    font-family: 'Figtree', sans-serif;
    font-size: 30px;
    font-weight: 700;
    color: var(--color-text-strong);
    margin-bottom: 8px;
  }
  .point-body { font-size: 25px; line-height: 1.42; color: var(--color-text); }

  .steps { display: flex; flex-direction: column; gap: 20px; }
  .step {
    background: var(--color-bg-muted);
    border-radius: 10px;
    padding: 24px 30px;
    display: flex;
    align-items: flex-start;
    gap: 24px;
  }
  .surface-muted .step { background: var(--color-surface); box-shadow: var(--shadow-card-rest); }
  .step-num {
    font-family: 'Figtree', sans-serif;
    width: 50px;
    height: 50px;
    border-radius: 8px;
    background: var(--color-bg-inverse);
    color: var(--color-link-inverse);
    font-size: 27px;
    font-weight: 700;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    margin-top: 2px;
  }
  .step-copy { font-size: 25px; line-height: 1.38; color: var(--color-text); }
  .step-copy strong {
    font-family: 'Figtree', sans-serif;
    display: block;
    font-size: 29px;
    font-weight: 700;
    color: var(--color-text-strong);
    margin-bottom: 4px;
  }

  .cols { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; }
  .col-card {
    background: var(--color-surface);
    border-radius: 10px;
    box-shadow: var(--shadow-card-rest);
    padding: 30px;
    display: flex;
    flex-direction: column;
    gap: 12px;
    color: var(--color-text);
  }
  .col-card.panel {
    background: var(--color-bg-inverse);
    color: var(--color-text-inverse-muted);
    box-shadow: none;
  }
  .surface-inverse .col-card.panel {
    background: var(--color-inverse-panel);
    border: 1px solid var(--color-inverse-border);
  }
  .col-label {
    font-family: 'Figtree', sans-serif;
    font-size: 20px;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--color-link);
  }
  .col-card.panel .col-label { color: var(--color-link-inverse); }
  .col-title {
    font-family: 'Figtree', sans-serif;
    font-size: 31px;
    font-weight: 700;
    line-height: 1.2;
    color: var(--color-text-strong);
  }
  .col-card.panel .col-title { color: var(--color-inverse-heading); }
  .col-body { font-size: 24px; line-height: 1.42; }

  .prompt-box {
    background: var(--color-surface);
    border-left: 6px solid var(--brand-orange);
    border-radius: 10px;
    box-shadow: var(--shadow-card-rest);
    padding: 26px 32px;
    font-family: 'Figtree', sans-serif;
    font-size: 28px;
    font-weight: 600;
    line-height: 1.38;
    color: var(--color-text-strong);
  }
  .surface-inverse .prompt-box {
    background: var(--color-surface-inverse);
    color: var(--color-inverse-heading);
    box-shadow: none;
  }

  .footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding-top: 22px;
    border-top: 1px solid var(--color-border);
    font-family: 'Figtree', sans-serif;
    font-size: 22px;
    font-weight: 600;
    color: var(--color-text-muted);
    position: relative;
    z-index: 1;
  }
  .surface-inverse .footer {
    border-top-color: var(--color-inverse-rule);
    color: var(--color-text-inverse-muted);
  }
  .brand-lockup { display: flex; align-items: center; gap: 12px; }
  .brand-lockup svg { height: 28px; width: auto; display: block; fill: var(--color-text-strong); }
  .surface-inverse .brand-lockup svg { fill: var(--color-inverse-heading); }
  .brand-site { color: var(--color-text-muted); font-weight: 600; }
  .surface-inverse .brand-site { color: var(--color-text-inverse-muted); }

  .swipe { color: var(--color-link); font-weight: 700; }
  .surface-inverse .swipe { color: var(--color-link-inverse); }
</style>
</head>
<body>
${slidesHtml}
</body>
</html>`;

const outDir = resolve(REPO, args.out, args.slug);
mkdirSync(outDir, { recursive: true });
const tempHtml = join(outDir, '_carousel.html');
writeFileSync(tempHtml, html, 'utf8');

const pdfPath = join(outDir, 'carousel.pdf');
const slidePaths = [];
const problems = [];
const blocked = [];

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: SIZE, height: SIZE }, deviceScaleFactor: 1 });
  await page.route('**/*', (route) => {
    const url = route.request().url();
    if (url.startsWith('file://') || url.startsWith('data:')) {
      route.continue();
    } else {
      blocked.push(url);
      route.abort();
    }
  });

  await page.goto(fileUrl(tempHtml), { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);

  const check = await page.evaluate((size) => {
    const fonts = [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family);
    const overflows = [];
    for (const el of document.querySelectorAll('.slide')) {
      if (el.scrollHeight > size + 2 || el.scrollWidth > size + 2) {
        overflows.push({ id: el.id, scrollWidth: el.scrollWidth, scrollHeight: el.scrollHeight });
      }
    }
    return { fonts: [...new Set(fonts)], overflows };
  }, SIZE);

  if (blocked.length) problems.push(`blocked external requests: ${blocked.join(', ')}`);
  if (!check.fonts.includes('Figtree') || !check.fonts.includes('Atkinson Hyperlegible Next')) {
    problems.push(`expected Figtree + Atkinson Hyperlegible Next, loaded: ${check.fonts.join(', ') || 'none'}`);
  }
  for (const ov of check.overflows) {
    problems.push(`${ov.id} overflows ${SIZE}x${SIZE} (${ov.scrollWidth}x${ov.scrollHeight})`);
  }

  await page.pdf({
    path: pdfPath,
    width: `${SIZE}px`,
    height: `${SIZE}px`,
    printBackground: true,
    margin: { top: '0px', right: '0px', bottom: '0px', left: '0px' },
  });

  for (let i = 1; i <= total; i++) {
    const p = join(outDir, `slide-${i}.png`);
    await page.locator(`#slide-${i}`).screenshot({ path: p });
    slidePaths.push(p);
  }
} finally {
  await browser.close();
  rmSync(tempHtml, { force: true });
}

let copiedTo = null;
if (args['copy-to']) {
  copiedTo = resolve(args['copy-to']);
  mkdirSync(dirname(copiedTo), { recursive: true });
  copyFileSync(pdfPath, copiedTo);
}

const ok = problems.length === 0;
console.log(JSON.stringify({ ok, problems, count: total, pdf: pdfPath, copiedTo, slides: slidePaths }));
if (!ok) process.exit(1);
