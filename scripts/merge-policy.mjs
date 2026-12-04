#!/usr/bin/env node
// Merge policy (ticket 807): sorts a change into a risk tier, so only the changes that need Sam wait
// for him. The rules are in _docs/decisions.md (AI authoring workflow) and AGENTS.md rule 1.
//
//   Tier 0  bots and bookkeeping: Renovate non-major updates, tickets and docs. Auto-merge on green.
//   Tier 1  code: the agent that opened it may merge once every required check is green.
//   Tier 2  Sam: content, URLs, hosting and security, CI, dependencies, and the rules agents follow.
//           Passes only once Sam adds the `sam-approved` label after the latest push.
//
// Usage:
//   node scripts/merge-policy.mjs                    # this branch against origin/main (local, no gh)
//   node scripts/merge-policy.mjs --base main        # against another base
//   node scripts/merge-policy.mjs --pr 42            # a PR, through gh (files, labels, author, approval)
//   node scripts/merge-policy.mjs --pr 42 --enforce  # exit 1 if it is tier 2 without approval (CI)
//
// CI runs it from the base branch (pull_request_target), never from the PR, so a PR can't loosen the
// policy that judges it: a change to this file is itself tier 2.

import { execFileSync } from 'node:child_process';
import { appendFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

export const APPROVAL_LABEL = 'sam-approved';
export const MAJOR_LABEL = 'major';
const BOTS = new Set(['renovate[bot]', 'app/renovate', 'renovate']);

/** Paths that always need Sam. Each entry: [pattern, reason]. */
export const SAM_PATHS = [
  // The style guide's examples are component demos, not Sam's words.
  [/^src\/content\/(?!style-guide\/)/, 'site content (Sam’s words and name)'],
  [/^src\/data\//, 'nav, socials or redirects (URLs must never break)'],
  [/^(netlify\.toml$|netlify\/)/, 'hosting, headers or CSP'],
  [/^astro\.config\.mjs$/, 'Astro config, CSP directives or integrations'],
  [/^integrations\//, 'build hooks (redirects, noindex until live)'],
  [/^public\/(_headers|_redirects|robots\.txt|\.well-known\/)/, 'headers, redirects or robots'],
  [/^public\/js\//, 'first-party browser scripts (loaded under script-src self)'],
  [/^\.github\/(workflows|actions)\//, 'CI or its gates'],
  [/^(package\.json|pnpm-lock\.yaml|pnpm-workspace\.yaml|\.npmrc|\.nvmrc)$/, 'dependencies or toolchain'],
  [/^renovate\.json$/, 'dependency automation'],
  [/^(AGENTS|CLAUDE)\.md$/, 'the rules agents follow'],
  [/^\.claude\/settings(\.local)?\.json$/, 'agent permissions'],
  [/^_docs\/(decisions|voice)\.md$/, 'the decisions record or voice guide'],
  [
    /^(scripts\/merge-policy\.mjs|scripts\/merge-schedule-sweep\.mjs|scripts\/merge-gate-health\.mjs|tests\/merge-policy\.test\.mjs)$/,
    'the merge policy itself',
  ],
  [/^tests\/hygiene(-rules)?(\.test)?\.mjs$/, 'security and hygiene regression guards'],
  [/^(LICENSE[^/]*|SECURITY\.md)$/, 'licence or security policy'],
];

/** Files Renovate is allowed to touch on a Tier 0 non-major auto-merge PR. */
const RENOVATE_PATHS = [
  /^(package\.json|pnpm-lock\.yaml|pnpm-workspace\.yaml)$/,
  /^\.github\/(workflows|actions)\/.+\.ya?ml$/,
];

/** Bookkeeping that can't change the site. Mirrors the docs-only fast path in ci.yml. */
const DOCS =
  /^([^/]+\.md|LICENSE[^/]*|_tasks\/.+|_docs\/.+|\.github\/ISSUE_TEMPLATE\/.+|\.github\/PULL_REQUEST_TEMPLATE\.md)$/;

/**
 * @param {{ files: string[], author?: string, labels?: string[], commitAuthors?: string[] }} change
 * @returns {{ tier: 0 | 1 | 2, reasons: string[] }}
 */
export function classify({ files, author = '', labels = [], commitAuthors }) {
  if (BOTS.has(author)) {
    if (labels.includes(MAJOR_LABEL)) {
      return { tier: 2, reasons: ['Renovate major update'] };
    }
    const nonBotCommits = commitAuthors ? commitAuthors.filter((a) => !BOTS.has(a)) : [];
    const unexpectedFiles = files.filter((f) => !RENOVATE_PATHS.some((re) => re.test(f)));
    if (commitAuthors && commitAuthors.length === 0) {
      return { tier: 2, reasons: ['Renovate PR has no identifiable commits'] };
    }
    if (nonBotCommits.length || unexpectedFiles.length || files.length === 0) {
      const reasons = [];
      if (nonBotCommits.length) {
        reasons.push(`Renovate PR contains commits by non-bot author(s): ${[...new Set(nonBotCommits)].join(', ')}`);
      }
      for (const f of unexpectedFiles) reasons.push(`${f}: outside Renovate Tier 0 file allowlist`);
      if (files.length === 0) reasons.push('Renovate PR has no changed files');
      return { tier: 2, reasons };
    }
    return { tier: 0, reasons: ['Renovate non-major update (7-day release cooldown, full CI)'] };
  }
  const reasons = [];
  for (const f of files) {
    const hit = SAM_PATHS.find(([re]) => re.test(f));
    if (hit) reasons.push(`${f}: ${hit[1]}`);
  }
  if (reasons.length) return { tier: 2, reasons };
  if (files.length && files.every((f) => DOCS.test(f) && !f.startsWith('_docs/legacy/')))
    return { tier: 0, reasons: ['tickets and docs only'] };
  return { tier: 1, reasons: ['code and tooling; required checks are the review'] };
}

/**
 * Best server-side upper bound for when the PR's head commit arrived on GitHub.
 * Git commit committer dates are client-controlled (and can predate a push after rebases), so we also
 * include GitHub's earliest check-suite creation time for the head SHA, any force-push events, and
 * `now` when the current workflow run was triggered by a `synchronize` push event.
 * @param {{ committerDate?: string, forcePushes?: string[], checkSuiteDates?: string[], eventAction?: string, now?: string }} t
 */
export function latestPushTime({ committerDate, forcePushes = [], checkSuiteDates = [], eventAction = '', now }) {
  const validMs = (list) => list.map((d) => Date.parse(d)).filter((ms) => Number.isFinite(ms));
  const candidates = [...validMs([committerDate]), ...validMs(forcePushes)];
  const suiteTimes = validMs(checkSuiteDates);
  if (suiteTimes.length) candidates.push(Math.min(...suiteTimes));
  if (eventAction === 'synchronize') candidates.push(Date.parse(now ?? new Date().toISOString()));
  if (!candidates.length) return undefined;
  return new Date(Math.max(...candidates)).toISOString();
}

/**
 * Sam's approval counts only if it came after the latest push, so a later commit needs a fresh look.
 * @param {{ labeledBy?: string, labeledAt?: string, headPushedAt?: string, approvers: string[] }} a
 */
export function approved({ labeledBy, labeledAt, headPushedAt, approvers }) {
  if (!labeledBy || !approvers.includes(labeledBy)) return false;
  if (!labeledAt || !headPushedAt) return false;
  const labeledMs = Date.parse(labeledAt);
  const pushedMs = Date.parse(headPushedAt);
  if (!Number.isFinite(labeledMs) || !Number.isFinite(pushedMs)) return false;
  return labeledMs >= pushedMs;
}

// --- Schedule gate (PR `Merge after:` + future content front matter `date:`) ---------------------

export const SCHEDULE_TIMEZONE = 'Europe/London';
const DATED_CONTENT_FILE = /^src\/content\/(?!style-guide\/).+\.md$/;

export const isDatedContentFile = (filePath) => DATED_CONTENT_FILE.test(filePath);

const londonPartsFormatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: SCHEDULE_TIMEZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
});

function londonWallAsUtcMs(ms) {
  const parts = Object.fromEntries(londonPartsFormatter.formatToParts(new Date(ms)).map((p) => [p.type, p.value]));
  return Date.UTC(
    Number(parts.year),
    Number(parts.month) - 1,
    Number(parts.day),
    Number(parts.hour),
    Number(parts.minute),
    Number(parts.second),
  );
}

/**
 * Convert a Europe/London wall-clock date/time to a UTC ISO string.
 * Returns null if the calendar date or clock components are invalid (e.g. 2026-02-30).
 */
export function londonWallTimeToUtc(year, month, day, hour = 0, minute = 0, second = 0) {
  if (
    month < 1 ||
    month > 12 ||
    day < 1 ||
    day > 31 ||
    hour < 0 ||
    hour > 23 ||
    minute < 0 ||
    minute > 59 ||
    second < 0 ||
    second > 59
  ) {
    return null;
  }
  const target = Date.UTC(year, month - 1, day, hour, minute, second);
  const check = new Date(target);
  if (check.getUTCFullYear() !== year || check.getUTCMonth() !== month - 1 || check.getUTCDate() !== day) {
    return null;
  }
  let utcMs = target;
  for (let i = 0; i < 2; i += 1) {
    const offset = londonWallAsUtcMs(utcMs) - utcMs;
    utcMs = target - offset;
  }
  return new Date(utcMs).toISOString();
}

/** Format an ISO timestamp as `YYYY-MM-DD HH:MM Europe/London`. */
export function formatLondonTime(iso) {
  const ms = Date.parse(iso);
  if (!Number.isFinite(ms)) return String(iso);
  const parts = Object.fromEntries(londonPartsFormatter.formatToParts(new Date(ms)).map((p) => [p.type, p.value]));
  return `${parts.year}-${parts.month}-${parts.day} ${parts.hour}:${parts.minute} ${SCHEDULE_TIMEZONE}`;
}

/**
 * Parse a schedule date/time string into a UTC ISO timestamp.
 * - `YYYY-MM-DD` → `00:01` Europe/London.
 * - `YYYY-MM-DD HH:MM[:SS]` or `YYYY-MM-DDTHH:MM[:SS]` → Europe/London wall time.
 * - Full ISO-8601 with `Z` or `±HH:MM` → exact instant.
 * Returns null if invalid.
 */
export function parseScheduleDate(raw) {
  if (typeof raw !== 'string') return null;
  const cleaned = raw
    .split('<!--')[0]
    .trim()
    .replace(/^`(.+)`$/, '$1')
    .replace(/^(['"])(.+)\1$/, '$2')
    .trim();
  if (!cleaned) return null;

  const dateOnly = cleaned.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (dateOnly) {
    return londonWallTimeToUtc(Number(dateOnly[1]), Number(dateOnly[2]), Number(dateOnly[3]), 0, 1, 0);
  }

  const localDateTime = cleaned.match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(?::(\d{2}))?$/);
  if (localDateTime) {
    return londonWallTimeToUtc(
      Number(localDateTime[1]),
      Number(localDateTime[2]),
      Number(localDateTime[3]),
      Number(localDateTime[4]),
      Number(localDateTime[5]),
      Number(localDateTime[6] ?? 0),
    );
  }

  const withOffset = cleaned.match(
    /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?(Z|[+-]\d{2}:\d{2})$/i,
  );
  if (withOffset) {
    const [, y, m, d, H, M, S = '00'] = withOffset;
    if (!londonWallTimeToUtc(Number(y), Number(m), Number(d), Number(H), Number(M), Number(S))) return null;
    const ms = Date.parse(cleaned.replace(' ', 'T'));
    return Number.isFinite(ms) ? new Date(ms).toISOString() : null;
  }

  return null;
}

/**
 * Extract `Merge after: <date/time>` directives from a PR body (ignoring fenced code blocks).
 * @param {string} body
 * @returns {Array<{ at?: string, raw: string, source: string, error?: string }>}
 */
export function parseMergeAfter(body = '') {
  const holds = [];
  let inFence = false;
  for (const line of String(body ?? '').split(/\r?\n/)) {
    if (/^\s*(?:```|~~~)/.test(line)) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;
    const match = line.match(/^\s*(?:[-*]\s+)?(?:\*\*)?Merge[- ]after(?:\*\*)?\s*:(?:\*\*)?\s*(.+)$/i);
    if (!match) continue;
    const raw = match[1].split('<!--')[0].trim();
    if (!raw) continue;
    const at = parseScheduleDate(raw);
    if (at) {
      holds.push({ at, raw, source: 'PR body (Merge after)' });
    } else {
      holds.push({
        raw,
        source: 'PR body (Merge after)',
        error: `Invalid Merge after date "${raw}" (use YYYY-MM-DD or YYYY-MM-DD HH:MM)`,
      });
    }
  }
  return holds;
}

/**
 * Extract a top-level `date:` field from YAML front matter in a Markdown file.
 * @param {string} markdown
 * @param {string} filePath
 * @returns {{ at?: string, raw: string, source: string, error?: string } | null}
 */
export function parseFrontMatterDate(markdown, filePath) {
  const fm = String(markdown ?? '').match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  if (!fm) return null;
  const line = fm[1].match(/^date\s*:\s*(.+)$/m);
  if (!line) return null;
  const value = line[1].trim();
  const quoted = value.match(/^(['"])(.*?)\1(?:\s+#.*)?$/);
  const raw = quoted ? quoted[2].trim() : value.replace(/\s+#.*$/, '').trim();
  if (!raw) return null;
  const at = parseScheduleDate(raw);
  const source = `${filePath} front matter date`;
  if (at) return { at, raw, source };
  return { raw, source, error: `Invalid front matter date "${raw}" in ${filePath}` };
}

/**
 * Evaluate all schedule holds from the PR body and any added/modified content Markdown files.
 * @param {{ body?: string, contentFiles?: Array<{ path: string, content: string }>, now?: string }} input
 */
export function evaluateSchedule({ body = '', contentFiles = [], now = new Date().toISOString() }) {
  const holds = [...parseMergeAfter(body)];
  for (const file of contentFiles) {
    const hold = parseFrontMatterDate(file.content, file.path);
    if (hold) holds.push(hold);
  }
  const nowMs = Date.parse(now);
  const blocking = holds.filter((h) => Boolean(h.error) || (h.at ? Date.parse(h.at) > nowMs : false));
  const validPool = blocking.filter((h) => h.at).length ? blocking.filter((h) => h.at) : holds.filter((h) => h.at);
  const releaseAt = validPool.length
    ? new Date(Math.max(...validPool.map((h) => Date.parse(h.at)))).toISOString()
    : undefined;
  return {
    held: blocking.length > 0,
    hasSchedule: holds.length > 0,
    releaseAt,
    holds,
    blocking,
  };
}

// --- CLI -----------------------------------------------------------------------------------------

function run(cmd, args) {
  return execFileSync(cmd, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
}
const ghJson = (path) => JSON.parse(run('gh', ['api', '--paginate', '--slurp', path])).flat();

/** Fetch added/modified content Markdown files at a PR's head SHA via the GitHub Contents API. */
export function fetchPrContentFiles(repo, prFiles, headSha) {
  const out = [];
  for (const f of prFiles) {
    if (f.status === 'removed' || !isDatedContentFile(f.filename)) continue;
    const encoded = f.filename.split('/').map(encodeURIComponent).join('/');
    const res = JSON.parse(run('gh', ['api', `repos/${repo}/contents/${encoded}?ref=${headSha}`]));
    if (res?.content) {
      out.push({ path: f.filename, content: Buffer.from(res.content, 'base64').toString('utf8') });
    }
  }
  return out;
}

function fromPr(pr) {
  const repo =
    process.env.GITHUB_REPOSITORY ?? run('gh', ['repo', 'view', '--json', 'nameWithOwner', '-q', '.nameWithOwner']);
  const meta = JSON.parse(run('gh', ['api', `repos/${repo}/pulls/${pr}`]));
  const prFiles = ghJson(`repos/${repo}/pulls/${pr}/files?per_page=100`);
  const files = prFiles.map((f) => f.filename);
  const contentFiles = fetchPrContentFiles(repo, prFiles, meta.head.sha);
  const commits = ghJson(`repos/${repo}/pulls/${pr}/commits?per_page=100`);
  const commitAuthors = commits.map((c) => c.author?.login ?? c.commit?.author?.name ?? '');
  const labels = meta.labels.map((l) => l.name);
  const events = ghJson(`repos/${repo}/issues/${pr}/events?per_page=100`);
  const lastLabel = events.filter((e) => e.event === 'labeled' && e.label?.name === APPROVAL_LABEL).at(-1);
  const head = JSON.parse(run('gh', ['api', `repos/${repo}/commits/${meta.head.sha}`]));
  const forcePushes = events.filter((e) => e.event === 'head_ref_force_pushed').map((e) => e.created_at);
  let checkSuiteDates = [];
  try {
    const suites = JSON.parse(run('gh', ['api', `repos/${repo}/commits/${meta.head.sha}/check-suites?per_page=100`]));
    checkSuiteDates = (suites.check_suites ?? []).map((s) => s.created_at).filter(Boolean);
  } catch {
    // Missing checks:read scope or transient API error: fall back to committer date, force pushes and event action.
  }
  const headPushedAt = latestPushTime({
    committerDate: head.commit.committer.date,
    forcePushes,
    checkSuiteDates,
    eventAction: process.env.GITHUB_EVENT_ACTION ?? '',
  });
  return {
    files,
    body: meta.body ?? '',
    contentFiles,
    author: meta.user.login,
    labels,
    commitAuthors,
    approval: {
      present: labels.includes(APPROVAL_LABEL),
      labeledBy: lastLabel?.actor?.login,
      labeledAt: lastLabel?.created_at,
      headPushedAt,
    },
  };
}

function fromGit(base) {
  const entries = run('git', ['diff', '--name-status', `${base}...HEAD`])
    .split('\n')
    .filter(Boolean)
    .map((line) => {
      const parts = line.split('\t');
      const status = parts[0];
      const filename = parts[parts.length - 1];
      return { status, filename };
    });
  const files = entries.map((e) => e.filename);
  const contentFiles = [];
  for (const e of entries) {
    if (e.status.startsWith('D') || !isDatedContentFile(e.filename)) continue;
    try {
      contentFiles.push({ path: e.filename, content: run('git', ['show', `HEAD:${e.filename}`]) });
    } catch {
      // File may only exist untracked/modified in working tree; skip.
    }
  }
  return { files, body: '', contentFiles, author: '', labels: [], approval: null };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const args = process.argv.slice(2);
  const opt = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined);
  const pr = opt('--pr');
  const enforce = args.includes('--enforce');
  const approvers = (process.env.MERGE_APPROVERS || 'Mulliman').split(',').map((s) => s.trim());

  const change = pr ? fromPr(pr) : fromGit(opt('--base') ?? 'origin/main');
  const { tier, reasons } = classify(change);
  const tierOk = tier < 2 || Boolean(change.approval?.present && approved({ ...change.approval, approvers }));
  const schedule = evaluateSchedule({ body: change.body, contentFiles: change.contentFiles });
  const ok = tierOk && !schedule.held;

  const what = ['Tier 0: auto-merge on green', 'Tier 1: the agent may merge on green', 'Tier 2: Sam merges'][tier];
  const scheduleLines = [];
  if (schedule.held) {
    scheduleLines.push('');
    scheduleLines.push('### Schedule hold');
    for (const h of schedule.blocking) {
      if (h.error) {
        scheduleLines.push(`- ${h.error}`);
      } else {
        scheduleLines.push(`- Held until **${formatLondonTime(h.at)}** (${h.source}: \`${h.raw}\`).`);
      }
    }
  } else if (schedule.hasSchedule && schedule.releaseAt) {
    scheduleLines.push('');
    scheduleLines.push(`Schedule: passed (was held until **${formatLondonTime(schedule.releaseAt)}**).`);
  }

  const verdict = !tierOk
    ? `Waiting for Sam: he adds the \`${APPROVAL_LABEL}\` label (after the latest push) and merges.`
    : schedule.held
      ? schedule.releaseAt
        ? `Held until **${formatLondonTime(schedule.releaseAt)}** (re-checked just after midnight and at about 07:07 ${SCHEDULE_TIMEZONE}).`
        : 'Held: fix the invalid schedule date above.'
      : tier < 2
        ? 'Passes. Merge with `gh pr merge --auto --squash` once the required checks are green.'
        : `Passes: \`${APPROVAL_LABEL}\` was added by ${change.approval.labeledBy} after the latest push.`;

  const lines = [
    `## Merge policy: ${what}`,
    '',
    ...reasons.slice(0, 30).map((r) => `- ${r}`),
    ...(reasons.length > 30 ? [`- …and ${reasons.length - 30} more`] : []),
    ...scheduleLines,
    '',
    verdict,
  ];
  console.log(lines.join('\n'));
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, lines.join('\n') + '\n');
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `tier=${tier}\n`);
  if (enforce && !ok) process.exit(1);
}
