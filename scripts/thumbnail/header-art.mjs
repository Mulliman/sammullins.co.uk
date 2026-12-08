#!/usr/bin/env node
// Renders the art for a page's header: a small emblem above the title and a decorative backdrop behind it
// (AIdvent Day 8's submarine and sea, then the other days and the home page). Each design is a standalone
// SVG next to its cover design:
//
//   scripts/thumbnail/designs/<slug>/header-emblem.svg    transparent; 16:9 for articles, square for the home hero
//   scripts/thumbnail/designs/<slug>/header-backdrop.svg  2400 x 960, kept dark where the text sits
//
// Usage: node scripts/thumbnail/header-art.mjs <slug...> [--out .thumbnails]
// Writes .thumbnails/<slug>/<slug>-emblem.png and <slug>-backdrop.png (git-ignored) at the SVG's
// size, then prints the scripts/media/add.mjs command that turns them into AVIF masters.
// Local files only: any http(s) request fails the render.

import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { chromium } from 'playwright';

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const { values: args, positionals: slugs } = parseArgs({
  allowPositionals: true,
  options: { out: { type: 'string', default: '.thumbnails' } },
});
if (slugs.length === 0) {
  console.error('Usage: node scripts/thumbnail/header-art.mjs <slug...> [--out .thumbnails]');
  process.exit(1);
}

const browser = await chromium.launch();
let failed = false;
try {
  for (const slug of slugs) {
    const designs = join(REPO, 'scripts/thumbnail/designs', slug);
    const outDir = resolve(REPO, args.out, slug);
    mkdirSync(outDir, { recursive: true });
    const written = [];
    for (const kind of ['emblem', 'backdrop']) {
      const file = join(designs, `header-${kind}.svg`);
      if (!existsSync(file)) continue;
      const svg = readFileSync(file, 'utf8');
      const width = Number(/<svg[^>]*\swidth="(\d+)"/.exec(svg)?.[1]);
      const height = Number(/<svg[^>]*\sheight="(\d+)"/.exec(svg)?.[1]);
      if (!width || !height) throw new Error(`${file}: the <svg> needs width and height attributes`);
      const page = await browser.newPage({ viewport: { width, height } });
      const remote = [];
      await page.route(/^https?:/, (route) => {
        remote.push(route.request().url());
        return route.abort();
      });
      await page.goto(pathToFileURL(file).href);
      await page.waitForLoadState('networkidle');
      if (remote.length) throw new Error(`${file}: fetched ${remote.join(', ')}`);
      const png = join(outDir, `${slug}-${kind}.png`);
      await page.screenshot({ path: png, omitBackground: kind === 'emblem' });
      await page.close();
      written.push(png);
    }
    if (written.length === 0) {
      console.error(`${slug}: no header-emblem.svg or header-backdrop.svg in ${designs}`);
      failed = true;
      continue;
    }
    console.log(
      JSON.stringify({ slug, written, next: `node scripts/media/add.mjs ${written.join(' ')} --to ${slug}` }),
    );
  }
} finally {
  await browser.close();
}
process.exit(failed ? 1 : 0);
