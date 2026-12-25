// Ticket 1507: social-video.mjs --clip mode helpers and end-to-end render verification.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import sharp from 'sharp';
import { ROOT } from './helpers.mjs';
import {
  SIZE,
  PHONE_LAYOUT,
  parseTimecode,
  parseSegmentSpec,
  normalizeSegment,
  computeClipTimeline,
  buildClipOverlayHtml,
} from '../scripts/thumbnail/social-video.mjs';

const SCRIPT = join(ROOT, 'scripts', 'thumbnail', 'social-video.mjs');
const hasFfmpeg =
  spawnSync('ffmpeg', ['-version'], { stdio: 'ignore' }).status === 0 &&
  spawnSync('ffprobe', ['-version'], { stdio: 'ignore' }).status === 0;

const tempDirs = [];
after(() => {
  for (const dir of tempDirs) rmSync(dir, { recursive: true, force: true });
});

test('parseTimecode handles numeric seconds and mm:ss strings', () => {
  assert.equal(parseTimecode(12.5), 12.5);
  assert.equal(parseTimecode('4.2'), 4.2);
  assert.equal(parseTimecode('0:15'), 15);
  assert.equal(parseTimecode('1:02.5'), 62.5);
  assert.throws(() => parseTimecode('-1'));
  assert.throws(() => parseTimecode('not-a-time'));
});

test('parseSegmentSpec parses start-end, optional speed and label', () => {
  assert.deepEqual(parseSegmentSpec('0-6@2:Snap the shelf'), {
    start: 0,
    end: 6,
    speed: 2,
    label: 'Snap the shelf',
  });
  assert.deepEqual(parseSegmentSpec('0:08-0:16@2.5:Review: matches'), {
    start: 8,
    end: 16,
    speed: 2.5,
    label: 'Review: matches',
  });
  assert.deepEqual(parseSegmentSpec('2-5'), { start: 2, end: 5, speed: 1, label: '' });
  assert.throws(() => parseSegmentSpec('5-2'));
  assert.throws(() => parseSegmentSpec('0-5@0'));
});

test('normalizeSegment applies fallback labels and validates bounds', () => {
  const seg = normalizeSegment({ start: '0:02', end: '0:08', speed: 2 }, 0, ['Scan the shelf']);
  assert.deepEqual(seg, { start: 2, end: 8, speed: 2, label: 'Scan the shelf' });
  assert.throws(() => normalizeSegment({ start: 5, end: 5 }, 0));
});

test('computeClipTimeline scales segment speeds down to fit --max-secs', () => {
  const natural = computeClipTimeline({
    segments: [
      { start: 0, end: 8, speed: 1, label: 'Step one' },
      { start: 8, end: 16, speed: 1, label: 'Step two' },
    ],
    titleSecs: 2.4,
    outroSecs: 3.0,
  });
  assert.equal(natural.total, 20.2);

  const capped = computeClipTimeline({
    segments: [
      { start: 0, end: 8, speed: 1, label: 'Step one' },
      { start: 8, end: 16, speed: 1, label: 'Step two' },
    ],
    titleSecs: 2.4,
    outroSecs: 3.0,
    maxSecs: 12,
  });
  assert.ok(capped.total <= 12.05, `expected <= 12s, got ${capped.total}s`);
  assert.ok(capped.segments[0].speed > 1, 'speed should scale up to meet maxSecs');
});

test('buildClipOverlayHtml includes rounded phone cutout mask, label and progress dots', () => {
  const html = buildClipOverlayHtml({
    fontUrl: 'file:///font.woff2',
    accent: '#8fe6d4',
    title: 'Scanning books',
    label: 'Snap & check <books>',
    stepIndex: 1,
    stepCount: 3,
  });
  assert.match(html, new RegExp(`rx="${PHONE_LAYOUT.screenR}"`));
  assert.match(html, /id="cutout"/);
  assert.match(html, /Snap &amp; check &lt;books&gt;/);
  assert.equal((html.match(/class="d on"/g) ?? []).length, 2);
  assert.equal((html.match(/class="d"/g) ?? []).length, 1);
});

