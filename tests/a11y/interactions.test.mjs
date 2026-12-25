// Behaviour checks for the interactive pieces: the embed facade (309), the gallery lightbox (304)
// and the console secret (903). Runs against the built site, like axe.test.mjs.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { gzipSync } from 'node:zlib';
import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import { serve } from './server.mjs';
import { WCAG_TAGS, settlePage, readPageDiagnostics, formatViolations } from './axe-helpers.mjs';

// The embed and the gallery are on the style guide's media group page.
const DEMO = '/style-guide/components/media/';
let browser, srv;
before(async () => {
  srv = await serve();
  browser = await chromium.launch();
});
after(async () => {
  await browser?.close();
  srv?.server.close();
});

/** A page that records, and blocks, every request that leaves the local server. */
async function isolatedPage(ctx) {
  const page = await ctx.newPage();
  const external = [];
  await page.route('**/*', (route) => {
    const url = route.request().url();
    if (url.startsWith(srv.origin)) return route.continue();
    external.push(url);
    return route.abort();
  });
  return { page, external };
}

test('embed: no requests to Google or YouTube before the click, and the iframe has a title', async () => {
  const ctx = await browser.newContext();
  const { page, external } = await isolatedPage(ctx);
  await page.goto(srv.origin + DEMO, { waitUntil: 'networkidle' });
  assert.deepEqual(
    external.filter((u) => /google|youtube|ytimg|gstatic/.test(u)),
    [],
    'third-party requests before the click',
  );
  assert.equal(await page.locator('[data-embed] iframe').count(), 0, 'no iframe before the click');

  await page.locator('[data-embed] .embed__link').first().click();
  const iframe = page.locator('[data-embed] iframe').first();
  await iframe.waitFor({ state: 'attached' });
  assert.match((await iframe.getAttribute('title')) ?? '', /\S/, 'iframe needs a title');
  assert.match((await iframe.getAttribute('src')) ?? '', /^https:\/\/www\.youtube-nocookie\.com\//);
  await ctx.close();
});

test('gallery: without JS every thumbnail links to a full-size image', async () => {
  const ctx = await browser.newContext({ javaScriptEnabled: false });
  const page = await ctx.newPage();
  await page.goto(srv.origin + DEMO, { waitUntil: 'load' });
  const hrefs = await page.locator('[data-gallery] a.gallery__link').evaluateAll((as) => as.map((a) => a.href));
  assert.ok(hrefs.length > 0, 'expected gallery links');
  for (const href of hrefs) {
    const res = await page.request.get(href);
    assert.equal(res.status(), 200, href);
    assert.match(res.headers()['content-type'] ?? '', /^image\//, href);
  }
  await ctx.close();
});

test('gallery: the lightbox works by keyboard and passes axe', async () => {
  const ctx = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await page.goto(srv.origin + DEMO, { waitUntil: 'load' });
  const first = page.locator('[data-gallery] a.gallery__link').first();
  await first.focus();
  await page.keyboard.press('Enter');
  const dialog = page.locator('dialog[data-lightbox][open]').first();
  await dialog.waitFor();
  const count = dialog.locator('.lightbox__count');
  const before = await count.textContent();
  await page.keyboard.press('ArrowRight');
  assert.notEqual(await count.textContent(), before, 'ArrowRight moves to the next image');

  await settlePage(page);
  const res = await new AxeBuilder({ page }).include('dialog[data-lightbox][open]').withTags(WCAG_TAGS).analyze();
  const failures = res.violations.length
    ? formatViolations(`${DEMO} (lightbox)`, res.violations, await readPageDiagnostics(page))
    : [];
  assert.deepEqual(failures, [], `\n${failures.join('\n')}`);

  await page.keyboard.press('Escape');
  await dialog.waitFor({ state: 'detached' }).catch(() => {});
  assert.equal(await page.locator('dialog[data-lightbox][open]').count(), 0, 'Escape closes the lightbox');
  assert.ok(await first.evaluate((a) => a === document.activeElement), 'focus returns to the thumbnail');
  await ctx.close();
});

test('gallery: its script is at most 5 KB gzipped', async () => {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  await page.goto(srv.origin + DEMO, { waitUntil: 'load' });
  const scripts = await page.evaluate(async () => {
    const out = [];
    for (const s of document.querySelectorAll('script[type="module"]')) {
      const code = s.src ? await (await fetch(s.src)).text() : s.textContent;
      if (code.includes('data-lightbox')) out.push(code);
    }
    return out;
  });
  assert.equal(scripts.length, 1, 'expected one gallery script');
  const size = gzipSync(scripts[0]).length;
  assert.ok(size <= 5 * 1024, `gallery script is ${size} bytes gzipped`);
  await ctx.close();
});

test('console secret: greets once, logs no errors, and unlock persists for the session', async () => {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  const logs = [];
  const errors = [];
  page.on('console', (m) => (m.type() === 'error' ? errors.push(m.text()) : logs.push(m.text())));
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(srv.origin + '/', { waitUntil: 'load' });
  assert.equal(logs.filter((l) => l.includes('/humans.txt')).length, 1, 'one greeting per page load');

  const result = await page.evaluate(() => window.unlock('pelican'));
  assert.match(result, /^Unlocked/);
  assert.equal(await page.evaluate(() => document.documentElement.dataset.secret), 'terminal');
  await page.goto(srv.origin + '/cv/', { waitUntil: 'load' });
  assert.equal(await page.evaluate(() => document.documentElement.dataset.secret), 'terminal', 'persists');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('theme: defaults to light even under system dark mode, and switches via the toggle', async () => {
  const ctx = await browser.newContext({ colorScheme: 'dark' });
  const page = await ctx.newPage();
  await page.goto(srv.origin + '/', { waitUntil: 'load' });

  const toggle = page.locator('[data-theme-toggle]');
  assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), undefined);
  assert.equal(await toggle.getAttribute('aria-pressed'), 'false');
  assert.equal(await page.evaluate(() => getComputedStyle(document.body).backgroundColor), 'rgb(255, 255, 255)');

  await toggle.click();
  assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), 'dark');
  assert.equal(await toggle.getAttribute('aria-pressed'), 'true');
  assert.equal(await page.evaluate(() => getComputedStyle(document.body).backgroundColor), 'rgb(18, 18, 18)');

  await page.goto(srv.origin + '/cv/', { waitUntil: 'load' });
  assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), 'dark', 'persists dark');
  assert.equal(await toggle.getAttribute('aria-pressed'), 'true');

  await toggle.click();
  assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), 'light');
  assert.equal(await toggle.getAttribute('aria-pressed'), 'false');
  await page.goto(srv.origin + '/', { waitUntil: 'load' });
  assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), 'light', 'persists light');
  await ctx.close();
});

