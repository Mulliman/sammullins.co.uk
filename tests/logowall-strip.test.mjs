// Ticket 311: transparent client logo AVIF masters and logoWall strip variant.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import { ROOT, componentGroupsHtml } from './helpers.mjs';

const TRANSPARENT_DIR = join(ROOT, 'src', 'assets', 'media', 'logos-transparent');
const EXPECTED_SLUGS = [
  'action-on-hearing-loss',
  'royal-college-of-surgeons',
  'royal-national-lifeboat-institution',
  'walk-your-socks-off',
  'mace',
  'channel-4',
  'clarion-housing',
  'city-and-guilds',
  'haart',
  'farrow-and-ball',
  'healthspan',
  'insight-vacations',
];

test('all 12 transparent client logo masters exist as alpha-enabled AVIFs with no EXIF', async () => {
  assert.ok(existsSync(TRANSPARENT_DIR), 'src/assets/media/logos-transparent/ is missing');
  const files = readdirSync(TRANSPARENT_DIR).filter((f) => f.endsWith('.avif'));
  for (const slug of EXPECTED_SLUGS) {
    const file = `${slug}.avif`;
    assert.ok(files.includes(file), `missing transparent logo master: ${file}`);
    const meta = await sharp(join(TRANSPARENT_DIR, file)).metadata();
    assert.equal(meta.format, 'heif', `${file} should be AVIF`);
    assert.equal(meta.hasAlpha, true, `${file} should have an alpha channel`);
    assert.ok(!meta.exif || meta.exif.length === 0, `${file} must not carry EXIF`);
  }
});

test('logoWall strip example renders full client names in alt text with no abbreviations', () => {
  const html = componentGroupsHtml();
  const stripMatch = html.match(/<ul class="logos logos--strip"[^>]*>([\s\S]*?)<\/ul>/);
  assert.ok(stripMatch, 'expected rendered logos--strip list in the style guide');
  const alts = [...stripMatch[1].matchAll(/<img\b[^>]*\balt="([^"]*)"/g)].map((m) => m[1]);
  assert.equal(alts.length, 12, 'expected 12 logos in the strip example');
  for (const abbr of ['AHL', 'RCS', 'RNLI', 'WYSO', 'CG', 'FAB', 'HS', 'IV']) {
    assert.ok(!alts.includes(abbr), `abbreviation "${abbr}" should not be used as logo alt text`);
  }
  assert.ok(alts.includes('Action on Hearing Loss'));
  assert.ok(alts.includes('Royal National Lifeboat Institution'));
  assert.ok(alts.includes('Walk Your Socks Off for Guide Dogs'));
});
