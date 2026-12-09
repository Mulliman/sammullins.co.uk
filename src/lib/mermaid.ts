/**
 * Build-time Mermaid diagrams rendered via `beautiful-mermaid` into theme-aware inline SVG.
 * Strips the upstream Google Fonts `<style>` block and inline `style` attributes so the SVG
 * obeys the site's strict CSP, uses the site's `--color-*` tokens, scopes IDs per diagram (so
 * multiple diagrams on one page never duplicate `#arrowhead`), and carries a `<title>` for
 * screen readers.
 */
import { createHash } from 'node:crypto';
import { renderMermaidSVG } from 'beautiful-mermaid';

const STYLE_ATTR = new Set(['style']);
const SVG_ARIA_ATTRS = new Set(['role', 'aria-labelledby', 'aria-label']);

function escapeXml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function isWhitespace(ch: string): boolean {
  return ch === ' ' || ch === '\t' || ch === '\r' || ch === '\n';
}

/**
 * Remove every `<style>...</style>` element using an explicit scanner loop rather than a
 * single-pass regex, failing the build if an unclosed or malformed `<style` tag remains.
 */
function stripStyleElements(svg: string): string {
  let out = svg;
  for (;;) {
    const lower = out.toLowerCase();
    const start = lower.indexOf('<style');
    if (start === -1) break;
    const afterName = lower.charAt(start + 6);
    if (afterName !== '' && !isWhitespace(afterName) && afterName !== '>' && afterName !== '/') {
      throw new Error('Unexpected element starting with <style in rendered Mermaid SVG.');
    }
    const closeStart = lower.indexOf('</style', start + 6);
    if (closeStart === -1) {
      throw new Error('Unclosed <style> element in rendered Mermaid SVG.');
    }
    const closeEnd = lower.indexOf('>', closeStart + 7);
    if (closeEnd === -1) {
      throw new Error('Malformed </style> closing tag in rendered Mermaid SVG.');
    }
    let end = closeEnd + 1;
    while (end < out.length && isWhitespace(out.charAt(end))) {
      end += 1;
    }
    out = out.slice(0, start) + out.slice(end);
  }
  return out;
}

/**
 * Remove named attributes (case-insensitive) from an opening XML/SVG tag's attribute string
 * while preserving the exact casing and quoting of every remaining attribute.
 */
function stripAttributes(attrs: string, drop: ReadonlySet<string>): string {
  let out = '';
  let i = 0;
  while (i < attrs.length) {
    const wsStart = i;
    while (i < attrs.length && isWhitespace(attrs.charAt(i))) i += 1;
    const ws = attrs.slice(wsStart, i);
    if (i >= attrs.length) {
      out += ws;
      break;
    }
    if (attrs.charAt(i) === '/') {
      out += ws + attrs.slice(i);
      break;
    }
    const nameStart = i;
    while (i < attrs.length) {
      const ch = attrs.charAt(i);
      if (isWhitespace(ch) || ch === '=' || ch === '/' || ch === '>') break;
      i += 1;
    }
    const attrName = attrs.slice(nameStart, i);
    let attrEnd = i;
    while (attrEnd < attrs.length && isWhitespace(attrs.charAt(attrEnd))) attrEnd += 1;
    if (attrs.charAt(attrEnd) === '=') {
      attrEnd += 1;
      while (attrEnd < attrs.length && isWhitespace(attrs.charAt(attrEnd))) attrEnd += 1;
      const quote = attrs.charAt(attrEnd);
      if (quote === '"' || quote === "'") {
        const close = attrs.indexOf(quote, attrEnd + 1);
        attrEnd = close === -1 ? attrs.length : close + 1;
      } else {
        while (attrEnd < attrs.length) {
          const ch = attrs.charAt(attrEnd);
          if (isWhitespace(ch) || ch === '/' || ch === '>') break;
          attrEnd += 1;
        }
      }
    }
    if (!drop.has(attrName.toLowerCase())) {
      out += ws + attrs.slice(nameStart, attrEnd);
    }
    i = attrEnd;
  }
  return out;
}

function stripInlineStyleAttributes(svg: string): string {
  return svg.replace(/<([a-zA-Z][\w:-]*)([^>]*)>/g, (_tag, name: string, attrs: string) => {
    return `<${name}${stripAttributes(attrs, STYLE_ATTR)}>`;
  });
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

  // 1. Strip `<style>` (contains external Google Fonts @import) and inline `style` attributes.
  let svg = stripInlineStyleAttributes(stripStyleElements(raw));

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
    const cleaned = stripAttributes(attrs, SVG_ARIA_ATTRS);
    return `<svg${cleaned} role="img" aria-labelledby="${titleId}">${titleEl}`;
  });

  return svg;
}
