#!/usr/bin/env node
// Merge gate health: proves the `Merge policy` gate is actually enforced, so a tier 2 or scheduled
// PR can't merge past it. Added after AIdvent Day 5 (PR #119) went live a day early on 4 Dec 2026:
//
//   1. `Merge policy` was never a required status check on `main`, so GitHub auto-merge ignored it.
//   2. From 2 Dec 2026 GitHub blocks `pull_request_target` on public repos unless an Actions policy
//      allows it, so every `Merge policy` run ended in `startup_failure` with no jobs.
//
// Each problem alone lets a PR merge without Sam. This fails (exit 1) on either, and lists open PRs
// with auto-merge enabled while the gate is down. The merge schedule workflow runs it twice a day, so
// a failure emails Sam.
//
// Usage:
//   node scripts/merge-gate-health.mjs   # needs `gh` (read access is enough)

import { execFileSync } from 'node:child_process';
import { appendFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

export const GATE_CHECK = 'Merge policy';
export const POLICY_WORKFLOW = 'merge-policy.yml';

/**
 * The required status check contexts for a branch, from `GET /repos/{repo}/rules/branches/{branch}`
 * (every active ruleset that applies, merged).
 * @param {Array<{ type: string, parameters?: { required_status_checks?: Array<{ context: string }> } }>} rules
 */
export function requiredChecks(rules = []) {
  return rules
    .filter((r) => r.type === 'required_status_checks')
    .flatMap((r) => r.parameters?.required_status_checks ?? [])
    .map((c) => c.context);
}

/**
 * Is the policy workflow starting? Unhealthy when the newest completed run never started
 * (`startup_failure`): GitHub refused it before any job ran, so no check reached the PR.
 * @param {Array<{ id: number, status: string, conclusion: string | null, created_at?: string }>} runs newest first
 * @returns {{ ok: boolean, streak: number, latest?: object }}
 */
export function policyRunHealth(runs = []) {
  const completed = runs.filter((r) => r.status === 'completed');
  let streak = 0;
  for (const r of completed) {
    if (r.conclusion !== 'startup_failure') break;
    streak += 1;
  }
  return { ok: streak === 0, streak, latest: completed[0] };
}

/**
 * @param {{ rules: object[], runs: object[], pulls?: Array<{ number: number, title: string, auto_merge: object | null }> }} input
 * @returns {{ ok: boolean, problems: string[], atRisk: string[] }}
 */
export function evaluateGate({ rules, runs, pulls = [] }) {
  const problems = [];
  const required = requiredChecks(rules);
  if (!required.includes(GATE_CHECK)) {
    problems.push(
      `\`${GATE_CHECK}\` is not a required status check on main (required: ${required.map((c) => `\`${c}\``).join(', ') || 'none'}). ` +
        'Auto-merge ignores it, so tier 2 and scheduled PRs can merge without Sam. Add it to the `Main` ruleset.',
    );
  }
  const health = policyRunHealth(runs);
  if (!health.ok) {
    problems.push(
      `The last ${health.streak} \`${POLICY_WORKFLOW}\` run(s) ended in \`startup_failure\` (newest: run ${health.latest?.id}, ${health.latest?.created_at ?? 'unknown time'}). ` +
        'GitHub refused to start the workflow, so PRs get no `Merge policy` check. Open the run page for the reason ' +
        '(on 2 Dec 2026 it was the default `pull_request_target` block, fixed by a repo Actions policy).',
    );
  }
  const atRisk = problems.length
    ? pulls.filter((p) => p.auto_merge).map((p) => `PR #${p.number} (${p.title}) has auto-merge enabled`)
    : [];
  return { ok: problems.length === 0, problems, atRisk };
}

function run(cmd, args) {
  return execFileSync(cmd, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
}

function main() {
  const repo =
    process.env.GITHUB_REPOSITORY ?? run('gh', ['repo', 'view', '--json', 'nameWithOwner', '-q', '.nameWithOwner']);
  const api = (path) => JSON.parse(run('gh', ['api', path]));
  const rules = api(`repos/${repo}/rules/branches/main`);
  const runs = api(`repos/${repo}/actions/workflows/${POLICY_WORKFLOW}/runs?per_page=10`).workflow_runs ?? [];
  const pulls = api(`repos/${repo}/pulls?state=open&per_page=100`);
  const { ok, problems, atRisk } = evaluateGate({ rules, runs, pulls });

  const lines = ['## Merge gate health', ''];
  if (ok) {
    lines.push(`OK: \`${GATE_CHECK}\` is required on main and its workflow is starting.`);
  } else {
    lines.push('**The merge gate is not enforced.**', '', ...problems.map((p) => `- ${p}`));
    if (atRisk.length) lines.push('', 'Could merge without the gate:', ...atRisk.map((p) => `- ${p}`));
  }
  const out = lines.join('\n');
  console.log(out);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, out + '\n');
  if (!ok) process.exit(1);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) main();
