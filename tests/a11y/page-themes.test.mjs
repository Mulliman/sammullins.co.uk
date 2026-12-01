// Ticket 1307 (kept when visual regression was dropped): axe (WCAG 2.2 AA, same tags as axe.test.mjs) on every ready style guide page in every
// page theme, in light and dark. The page theme and mode are set the way the switcher sets them.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import { styleGuideReadyPaths, pageThemeNames } from '../helpers.mjs';
import { serve } from './server.mjs';
import { WCAG_TAGS, applyModeInitScript, settlePage, readPageDiagnostics, formatViolations } from './axe-helpers.mjs';

const pages = styleGuideReadyPaths();
const themes = pageThemeNames();

let browser, srv;
before(async () => {
  srv = await serve();
  browser = await chromium.launch();
});
after(async () => {
  await browser?.close();
  srv?.server.close();
});

for (const mode of ['light', 'dark']) {
  for (const theme of themes) {
    test(`axe WCAG 2.2 AA on guide pages: page theme ${theme}, ${mode}`, async () => {
      const ctx = await browser.newContext({ colorScheme: mode, reducedMotion: 'reduce' });
      const failures = [];
      try {
        await applyModeInitScript(ctx, mode);
        for (const path of pages) {
          const page = await ctx.newPage();
          try {
            await page.goto(`${srv.origin}${path}?${new URLSearchParams({ mode, theme })}`, { waitUntil: 'load' });
            await settlePage(page, { mode, pageTheme: theme, expectSwitcher: true });
            const res = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
            if (res.violations.length) {
              const diagnostics = await readPageDiagnostics(page);
              failures.push(...formatViolations(path, res.violations, diagnostics));
            }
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
}
