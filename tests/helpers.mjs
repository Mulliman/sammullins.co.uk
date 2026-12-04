import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

export const ROOT = process.cwd();
export const DIST = join(ROOT, 'dist');

export function walk(dir, filter = () => true) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? walk(p, filter) : filter(p) ? [p] : [];
  });
}

/** Parse dist/_redirects into a Map(from → { to, status }). */
export function redirects() {
  const file = join(DIST, '_redirects');
  const map = new Map();
  if (!existsSync(file)) return map;
  for (const line of readFileSync(file, 'utf8').split('\n')) {
    const t = line.trim();
    if (!t || t.startsWith('#')) continue;
    const [from, to, status] = t.split(/\s+/);
    map.set(from, { to, status: Number(status) });
  }
  return map;
}

/** Does a site path resolve to a file in dist? */
export function servedFile(path) {
  const clean = decodeURIComponent(path.split('?')[0].split('#')[0]);
  const direct = join(DIST, clean);
  if (clean.endsWith('/')) return existsSync(join(direct, 'index.html')) ? join(direct, 'index.html') : undefined;
  if (existsSync(direct) && statSync(direct).isFile()) return direct;
  return undefined;
}

/** Is a redirect target on another site? Only https is allowed (ticket 604). */
export const isExternal = (to) => /^https:\/\//.test(to);

/**
 * Resolve a path like Netlify would: 200, or one 301 hop to a 200. An https target on another site
 * (for example the xStatic docs) counts as resolved: this build can't check it, so it trusts it.
 */
export function resolve(path, map = redirects()) {
  const clean = path.split('?')[0];
  if (servedFile(clean)) return { status: 200, path: clean };
  const r = map.get(clean);
  if (r && isExternal(r.to)) return { status: r.status, path: r.to, external: true };
  if (r) return servedFile(r.to) ? { status: r.status, path: r.to } : { status: 404, path: r.to, broken: true };
  return { status: 404, path: clean };
}

/** The ready style guide pages, parsed from src/lib/style-guide.ts (tickets 1303, 1307). Returns site paths. */
export function styleGuideReadyPaths() {
  const src = readFileSync(join(ROOT, 'src/lib/style-guide.ts'), 'utf8');
  const out = [];
  for (const m of src.matchAll(/href: '([^']+)',[\s\S]*?ready: (true|false),/g)) {
    if (m[2] === 'true') out.push(m[1]);
  }
  return [...out, ...componentGroupPaths()];
}

/** The style guide's component group pages, parsed from src/lib/style-guide-sections.ts. Returns site paths. */
export function componentGroupPaths() {
  const src = readFileSync(join(ROOT, 'src/lib/style-guide-sections.ts'), 'utf8');
  return [...src.matchAll(/slug: '([^']+)'/g)].map((m) => `/style-guide/components/${m[1]}/`);
}

/** The built HTML of every component group page, joined: together they show every example. */
export function componentGroupsHtml() {
  return componentGroupPaths()
    .map((p) => readFileSync(join(DIST, ...p.split('/').filter(Boolean), 'index.html'), 'utf8'))
    .join('\n');
}

/** The page theme names from src/styles/themes/index.ts (ticket 207). */
export function pageThemeNames() {
  const src = readFileSync(join(ROOT, 'src/styles/themes/index.ts'), 'utf8');
  const list = /pageThemes = \[([^\]]*)\]/.exec(src)?.[1] ?? '';
  return [...list.matchAll(/'([^']+)'/g)].map((m) => m[1]);
}

/**
 * Built site pages: every .html in dist except the demo pages under /demos/. Those are deliberately
 * not site pages (an article's "before" files, shown in a gallery's viewer), so they carry no site
 * CSP meta, analytics or twin; netlify.toml locks them down with its own header CSP instead.
 */
export const sitePages = () => walk(DIST, (p) => p.endsWith('.html') && !/^[\\/]demos[\\/]/.test(p.slice(DIST.length)));
