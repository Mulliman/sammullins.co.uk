// Shared helpers for the Playwright + axe-core accessibility suite.
// Keeps theme readiness, font/paint settling and violation diagnostics consistent across
// axe.test.mjs, page-themes.test.mjs and interactions.test.mjs.

export const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

/**
 * Seed localStorage.theme before any page script runs in a BrowserContext.
 * BaseLayout's inline <head> script reads localStorage.theme before first paint, so dark-mode
 * pages never paint in light mode first and race a late theme flip against axe-core.
 */
export async function applyModeInitScript(ctx, mode) {
  await ctx.addInitScript((m) => {
    try {
      if (m === 'dark') localStorage.setItem('theme', 'dark');
      else localStorage.removeItem('theme');
    } catch {
      // Storage blocked: fall back to page defaults.
    }
  }, mode);
}

/**
 * Wait until expected theme attributes (and optional style guide switcher buttons), webfonts,
 * finite animations/transitions and two paint frames have settled before running axe or layout checks.
 */
export async function settlePage(page, { mode, pageTheme, expectSwitcher = false } = {}) {
  if (mode !== undefined || pageTheme !== undefined || expectSwitcher) {
    await page.waitForFunction(
      ({ expectedMode, expectedPageTheme, checkSwitcher }) => {
        const root = document.documentElement;
        if (expectedMode !== undefined) {
          const actualMode = root.dataset.theme === 'dark' ? 'dark' : 'light';
          if (actualMode !== expectedMode) return false;
        }
        if (expectedPageTheme !== undefined) {
          const actualTheme = root.dataset.pageTheme ?? 'default';
          if (actualTheme !== expectedPageTheme) return false;
        }
        if (checkSwitcher) {
          const modeBtn = document.querySelector(`[data-theme-switcher] [data-mode="${expectedMode}"]`);
          const themeBtn = document.querySelector(
            `[data-theme-switcher] [data-page-theme-option="${expectedPageTheme}"]`,
          );
          if (modeBtn?.getAttribute('aria-pressed') !== 'true') return false;
          if (themeBtn?.getAttribute('aria-pressed') !== 'true') return false;
        }
        return true;
      },
      { expectedMode: mode, expectedPageTheme: pageTheme, checkSwitcher: expectSwitcher },
    );
  }

  await page.evaluate(async () => {
    if (document.fonts?.ready) {
      await document.fonts.ready;
    }
    if (typeof document.getAnimations === 'function') {
      const finite = document
        .getAnimations()
        .filter((a) => a.effect?.getTiming?.().iterations !== Infinity)
        .map((a) => a.finished);
      if (finite.length) await Promise.allSettled(finite);
    }
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  });
}

/** Read the active theme attributes, computed body colours and font state for failure diagnostics. */
export async function readPageDiagnostics(page) {
  return page.evaluate(() => {
    const root = document.documentElement;
    const bodyStyle = getComputedStyle(document.body);
    return {
      theme: root.dataset.theme ?? 'unset',
      pageTheme: root.dataset.pageTheme ?? 'unset',
      bodyBg: bodyStyle.backgroundColor,
      bodyColor: bodyStyle.color,
      fonts: document.fonts?.status ?? 'unknown',
    };
  });
}

/** Extract axe colour-contrast (or general check) detail from a failing node. */
function describeNode(node) {
  if (!node) return '';
  const target = Array.isArray(node.target) ? node.target.join(' ') : String(node.target ?? '');
  const checks = [...(node.any ?? []), ...(node.all ?? []), ...(node.none ?? [])];
  const contrast = checks.find((c) => c?.data && ('fgColor' in c.data || 'bgColor' in c.data));
  if (contrast?.data) {
    const { fgColor, bgColor, contrastRatio, expectedContrastRatio } = contrast.data;
    const parts = [
      fgColor ? `fg=${fgColor}` : null,
      bgColor ? `bg=${bgColor}` : null,
      contrastRatio !== undefined ? `ratio=${contrastRatio}` : null,
      expectedContrastRatio ? `expected=${expectedContrastRatio}` : null,
    ].filter(Boolean);
    return `${target} (${parts.join(' ')})`;
  }
  const summary = typeof node.failureSummary === 'string' ? node.failureSummary.replace(/\s+/g, ' ').trim() : '';
  return summary ? `${target} (${summary.slice(0, 140)})` : target;
}

/** Format axe violations with target selectors, colour-contrast fg/bg values and page theme state. */
export function formatViolations(path, violations, diagnostics) {
  const ctx = diagnostics
    ? ` [html data-theme=${diagnostics.theme} data-page-theme=${diagnostics.pageTheme}; body=${diagnostics.bodyColor} on ${diagnostics.bodyBg}; fonts=${diagnostics.fonts}]`
    : '';
  return violations.map((v) => {
    const sample = v.nodes.slice(0, 3).map(describeNode).filter(Boolean).join('; ');
    return `${path} [${v.id}] ${v.help} (${v.nodes.length}) e.g. ${sample}${ctx}`;
  });
}
