/**
 * Markdown for short strings inside blocks (intro leads, card text, callouts, prose blocks).
 * Long-form content goes in the file's Markdown body instead (the `body` block), which
 * uses Astro's own pipeline with Prism highlighting.
 *
 * Raw HTML in block strings is escaped, not rendered (ticket 302).
 */
import { Marked, type Tokens } from 'marked';
import { icons } from './icons.ts';

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** True for http(s) URLs pointing outside sammullins.co.uk. */
export function isExternalHref(href: string | null | undefined): boolean {
  if (!href) return false;
  const trimmed = href.trim();
  if (!/^https?:\/\//i.test(trimmed)) return false;
  try {
    const host = new URL(trimmed).hostname.toLowerCase().replace(/^www\./, '');
    return host !== 'sammullins.co.uk';
  } catch {
    return false;
  }
}

/** Attributes for Astro components rendering a link that may be external. */
export function externalLinkAttrs(
  href: string | null | undefined,
  extraRel?: string,
): { target?: '_blank'; rel?: string } {
  if (!isExternalHref(href)) return extraRel ? { rel: extraRel } : {};
  const relParts = new Set((extraRel ?? '').split(/\s+/).filter(Boolean));
  relParts.add('noopener');
  return { target: '_blank', rel: [...relParts].join(' ') };
}

/** Allow only safe URL schemes (relative paths, anchors, http, https, mailto). Rejects javascript:, data:, vbscript:, etc. */
export function safeHref(href: string | null | undefined): string | null {
  if (!href) return null;
  const trimmed = href.trim();
  if (!trimmed) return null;
  // Strip ASCII control characters and spaces when inspecting the scheme (browsers ignore tabs/newlines inside schemes).
  const compact = [...trimmed].filter((c) => c.charCodeAt(0) > 0x20).join('');
  if (compact.startsWith('#') || (compact.startsWith('/') && !compact.startsWith('//'))) return trimmed;
  if (compact.startsWith('//')) return null;
  if (!/^[a-z][a-z0-9+.-]*:/i.test(compact)) return trimmed;
  try {
    const { protocol } = new URL(compact);
    return protocol === 'http:' || protocol === 'https:' || protocol === 'mailto:' ? trimmed : null;
  } catch {
    return null;
  }
}

/**
 * The code figure (tickets 307, 1005): one header row (filename, language, Copy button), then the
 * code. The `code` block, `steps` and fenced code in block Markdown all render this one markup; its
 * styles are in global.css and the Copy script is CopyCode.astro, loaded on every page.
 */
export function codeFigure({
  lang = 'text',
  code,
  filename,
  excerpt = false,
  source,
  effect,
}: {
  lang?: string | undefined;
  code: string;
  filename?: string | undefined;
  excerpt?: boolean | undefined;
  source?: string | undefined;
  effect?: CodeEffect | undefined;
}) {
  const safeLang = lang.replace(/[^a-z0-9-]/gi, '') || 'text';
  const cls = `language-${safeLang}`;
  return figureShell(
    safeLang,
    code,
    filename,
    // An excerpt ends with an ellipsis line, outside <code> so Copy leaves it out (ticket 1505).
    `<code class="${cls}">${escapeHtml(code.replace(/\n+$/, ''))}</code>` +
      (excerpt ? `<span class="code__more" aria-hidden="true">…</span>` : ''),
    `class="${cls}"`,
    codeFooter(excerpt, source, filename),
    effect,
  );
}

export type CodeEffect = 'read-only' | 'changes' | 'permanent';

/**
 * What a command does to the reader's machine, as a label in the code bar. The word and the icon's
 * shape carry it (an eye, a pencil, a warning triangle), so it never relies on colour alone.
 */
export const codeEffects: Record<CodeEffect, { label: string; icon: string }> = {
  'read-only': {
    label: 'Read only',
    icon: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  },
  changes: {
    label: 'Makes changes',
    icon: '<path d="M17 3a2.8 2.8 0 0 1 4 4L7.5 20.5 2 22l1.5-5.5z"/>',
  },
  permanent: {
    label: 'Permanent change',
    icon: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
  },
};

function effectLabel(effect: CodeEffect) {
  const { label, icon } = codeEffects[effect];
  return (
    `<span class="code__effect">` +
    `<svg class="code__effect-icon" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" ` +
    `stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icon}</svg>` +
    `${label}</span>`
  );
}

/**
 * Ticket 1505: a foot under the code when it is only part of a file, or when the whole file is online.
 * "An excerpt" on the left, a link to the full file on the right.
 */
function codeFooter(excerpt: boolean, source: string | undefined, filename: string | undefined) {
  if (!excerpt && !source) return '';
  const what = filename ? `the full ${escapeHtml(filename.split('/').pop()!)}` : 'the full file';
  const host = source ? hostLabel(source) : '';
  const ext = source && isExternalHref(source) ? ' target="_blank" rel="noopener"' : '';
  const link = source
    ? `<a class="code__source" href="${escapeHtml(source)}"${ext}>${excerpt ? `Read ${what}` : 'View the file'}${host ? ` on ${host}` : ''}</a>`
    : '';
  return (
    `<div class="code__foot">` +
    (excerpt ? `<span class="code__excerpt">An excerpt</span>` : '<span></span>') +
    link +
    `</div>`
  );
}

const hostLabel = (url: string) => {
  try {
    const host = new URL(url).hostname.replace(/^www\./, '');
    return host === 'github.com' ? 'GitHub' : host;
  } catch {
    return '';
  }
};

const copyIcon = (name: 'copy' | 'check') =>
  `<svg class="code__copy-icon code__copy-icon--${name}" viewBox="0 0 24 24" width="16" height="16" fill="none" ` +
  `stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`;

// Both icons and all the words are in the markup; the button's data-state picks which show (CopyCode.astro).
const copyButton =
  `<button type="button" class="code__copy js-only" data-copy>${copyIcon('copy')}${copyIcon('check')}` +
  `<span class="code__copy-labels"><span class="code__copy-idle">Copy</span>` +
  `<span class="code__copy-done">Copied</span><span class="code__copy-failed">Copy failed</span></span></button>`;

/**
 * The figure around a <pre>. `codeHtml` is the pre's inner HTML (escaped text, or Prism's token spans
 * for the page body); `code` is the plain text, used for the region's name.
 */
function figureShell(
  lang: string,
  code: string,
  filename: string | undefined,
  codeHtml: string,
  preAttrs: string,
  foot = '',
  effect?: CodeEffect,
) {
  // Each scrollable region needs a unique name (html-validate unique-landmark), so name it after its
  // first line as well as its language or filename.
  const first = code.trim().split('\n')[0]!.trim();
  const gist = first.length > 48 ? `${first.slice(0, 47)}…` : first;
  const label = `${filename ? `Code: ${filename}` : `Code (${lang})`}${effect ? `, ${codeEffects[effect].label.toLowerCase()}` : ''}${gist ? `, ${gist}` : ''}`;
  // Ticket 1007: a single line with no filename or foot (a command, a URL) drops the header row and
  // keeps only its Copy button, inside the box. A header labelled "text" over one line was all frame.
  // A command marked with its effect keeps the header, because that is where the effect shows.
  const compact = !filename && !foot && !effect && !code.trimEnd().includes('\n');
  const cls = ['code', foot && 'code--foot', compact && 'code--compact', effect && `code--${effect}`]
    .filter(Boolean)
    .join(' ');
  return (
    `<figure class="${cls}" data-code>` +
    (filename ? `<figcaption class="code__filename">${escapeHtml(filename)}</figcaption>` : '') +
    `<div class="code__bar">${effect ? effectLabel(effect) : ''}<span class="code__lang">${lang}</span>` +
    `${copyButton}</div>` +
    `<pre ${preAttrs} tabindex="0" role="region" aria-label="${escapeHtml(label)}">${codeHtml}</pre>` +
    foot +
    `<p class="visually-hidden" aria-live="polite" data-copy-status></p>` +
    `</figure>`
  );
}

const unescapeHtml = (s: string) =>
  s
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;|&#34;/g, '"')
    .replace(/&#39;|&#x27;/g, "'")
    .replace(/&amp;/g, '&');
/** Removes tags until none are left, so a tag split around another (`<sc<b>ript>`) can't survive one pass. */
const stripTags = (html: string) => {
  let prev;
  do {
    prev = html;
    html = html.replace(/<[^>]*>/g, '');
  } while (html !== prev);
  return html;
};
const textOf = (html: string) => unescapeHtml(stripTags(html));

/** Adds the stacking class and each cell's column name to tables in rendered HTML (ticket 1005). */
function stackTables(html: string): string {
  return html.replace(/<table(\s[^>]*)?>([\s\S]*?)<\/table>/g, (whole, attrs = '', inner: string) => {
    if (/table-stack/.test(attrs)) return whole;
    const head = inner.match(/<thead[^>]*>([\s\S]*?)<\/thead>/)?.[1] ?? '';
    const labels = [...head.matchAll(/<th\b[^>]*>([\s\S]*?)<\/th>/g)].map((m) => textOf(m[1]!).trim());
    if (!labels.length) return whole;
    const body = inner.replace(/<tr\b[^>]*>[\s\S]*?<\/tr>/g, (row) => {
      if (/<th\b/.test(row)) return row;
      let i = 0;
      return row.replace(/<td\b([^>]*)>/g, (_m, a: string) => {
        const label = labels[i++];
        return label ? `<td${a} data-label="${escapeHtml(label)}">` : `<td${a}>`;
      });
    });
    return `<table class="table-stack"${attrs}>${body}</table>`;
  });
}

/** Adds target="_blank" rel="noopener" to external <a> tags in rendered HTML. */
function externalLinks(html: string): string {
  return html.replace(/<a\b([^>]*)>/gi, (whole, attrs: string) => {
    const hrefMatch = attrs.match(/\bhref=(?:"([^"]*)"|'([^']*)')/i);
    const href = hrefMatch?.[1] ?? hrefMatch?.[2];
    if (!isExternalHref(href)) return whole;
    let next = attrs;
    if (!/\btarget=/i.test(next)) next += ' target="_blank"';
    if (/\brel=(?:"([^"]*)"|'([^']*)')/i.test(next)) {
      next = next.replace(/\brel=(?:"([^"]*)"|'([^']*)')/i, (_m, d: string, s: string) => {
        const parts = new Set((d ?? s ?? '').split(/\s+/).filter(Boolean));
        parts.add('noopener');
        return `rel="${[...parts].join(' ')}"`;
      });
    } else {
      next += ' rel="noopener"';
    }
    return `<a${next}>`;
  });
}

