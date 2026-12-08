/**
 * Build-time Mermaid diagrams rendered via `beautiful-mermaid` into theme-aware inline SVG.
 * Strips the upstream Google Fonts `<style>` block and inline root `style` attribute so the SVG
 * obeys the site's strict CSP, uses the site's `--color-*` tokens, scopes IDs per diagram (so
 * multiple diagrams on one page never duplicate `#arrowhead`), and carries a `<title>` for
 * screen readers.
 */
import { createHash } from 'node:crypto';
import { renderMermaidSVG } from 'beautiful-mermaid';

function escapeXml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Compile Mermaid source into clean, accessible inline SVG.
 * Throws if the Mermaid source cannot be parsed so broken diagrams fail the build.
 */
export function renderDiagram(code: string, alt: string): string {
  const raw = renderMermaidSVG(code.trim(), {
    font: 'Atkinson Hyperlegible Next',
    padding: 24,
    transparent: true,
  });

  const hash = createHash('sha256').update(code).update('\0').update(alt).digest('hex').slice(0, 8);
  const prefix = `m-${hash}-`;
  const titleId = `${prefix}title`;

  // 1. Strip `<style>` (contains external Google Fonts @import) and inline `style="..."` attributes.
  let svg = raw
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>\s*/gi, '')
    .replace(/\s+style="[^"]*"/gi, '')
    .replace(/\s+style='[^']*'/gi, '');

  // 2. Scope every `id` and internal `#id` reference so multiple diagrams on one page never collide.
  const ids = new Set<string>();
  for (const match of svg.matchAll(/\bid="([^"]+)"/g)) {
    const id = match[1];
    if (id) ids.add(id);
  }
  for (const id of ids) {
    const escaped = id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    svg = svg
      .replace(new RegExp(`\\bid="${escaped}"`, 'g'), `id="${prefix}${id}"`)
      .replace(new RegExp(`url\\(#${escaped}\\)`, 'g'), `url(#${prefix}${id})`)
      .replace(new RegExp(`\\b(xlink:)?href="#${escaped}"`, 'g'), `$1href="#${prefix}${id}"`);
  }

  // 3. Attach accessible name via role="img" + aria-labelledby + <title>.
  const titleEl = `<title id="${titleId}">${escapeXml(alt)}</title>`;
  svg = svg.replace(/<svg\b([^>]*)>/i, (_whole, attrs: string) => {
    const cleaned = attrs
      .replace(/\s+role="[^"]*"/gi, '')
      .replace(/\s+aria-labelledby="[^"]*"/gi, '')
      .replace(/\s+aria-label="[^"]*"/gi, '');
    return `<svg${cleaned} role="img" aria-labelledby="${titleId}">${titleEl}`;
  });

  return svg;
}