test(
  'social-video.mjs --clip renders a 1080x1080 H.264 yuv420p MP4 under --max-secs, and slideshow mode stays intact',
  { skip: !hasFfmpeg },
  async () => {
    const work = mkdtempSync(join(tmpdir(), 'social-video-1507-'));
    tempDirs.push(work);

    const outBase = join(work, 'out');
    const slug = 'clip-smoke-test';
    const slugDir = join(outBase, slug);

    // Build a synthetic 6s portrait screen recording (360x780) and a 1080x1080 outro PNG.
    const clipFile = join(work, 'demo.mp4');
    const gen = spawnSync(
      'ffmpeg',
      [
        '-hide_banner',
        '-loglevel',
        'error',
        '-f',
        'lavfi',
        '-i',
        'testsrc2=size=360x780:rate=30:duration=6',
        '-c:v',
        'libx264',
        '-pix_fmt',
        'yuv420p',
        '-y',
        clipFile,
      ],
      { encoding: 'utf8' },
    );
    assert.equal(gen.status, 0, gen.stderr);

    const outroBuf = await sharp({
      create: { width: SIZE, height: SIZE, channels: 4, background: { r: 14, g: 26, b: 51, alpha: 1 } },
    })
      .png()
      .toBuffer();
    const clipOutDir = join(outBase, slug);
    spawnSync('node', ['-e', `require('node:fs').mkdirSync(${JSON.stringify(clipOutDir)}, { recursive: true })`]);
    writeFileSync(join(clipOutDir, 'social.png'), outroBuf);

    const configPath = join(work, 'clip-config.json');
    writeFileSync(
      configPath,
      JSON.stringify({
        clip: './demo.mp4',
        titleSecs: 1.5,
        outroSecs: 1.5,
        maxSecs: 7,
        segments: [
          { start: 0, end: 3, speed: 1, label: 'Point the camera' },
          { start: 3, end: 6, speed: 1, label: 'Confirm matches' },
        ],
      }),
    );

    const clipRun = spawnSync(
      process.execPath,
      [SCRIPT, '--slug', slug, '--title', 'Clip mode demo', '--day', '21', '--clip', configPath, '--out', outBase],
      { encoding: 'utf8' },
    );
    assert.equal(clipRun.status, 0, `${clipRun.stdout}\n${clipRun.stderr}`);

    const clipOut = join(slugDir, 'social.mp4');
    assert.ok(existsSync(clipOut), 'expected social.mp4 to be created');

    const probe = spawnSync(
      'ffprobe',
      [
        '-v',
        'error',
        '-show_entries',
        'stream=codec_type,codec_name,width,height,pix_fmt:format=duration',
        '-of',
        'json',
        clipOut,
      ],
      { encoding: 'utf8' },
    );
    assert.equal(probe.status, 0, probe.stderr);
    const meta = JSON.parse(probe.stdout);
    const video = meta.streams.find((s) => s.codec_type === 'video');
    const audio = meta.streams.find((s) => s.codec_type === 'audio');
    assert.equal(video.codec_name, 'h264');
    assert.equal(video.width, SIZE);
    assert.equal(video.height, SIZE);
    assert.equal(video.pix_fmt, 'yuv420p');
    assert.equal(audio.codec_name, 'aac');
    assert.ok(Number(meta.format.duration) <= 7.2, `expected duration <= 7.2s, got ${meta.format.duration}s`);

    // Verify existing slideshow mode (no --clip) still works unchanged.
    const slideSlug = 'slide-smoke-test';
    const slideDir = join(outBase, slideSlug);
    spawnSync('node', ['-e', `require('node:fs').mkdirSync(${JSON.stringify(slideDir)}, { recursive: true })`]);
    writeFileSync(join(slideDir, 'social.png'), outroBuf);

    const slideRun = spawnSync(
      process.execPath,
      [
        SCRIPT,
        '--slug',
        slideSlug,
        '--title',
        'Slideshow demo',
        '--heading',
        'First point',
        '--heading',
        'Second point',
        '--title-secs',
        '1.2',
        '--card-secs',
        '1.0',
        '--outro-secs',
        '1.2',
        '--no-audio',
        '--out',
        outBase,
      ],
      { encoding: 'utf8' },
    );
    assert.equal(slideRun.status, 0, `${slideRun.stdout}\n${slideRun.stderr}`);
    assert.ok(existsSync(join(slideDir, 'social.mp4')), 'expected slideshow social.mp4');
  },
);