test('style guide switcher: URL query params apply dark mode and page theme without localStorage', async () => {
  const ctx = await browser.newContext({ colorScheme: 'light', reducedMotion: 'reduce' });
  try {
    const page = await ctx.newPage();
    await page.goto(`${srv.origin}/style-guide/elements/?mode=dark&theme=xstatic`, { waitUntil: 'load' });
    await settlePage(page, { mode: 'dark', pageTheme: 'xstatic', expectSwitcher: true });

    assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), 'dark');
    assert.equal(await page.evaluate(() => document.documentElement.dataset.pageTheme), 'xstatic');
    assert.equal(await page.evaluate(() => getComputedStyle(document.body).backgroundColor), 'rgb(18, 18, 18)');
  } finally {
    await ctx.close();
  }
});

// Ticket 1508: "Load more" on a listing with a pageSize.
const cells = '.listing__grid > li';
const shownCells = (page) => page.locator(cells).evaluateAll((els) => els.filter((e) => e.checkVisibility()).length);

test('load more: shows a page at a time, moves focus, and Back keeps the list as it was', async () => {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  await page.goto(srv.origin + '/articles/', { waitUntil: 'load' });
  const total = await page.locator(cells).count();
  assert.ok(total > 24, 'expected at least three pages of articles');
  assert.equal(await shownCells(page), 12);

  const button = page.getByRole('button', { name: 'Load more' });
  await button.focus();
  await page.keyboard.press('Enter');
  assert.equal(await shownCells(page), 24);
  assert.equal(await page.locator('.listing__count').textContent(), `Showing 24 of ${total}`);
  assert.ok(
    await page
      .locator(cells)
      .nth(12)
      .evaluate((li) => li.contains(document.activeElement)),
    'focus is on the first new article',
  );

  await page.keyboard.press('Enter');
  await page.waitForURL(/\/articles\/.+/);
  await page.goBack({ waitUntil: 'load' });
  assert.equal(await shownCells(page), 24, 'Back keeps the loaded articles');

  while (await button.isVisible()) await button.click();
  assert.equal(await shownCells(page), total);
  await ctx.close();
});

