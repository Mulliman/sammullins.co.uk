#!/usr/bin/env node
// Sweep for scheduled PRs: re-runs failed `Merge policy` checks once a PR's `Merge after:`
// timestamp (or future content front matter `date:`) has passed. It runs just after midnight and
// again at about 07:07 Europe/London (.github/workflows/merge-schedule.yml). GitHub can start a
// scheduled run late, so "00:01" means "from 00:01, at the first sweep after it".
//
// This script never merges PRs and needs no `contents: write` permission — GitHub's native
// auto-merge (when enabled by Sam) merges the PR once `Merge policy` turns green.
//
// Usage:
//   node scripts/merge-schedule-sweep.mjs            # re-run eligible failed Merge policy checks
//   node scripts/merge-schedule-sweep.mjs --dry-run  # report what would be re-run without acting

import { execFileSync } from 'node:child_process';
import { appendFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { evaluateSchedule, fetchPrContentFiles, formatLondonTime } from './merge-policy.mjs';

function run(cmd, args) {
  return execFileSync(cmd, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
}

const ghJson = (path) => JSON.parse(run('gh', ['api', '--paginate', '--slurp', path])).flat();

/**
 * True when the latest `Merge policy` run for a head SHA never started (`startup_failure`). It can't
 * be re-run: only a new PR event (after fixing the cause) starts a fresh one.
 * @param {Array<{ status: string, conclusion: string | null }>} workflowRuns newest first
 */
export function policyNeverStarted(workflowRuns = []) {
  const latest = workflowRuns[0];
  return Boolean(latest && latest.status === 'completed' && latest.conclusion === 'startup_failure');
}

/**
 * Decide whether the latest `Merge policy` run for a PR head SHA should be re-run.
 * @param {Array<{ id: number, status: string, conclusion: string | null }>} workflowRuns
 */
export function selectFailedPolicyRun(workflowRuns = []) {
  const latest = workflowRuns[0];
  if (!latest) return null;
  if (latest.status === 'completed' && latest.conclusion === 'failure') return latest;
  return null;
}

function sweep({ dryRun = false } = {}) {
  const repo =
    process.env.GITHUB_REPOSITORY ?? run('gh', ['repo', 'view', '--json', 'nameWithOwner', '-q', '.nameWithOwner']);
  const pulls = ghJson(`repos/${repo}/pulls?state=open&per_page=100`);
  const summary = ['## Merge schedule sweep', ''];
  let scheduledCount = 0;
  let rerunCount = 0;
  let stuckCount = 0;

  for (const pr of pulls) {
    if (pr.draft) continue;
    const prFiles = ghJson(`repos/${repo}/pulls/${pr.number}/files?per_page=100`);
    const contentFiles = fetchPrContentFiles(repo, prFiles, pr.head.sha);
    const schedule = evaluateSchedule({ body: pr.body ?? '', contentFiles });
    if (!schedule.hasSchedule) continue;
    scheduledCount += 1;

    if (schedule.held) {
      const until = schedule.releaseAt ? formatLondonTime(schedule.releaseAt) : 'invalid date';
      summary.push(`- PR #${pr.number} (${pr.title}): still held until **${until}**.`);
      continue;
    }

    const runsRes = JSON.parse(
      run('gh', ['api', `repos/${repo}/actions/workflows/merge-policy.yml/runs?head_sha=${pr.head.sha}&per_page=5`]),
    );
    const failedRun = selectFailedPolicyRun(runsRes.workflow_runs ?? []);
    if (policyNeverStarted(runsRes.workflow_runs ?? [])) {
      summary.push(
        `- PR #${pr.number} (${pr.title}): **stuck**. Its latest \`Merge policy\` run never started (startup_failure) and can't be re-run. Run \`pnpm merge-gate\`, fix the cause, then edit the PR body or push to start a new run.`,
      );
      stuckCount += 1;
      continue;
    }
    if (!failedRun) {
      summary.push(`- PR #${pr.number} (${pr.title}): schedule passed; no failed \`Merge policy\` run to re-run.`);
      continue;
    }

    if (dryRun) {
      summary.push(`- PR #${pr.number} (${pr.title}): would re-run \`Merge policy\` (run #${failedRun.id}).`);
    } else {
      run('gh', ['api', '-X', 'POST', `repos/${repo}/actions/runs/${failedRun.id}/rerun-failed-jobs`]);
      summary.push(`- PR #${pr.number} (${pr.title}): re-ran \`Merge policy\` (run #${failedRun.id}).`);
    }
    rerunCount += 1;
  }

  if (scheduledCount === 0) {
    summary.push('No open PRs with a schedule or dated content files.');
  } else {
    summary.push('', `Checked ${scheduledCount} scheduled PR(s); re-ran ${rerunCount}; ${stuckCount} stuck.`);
  }

  const out = summary.join('\n');
  console.log(out);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, out + '\n');
  // Fail the job so GitHub emails Sam: a stuck PR never merges on schedule by itself.
  if (stuckCount > 0) process.exitCode = 1;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  sweep({ dryRun: process.argv.includes('--dry-run') });
}
