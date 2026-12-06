#!/usr/bin/env node
// Runs Astro content/type sync and TypeScript checking with SHOW_FUTURE_POSTS=true so:
//   1. future-dated drafts (such as upcoming AIdvent days) are schema- and type-checked locally and in CI;
//   2. running `pnpm check` while `astro dev` is open does not drop future posts from
//      `.astro/content-assets.mjs` (which otherwise triggers LocalImageUsedWrongly in the live dev server).
import { spawnSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '..');

export const checkEnv = (base = process.env) => ({ ...base, SHOW_FUTURE_POSTS: 'true' });

const commands = ['pnpm exec astro sync', 'pnpm exec tsc --noEmit --runExternalCode'];

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  for (const command of commands) {
    const result = spawnSync(command, {
      cwd: REPO,
      stdio: 'inherit',
      env: checkEnv(),
      shell: true,
    });
    if (result.status !== 0) process.exit(result.status ?? 1);
  }
}
