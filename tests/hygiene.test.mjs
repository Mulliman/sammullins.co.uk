// Ticket 805: hygiene rules that must never regress. The rules live in hygiene-rules.mjs,
// and hygiene-rules.test.mjs proves each one fails when violated.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join, relative } from 'node:path';
import sharp from 'sharp';
import { ROOT, walk, sitePages } from './helpers.mjs';
import {
  GMAIL,
  GOOGLE_TRACKING_OR_FONTS,
  UIKIT_CLASS,
  INLINE_STYLE,
  unsafeSetHtml,
  rawHtmlInMarkdown,
  imgsWithoutAlt,
  unsafeBlankTargets,
  externalLinksWithoutBlank,
  hasCspMeta,
  hasExif,
} from './hygiene-rules.mjs';

const html = sitePages;
const srcFiles = () => [
  ...walk(join(ROOT, 'src'), (p) => /\.(astro|ts|mjs|md|yaml|json|css)$/.test(p)),
  ...walk(join(ROOT, 'public'), (p) => /\.(txt|html|js|json)$/.test(p)),
];
const rel = (p) => relative(ROOT, p).split(/[\\/]/).join('/');
const read = (f) => readFileSync(f, 'utf8');
const grepFiles = (files, re) => files.filter((f) => re.test(read(f))).map(rel);

test('no personal gmail address anywhere', () => {
  assert.deepEqual(grepFiles([...srcFiles(), ...html()], GMAIL), []);
});

test('no Google Analytics, Tag Manager or Google Fonts', () => {
  assert.deepEqual(grepFiles([...srcFiles(), ...html()], GOOGLE_TRACKING_OR_FONTS), []);
});

test('no legacy UIkit classes in output', () => {
  assert.deepEqual(grepFiles(html(), UIKIT_CLASS), []);
});

test('no inline style attributes in output HTML (CSP style-src self)', () => {
  assert.deepEqual(grepFiles(html(), INLINE_STYLE), []);
});

test('set:html is only used with sanitised helpers or trusted assets', () => {
  const offenders = walk(join(ROOT, 'src'), (p) => p.endsWith('.astro')).flatMap((f) =>
    unsafeSetHtml(read(f)).map((line) => `${rel(f)}: ${line.trim()}`),
  );
  assert.deepEqual(offenders, []);
});

test('no raw HTML tags in content Markdown bodies', () => {
  const offenders = walk(join(ROOT, 'src', 'content'), (p) => p.endsWith('.md')).flatMap((f) =>
    rawHtmlInMarkdown(read(f)).map((tag) => `${rel(f)}: ${tag.slice(0, 100)}`),
  );
  assert.deepEqual(offenders, []);
});

test('every page has a CSP meta tag and a Markdown twin', () => {
  const missing = [];
  for (const f of html()) {
    if (!hasCspMeta(read(f))) missing.push(`${rel(f)}: no CSP`);
    if (f.endsWith('404.html')) continue;
    // Guide pages (src/pages/style-guide/) are .astro routes, not content, so they have no Markdown twin.
    // They are unlisted (ticket 1301); the CSP check above still applies to them.
    if (f.endsWith('index.html') && !rel(f).startsWith('dist/style-guide/')) {
      try {
        readFileSync(f.replace(/index\.html$/, 'index.md'));
      } catch {
        missing.push(`${rel(f)}: no index.md twin`);
      }
    }
  }
  assert.deepEqual(missing, []);
});

test('images in Markdown twins are full URLs, not source paths', () => {
  const offenders = walk(join(ROOT, 'dist'), (p) => p.endsWith('index.md')).flatMap((f) =>
    [...read(f).matchAll(/!\[[^\]]*\]\(((?:~|\.\.?)\/[^)]*)\)/g)].map((m) => `${rel(f)}: ${m[1]}`),
  );
  assert.deepEqual(offenders, []);
});