test('load more: without JS every article shows and there is no button', async () => {
  const ctx = await browser.newContext({ javaScriptEnabled: false });
  const page = await ctx.newPage();
  await page.goto(srv.origin + '/articles/', { waitUntil: 'load' });
  assert.equal(await page.locator(cells).filter({ visible: true }).count(), await page.locator(cells).count());
  assert.equal(await page.getByRole('button', { name: 'Load more' }).count(), 0);
  await ctx.close();
});

test('articles page: the archive is closed until opened', async () => {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  await page.goto(srv.origin + '/articles/', { waitUntil: 'load' });
  const archive = page.locator('details', { hasText: 'From the archive' });
  const rows = archive.locator('.listing__row');
  assert.ok((await rows.count()) > 0);
  assert.equal(await rows.first().isVisible(), false);
  await archive.locator('summary').focus();
  await page.keyboard.press('Enter');
  await rows.first().waitFor({ state: 'visible' });
  await ctx.close();
});

test('logoWall strip: <= 160px tall at 1280px, transparent in light and dark themes (ticket 311)', async () => {
  for (const mode of ['light', 'dark']) {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    try {
      await page.goto(`${srv.origin}/style-guide/components/figures-and-logos/?mode=${mode}`, { waitUntil: 'load' });
      await settlePage(page, { mode, pageTheme: 'default', expectSwitcher: true });
      const stripTab = page.getByRole('tab', { name: /Strip/i });
      if (await stripTab.count()) await stripTab.click();
      const strip = page.locator('ul.logos--strip');
      await strip.waitFor({ state: 'visible' });
      const box = await strip.boundingBox();
      assert.ok(
        box && box.height > 0 && box.height <= 160,
        `${mode}: expected strip height <= 160px, got ${box?.height}`,
      );
      const itemBg = await strip
        .locator('.logos__item')
        .first()
        .evaluate((el) => getComputedStyle(el).backgroundColor);
      assert.equal(itemBg, 'rgba(0, 0, 0, 0)', `${mode}: strip items must not have opaque tiles`);
      const imgFilter = await strip
        .locator('img')
        .first()
        .evaluate((el) => getComputedStyle(el).filter);
      if (mode === 'dark') {
        assert.match(imgFilter, /invert\(1\)/, 'dark mode strip logos should invert to stay readable');
      }
    } finally {
      await ctx.close();
    }
  }
});

test('articles and software index pages work without JS, filter articles/notes, and link to archive (ticket 315)', async () => {
  const ctx = await browser.newContext({ javaScriptEnabled: false });
  try {
    const articlesPage = await ctx.newPage();
    await articlesPage.goto(srv.origin + '/articles/', { waitUntil: 'load' });
    const total = await articlesPage.locator(cells).count();
    assert.ok(total > 0, 'expected articles on /articles/');
    assert.equal(await articlesPage.locator(cells).filter({ visible: true }).count(), total);

    // Zero-JS radio filter switches cleanly to Notes and back to Articles.
    await articlesPage.locator('.listing__option', { hasText: 'Notes' }).click();
    assert.equal(await articlesPage.locator(`${cells}[data-kind="article"]`).filter({ visible: true }).count(), 0);
    await articlesPage.locator('.listing__option', { hasText: 'Articles' }).click();
    assert.equal(
      await articlesPage.locator(`${cells}[data-kind="article"]`).filter({ visible: true }).count(),
      await articlesPage.locator(`${cells}[data-kind="article"]`).count(),
    );

    // Explicit link to /archive/ at the end of /articles/.
    const archiveLink = articlesPage.locator('a[href="/archive/"]');
    assert.ok((await archiveLink.count()) > 0, 'expected link to /archive/ on /articles/');

    // Software index page shows active project cards and earlier projects compact list without JS.
    const softwarePage = await ctx.newPage();
    await softwarePage.goto(srv.origin + '/software/', { waitUntil: 'load' });
    assert.ok((await softwarePage.locator('.card').count()) >= 5, 'expected active software cards');
    const earlierHeading = softwarePage.getByRole('heading', { name: 'Earlier projects' });
    await earlierHeading.waitFor({ state: 'visible' });
    assert.ok(
      (await softwarePage.locator('.listing__list a[href="/software/sage-of-empires/"]').count()) > 0,
      'expected Sage of Empires in the Earlier projects compact list',
    );
  } finally {
    await ctx.close();
  }
});
