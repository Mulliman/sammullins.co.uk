// Finds an article's file from its slug. Articles can sit in any folder under src/content/articles/
// (src/lib/folders.ts), so the slug alone doesn't give the path.
import { globSync } from 'node:fs';
import { join } from 'node:path';

/** The absolute path of the article with this slug, or undefined if there isn't one. */
export function articlePath(repo, slug) {
  const dir = join(repo, 'src', 'content', 'articles');
  const [found] = globSync(`**/${slug}.md`, { cwd: dir });
  return found && join(dir, found);
}