test('skill and content-model examples use ~/assets/ instead of relative ../../assets/ paths', () => {
  const files = [
    ...walk(join(ROOT, '.agents', 'skills'), (p) => p.endsWith('.md')),
    join(ROOT, '_docs', 'content-model.md'),
  ];
  const offenders = files.flatMap((f) =>
    read(f)
      .split(/\r?\n/)
      .flatMap((line, i) =>
        /(?:src|logo|poster):\s*['"]?\.\.(?:\/\.\.)*\/assets\//.test(line)
          ? [`${rel(f)}:${i + 1}: ${line.trim()}`]
          : [],
      ),
  );
  assert.deepEqual(
    offenders,
    [],
    'Use ~/assets/media/... in skill and doc examples so paths stay valid inside folders.',
  );
});

test('every <img> has an alt attribute', () => {
  const offenders = html().flatMap((f) => imgsWithoutAlt(read(f)).map((tag) => `${rel(f)}: ${tag.slice(0, 100)}`));
  assert.deepEqual(offenders, []);
});

test('external links that open new tabs are safe', () => {
  assert.deepEqual(
    html()
      .filter((f) => unsafeBlankTargets(read(f)).length > 0)
      .map(rel),
    [],
  );
});

test('all external links open in a new window', () => {
  const offenders = html().flatMap((f) =>
    externalLinksWithoutBlank(read(f)).map((tag) => `${rel(f)}: ${tag.slice(0, 120)}`),
  );
  assert.deepEqual(offenders, []);
});

test('no committed image carries EXIF (GPS or otherwise)', async () => {
  const images = [
    ...walk(join(ROOT, 'src', 'assets'), (p) => /\.(avif|jpe?g|png|webp|tiff?)$/i.test(p)),
    ...walk(join(ROOT, 'public'), (p) => /\.(avif|jpe?g|png|webp|tiff?)$/i.test(p)),
  ];
  const offenders = [];
  for (const f of images) if (hasExif(await sharp(f).metadata())) offenders.push(rel(f));
  assert.deepEqual(offenders, []);
});

test('built HTML passes html-validate', () => {
  const r = spawnSync('pnpm', ['exec', 'html-validate', 'dist/**/*.html'], {
    cwd: ROOT,
    encoding: 'utf8',
    shell: true,
  });
  assert.equal(r.status, 0, `${r.stdout}\n${r.stderr}`);
});

test('no colour literals outside src/styles/themes (use theme tokens)', async () => {
  const { COLOUR_ALLOWED, colourLiterals } = await import('./hygiene-rules.mjs');
  const files = walk(join(ROOT, 'src'), (p) => /\.(astro|css|ts|tsx|js|mjs)$/.test(p)).filter(
    (f) => !COLOUR_ALLOWED.test(rel(f)),
  );
  const offenders = files.flatMap((f) =>
    colourLiterals(read(f)).map(({ line, text }) => `${rel(f)}:${line}: ${text.slice(0, 100)}`),
  );
  assert.deepEqual(
    offenders,
    [],
    'Colours belong in src/styles/themes/ (see its README). Use a token such as var(--color-text).',
  );
});

test('no fixed px spacing in blocks or components (use the --space-* tokens)', async () => {
  const { fixedSpacing } = await import('./hygiene-rules.mjs');
  const files = ['blocks', 'components'].flatMap((d) => walk(join(ROOT, 'src', d), (p) => p.endsWith('.astro')));
  const offenders = files.flatMap((f) =>
    fixedSpacing(read(f)).map(({ line, text }) => `${rel(f)}:${line}: ${text.trim()}`),
  );
  assert.deepEqual(offenders, [], 'Spacing uses the fluid tokens in src/styles/global.css, e.g. var(--space-s).');
});

test('no literal font sizes or line heights outside global.css (use --step-* and --leading-*)', async () => {
  const { typeLiterals } = await import('./hygiene-rules.mjs');
  const files = ['blocks', 'components', 'layouts', 'pages'].flatMap((d) =>
    walk(join(ROOT, 'src', d), (p) => p.endsWith('.astro')),
  );
  const offenders = files.flatMap((f) =>
    typeLiterals(read(f)).map(({ line, text }) => `${rel(f)}:${line}: ${text.trim()}`),
  );
  assert.deepEqual(
    offenders,
    [],
    'Type uses the scale in src/styles/global.css, e.g. var(--step-0) and var(--leading-body).',
  );
});
