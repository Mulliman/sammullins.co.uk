#!/usr/bin/env node
// Nightly scheduled publish. Production builds leave out content dated in the future (src/lib/scheduled.ts),
// so a dated post only goes live when the site is rebuilt on or after its date. This finds content whose
// `date:` has just arrived and, if there is any, asks Netlify to rebuild production through a build hook.
//
// Usage:
//   node scripts/scheduled-publish.mjs            # trigger the build hook if anything is due
//   node scripts/scheduled-publish.mjs --dry-run  # only report what is due
//
// Env: NETLIFY_BUILD_HOOK (a Netlify build hook URL for the production branch, stored as a repo secret).

import { readFileSync, readdirSync, appendFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { pathToFileURL } from 'node:url';

/** Collections whose loaders hold future-dated entries (see src/content.config.ts). */
export const SCHEDULED_DIRS = ['src/content/articles', 'src/content/albums'];

/** How far back "just arrived" reaches: a day plus slack, so one missed or failed night is caught. */
export const WINDOW_MS = 26 * 60 * 60 * 1000;

/** The top-level front matter `date:`, read the way Astro's `z.coerce.date()` does. Undefined if none. */
export function frontMatterDate(markdown) {
  const fm = markdown.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!fm) return undefined;
  const line = fm[1].match(/^date\s*:\s*(.+?)\s*(#.*)?$/m);
  if (!line) return undefined;
  const raw = line[1].replace(/^['"]|['"]$/g, '');
  const d = new Date(raw);
  return Number.isNaN(d.getTime()) ? undefined : d;
}

/**
 * Entries that became publishable in the window before `now`: dated after `now - windowMs` and not after `now`.
 * @param {Array<{ path: string, date: Date | undefined }>} entries
 */
export function dueEntries(entries, now, windowMs = WINDOW_MS) {
  const from = now.getTime() - windowMs;
  return entries.filter((e) => e.date && e.date.getTime() > from && e.date.getTime() <= now.getTime());
}

function listMarkdown(dir) {
  let out = [];
  for (const d of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, d.name);
    if (d.isDirectory()) out = out.concat(listMarkdown(p));
    else if (d.name.endsWith('.md')) out.push(p);
  }
  return out;
}

async function main({ dryRun }) {
  const root = process.cwd();
  const entries = SCHEDULED_DIRS.flatMap((dir) =>
    listMarkdown(join(root, dir)).map((p) => ({
      path: relative(root, p).replaceAll('\\', '/'),
      date: frontMatterDate(readFileSync(p, 'utf8')),
    })),
  );
  const due = dueEntries(entries, new Date());
  const lines = ['## Scheduled publish', ''];

  if (!due.length) {
    lines.push('Nothing dated in the last day; no rebuild needed.');
  } else {
    lines.push(...due.map((e) => `- ${e.path} (dated ${e.date.toISOString()})`), '');
    const hook = process.env.NETLIFY_BUILD_HOOK;
    if (dryRun) {
      lines.push('Dry run: would trigger the Netlify production build.');
    } else if (!hook) {
      lines.push('**NETLIFY_BUILD_HOOK is not set, so nothing was published.** Add the secret, then run this again.');
      process.exitCode = 1;
    } else {
      const res = await fetch(hook, { method: 'POST' });
      if (!res.ok) {
        lines.push(`**Netlify build hook failed: HTTP ${res.status}.**`);
        process.exitCode = 1;
      } else {
        lines.push('Triggered the Netlify production build.');
      }
    }
  }

  const out = lines.join('\n');
  console.log(out);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, out + '\n');
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  await main({ dryRun: process.argv.includes('--dry-run') });
}
