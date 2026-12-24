/**
 * Last-changed dates from git (ticket 902). Computed once per build.
 * Falls back gracefully when git history is unavailable (e.g. a shallow clone).
 */
import { execFileSync } from 'node:child_process';

let cache: Map<string, Date> | undefined;

const fileName = (path: string) => path.slice(path.lastIndexOf('/') + 1);

/**
 * Newest commit date per current path, from `git log --format=@@%cI --name-status -M` (newest first).
 * Moving a file to another folder is not a change to the page, so that commit is skipped and the date
 * comes from the file's history at its old path.
 */
export function datesFromLog(log: string): Map<string, Date> {
  const map = new Map<string, Date>();
  /** Older path of a moved file → the path it has now. */
  const movedTo = new Map<string, string>();
  let current: Date | undefined;
  for (const line of log.split(/\r?\n/)) {
    if (line.startsWith('@@')) {
      current = new Date(line.slice(2));
      continue;
    }
    const [status, from, to] = line.split('\t');
    if (!status || !from || !current) continue;
    const path = to ?? from;
    const now = movedTo.get(path) ?? path;
    if (to && status.startsWith('R') && fileName(from) === fileName(to)) movedTo.set(from, now);
    else if (!map.has(now)) map.set(now, current);
  }
  return map;
}

function load(): Map<string, Date> {
  try {
    // One git call for the whole repo: newest commit date per file under src/content.
    return datesFromLog(
      execFileSync('git', ['log', '--format=@@%cI', '--name-status', '-M', '--', 'src/content'], {
        encoding: 'utf8',
        maxBuffer: 64 * 1024 * 1024,
      }),
    );
  } catch {
    // No git available: colophon falls back to front matter dates.
    return new Map();
  }
}

export function lastChanged(filePath: string | undefined): Date | undefined {
  if (!filePath) return undefined;
  cache ??= load();
  return cache.get(filePath.replace(/\\/g, '/').replace(/^\.\//, ''));
}