/**
 * The page's Markdown body, rendered by Astro (tickets 313, 1005): each Prism-highlighted <pre>
 * becomes the shared code figure (bar, Copy button, named scroll region) with its tokens kept, and
 * tables stack on a phone, the same as code and tables in block Markdown.
 */
export function enhanceBodyHtml(html: string): string {
  const withFigures = html.replace(
    /<pre class="language-([\w-]+)"[^>]*>([\s\S]*?)<\/pre>/g,
    (_m, lang: string, inner: string) => figureShell(lang, textOf(inner), undefined, inner, `class="language-${lang}"`),
  );
  return externalLinks(stackTables(withFigures));
}

/** Plain text of a header cell, for the `data-label` a stacked row shows beside each value. */
const plain = (s: string) => s.replace(/[*_`~]/g, '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1');

const marked = new Marked({
  gfm: true,
  breaks: false,
  renderer: {
    html({ text }) {
      return escapeHtml(text);
    },
    link({ href, title, tokens }: Tokens.Link) {
      const body = this.parser.parseInline(tokens);
      const safe = safeHref(href);
      if (!safe) return body;
      const titleAttr = title ? ` title="${escapeHtml(title)}"` : '';
      const extAttr = isExternalHref(safe) ? ' target="_blank" rel="noopener"' : '';
      return `<a href="${escapeHtml(safe)}"${titleAttr}${extAttr}>${body}</a>`;
    },
    image({ href, title, text }: Tokens.Image) {
      const safe = safeHref(href);
      if (!safe) return escapeHtml(text);
      const titleAttr = title ? ` title="${escapeHtml(title)}"` : '';
      return `<img src="${escapeHtml(safe)}" alt="${escapeHtml(text)}"${titleAttr}>`;
    },
    code({ text, lang }) {
      return codeFigure({ lang: lang?.split(/\s/)[0] || 'text', code: text });
    },
    // Tables (ticket 1005): each cell carries its column name, so on a phone a row stacks into
    // label and value pairs instead of scrolling sideways. See `.table-stack` in global.css.
    table(token: Tokens.Table) {
      const cell = (c: Tokens.TableCell, tag: 'th' | 'td', label?: string) => {
        const align = c.align ? ` class="align-${c.align}"` : '';
        const data = label ? ` data-label="${escapeHtml(plain(label))}"` : '';
        return `<${tag}${align}${data}>${this.parser.parseInline(c.tokens)}</${tag}>`;
      };
      const head = `<tr>${token.header.map((c) => cell(c, 'th')).join('')}</tr>`;
      const rows = token.rows
        .map((r) => `<tr>${r.map((c, i) => cell(c, 'td', token.header[i]?.text)).join('')}</tr>`)
        .join('');
      return `<table class="table-stack"><thead>${head}</thead><tbody>${rows}</tbody></table>\n`;
    },
  },
});

/** Block Markdown isn't processed by astro:assets, so relative image paths would ship as broken images. */
function assertNoRelativeImages(source: string): void {
  const m = source.match(/!\[[^\]]*\]\((?!https?:|\/)[^)]+\)/);
  if (m) {
    throw new Error(`Relative image in block Markdown: ${m[0]}. Use an \`image\` block (or the page body) instead.`);
  }
}

/** Render a block of Markdown to HTML. */
export function md(source: string | undefined): string {
  if (!source) return '';
  assertNoRelativeImages(source);
  return marked.parse(source, { async: false });
}

/** Render a single line of Markdown (no wrapping <p>). Struck text carries a screen-reader cue. */
export function mdInline(source: string | undefined): string {
  if (!source) return '';
  return marked
    .parseInline(source, { async: false })
    .replace(/<del>/g, '<del><span class="visually-hidden">crossed out: </span>');
}

/** Plain text of inline Markdown, for accessible names (`aria-label`) and visually-hidden labels. */
export function mdPlain(source: string | undefined): string {
  if (!source) return '';
  return textOf(marked.parseInline(source, { async: false }));
}
