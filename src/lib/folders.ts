/**
 * Folders for content files that don't change URLs, so files can be tidied up without a redirect.
 *
 * - `anyFolder` (articles, albums): the URL is the file name alone, so every folder is only for tidiness.
 *   `articles/aidvent-2026/my-post.md` is `/articles/my-post/`.
 * - `bracketedFolder` (pages, software): folders are part of the URL there, so only a folder in brackets is
 *   left out. `pages/(landing)/offer.md` is `/offer/`; `pages/party-games/spoof.md` is `/party-games/spoof/`.
 */
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

type IdOptions = { entry: string; base: URL };

const slugify = (segment: string) =>
  segment
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s_-]/gu, '')
    .replace(/\s/g, '-');

const segmentsOf = (entry: string) =>
  entry
    .replace(/\.md$/, '')
    .replace(/\/index$/, '')
    .split('/');

export const anyFolder = (entry: string): string => slugify(segmentsOf(entry).at(-1)!);

export const bracketedFolder = (entry: string): string =>
  segmentsOf(entry)
    .filter((segment) => !/^\(.+\)$/.test(segment))
    .map(slugify)
    .join('/');

/**
 * A `generateId` for Astro's `glob` loader. Two files that would share a URL stop the build: Astro only
 * warns, and then keeps whichever it read last. A file that has just been moved is not a clash.
 */
export function idsFrom(toId: (entry: string) => string, exists: (file: URL) => boolean = existsSync) {
  const owners = new Map<string, string>();
  return ({ entry, base }: IdOptions): string => {
    const id = toId(entry);
    if (!id) throw new Error(`${entry} has no name left for its URL. Rename it, or move it out of the folder.`);
    const owner = owners.get(id);
    if (owner && owner !== entry && exists(new URL(encodeURI(owner), base))) {
      const [a, b] = [owner, entry].sort();
      throw new Error(`Two files in ${fileURLToPath(base)} have the same URL ("${id}"): ${a} and ${b}. Rename one.`);
    }
    owners.set(id, entry);
    return id;
  };
}
