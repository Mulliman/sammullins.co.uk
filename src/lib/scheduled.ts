/**
 * Scheduled publishing, fail-closed. A production build leaves out every entry whose front matter `date:`
 * is still in the future, so merging a dated post early can't make it live. The nightly scheduled deploy
 * (.github/workflows/scheduled-publish.yml) rebuilds the site on the day, which is what publishes it.
 *
 * Future entries stay in: `astro dev`, Netlify deploy previews and branch deploys, and any build with
 * SHOW_FUTURE_POSTS=true (CI sets it so a scheduled post is still checked before it merges).
 *
 * A date-only value (`2026-12-05`) is midnight UTC on that day, as Astro's `z.coerce.date()` reads it.
 */
import type { Loader } from 'astro/loaders';

type Env = Record<string, string | undefined>;

/** Whether this build should include entries dated in the future. Anything unrecognised means no. */
export function showFuturePosts(env: Env, dev = false): boolean {
  if (dev) return true;
  if (env['SHOW_FUTURE_POSTS'] === 'true') return true;
  return env['CONTEXT'] === 'deploy-preview' || env['CONTEXT'] === 'branch-deploy';
}

/** The entry's publish time, or undefined when it has no usable `date:` (undated entries are never held). */
export function publishTime(data: unknown): Date | undefined {
  if (!data || typeof data !== 'object' || !('date' in data)) return undefined;
  const raw = (data as { date: unknown }).date;
  if (raw === undefined || raw === null || raw === '') return undefined;
  const d = raw instanceof Date ? raw : new Date(String(raw));
  return Number.isNaN(d.getTime()) ? undefined : d;
}

/** True when an entry with this data is dated after `now`. */
export function isFuture(data: unknown, now: Date): boolean {
  const at = publishTime(data);
  return at !== undefined && at.getTime() > now.getTime();
}

/**
 * Wrap a loader so a production build drops future-dated entries after it loads. The entries are removed
 * from the store, so every page, card, feed, sitemap and llms.txt that reads the collection agrees.
 */
export function scheduled(inner: Loader, opts: { env?: Env; dev?: boolean; now?: () => Date } = {}): Loader {
  return {
    ...inner,
    name: `scheduled-${inner.name}`,
    async load(context) {
      await inner.load(context);
      const env = opts.env ?? process.env;
      if (showFuturePosts(env, opts.dev ?? import.meta.env?.DEV === true)) return;
      const now = (opts.now ?? (() => new Date()))();
      for (const [id, entry] of context.store.entries()) {
        if (!isFuture(entry.data, now)) continue;
        context.store.delete(id);
        context.logger.info(`held until ${publishTime(entry.data)?.toISOString()}: ${id}`);
      }
    },
  };
}
