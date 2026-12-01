// Ticket 802: axe (WCAG 2.2 AA) on every built page, in light and dark themes, plus a 320px overflow check.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { relative } from 'node:path';
import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import { DIST, walk } from '../helpers.mjs';
import { serve } from './server.mjs';
import { WCAG_TAGS, applyModeInitScript, settlePage, readPageDiagnostics, formatViolations } from './axe-helpers.mjs';

const pages = walk(DIST, (p) => p.endsWith('index.html')).map(
  (p) =>
    '/' +
    relative(DIST, p)
      .split(/[\\/]/)
      .join('/')
      .replace(/index\.html$/, ''),
);

let browser, srv;
before(async () => {
  srv = await serve();
  browser = await chromium.launch();
});
after(async () => {
  await browser?.close();
  srv?.server.close();
});

for (const scheme of ['light', 'dark']) {
  test(`axe WCAG 2.2 AA (${scheme})`, async () => {
    const ctx = await browser.newContext({ colorScheme: scheme, reducedMotion: 'reduce' });
    const failures = [];
    try {
      await applyModeInitScript(ctx, scheme);
      for (const path of pages) {
        const page = await ctx.newPage();
        try {
          const csp = [];
          page.on('console', (m) => {
            if (/Content Security Policy/i.test(m.text())) csp.push(m.text());
          });
          await page.goto(srv.origin + path, { waitUntil: 'load' });
          await settlePage(page, { mode: scheme });
          const res = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
          if (res.violations.length) {
            const diagnostics = await readPageDiagnostics(page);
            failures.push(...formatViolations(path, res.violations, diagnostics));
          }
          for (const c of csp) failures.push(`${path} [csp] ${c.slice(0, 160)}`);
        } finally {
          await page.close();
        }
      }
    } finally {
      await ctx.close();
    }
    assert.deepEqual(failures, [], `\n${failures.join('\n')}`);
  });
}

test('no horizontal scroll at 320px', async () => {
  const ctx = await browser.newContext({ viewport: { width: 320, height: 640 }, reducedMotion: 'reduce' });
  const failures = [];
  try {
    for (const path of pages) {
      const page = await ctx.newPage();
      try {
        await page.goto(srv.origin + path, { waitUntil: 'load' });
        await settlePage(page);
        const over = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
        if (over > 1) failures.push(`${path}: overflows by ${over}px`);
      } finally {
        await page.close();
      }
    }
  } finally {
    await ctx.close();
  }
  assert.deepEqual(failures, []);
});
