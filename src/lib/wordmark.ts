// Wordmarks: an SVG under src/assets/media/ drawn in place of some text (the advent calendar's
// heading). The text stays for screen readers; the SVG is decorative. Its shapes carry the classes
// wordmark-ink and wordmark-gold (and wordmark-ink-stop / wordmark-gold-stop on gradient stops), which
// the place that draws it colours from the theme. Build-time assets only, so set:html is safe.
import type { ImageMetadata } from 'astro';

const wordmarks = import.meta.glob<string>('../assets/media/**/*.svg', {
  query: '?raw',
  import: 'default',
  eager: true,
});
const wordmarkImages = import.meta.glob<{ default: ImageMetadata }>('../assets/media/**/*.svg', { eager: true });

/** Asset metadata for a wordmark SVG, so below-the-fold bands can load it lazily as a cached <img>. */
export function wordmarkAsset(path: string): ImageMetadata {
  const asset = wordmarkImages[`../assets/media/${path}.svg`]?.default;
  if (!asset) throw new Error(`no wordmark at src/assets/media/${path}.svg`);
  return asset;
}

const DEF = /<(?:linearGradient|radialGradient|clipPath|mask|filter|pattern)\b[^>]*\sid="([^"]+)"/g;
const SHAPE_ID = /(<(?:path|g|use|rect|circle|polygon)\b[^>]*?)\sid="[^"]*"/g;

/**
 * The SVG at src/assets/media/<path>.svg, ready to inline, with `className` on its root. A page can draw
 * the same wordmark more than once (two calendars, say), so ids are made unique with
 * `suffix`: shape ids are dropped, and defs such as a gradient are renamed along with their url(#...) uses.
 */
export function inlineWordmark(path: string, className: string, suffix: string): string {
  const source = wordmarks[`../assets/media/${path}.svg`];
  if (!source) throw new Error(`no wordmark at src/assets/media/${path}.svg`);
  let svg = source.replace(/<\?xml[^>]*>\s*/, '').replace(SHAPE_ID, '$1');
  for (const [, id] of source.matchAll(DEF)) {
    svg = svg.split(`id="${id}"`).join(`id="${id}-${suffix}"`).split(`#${id})`).join(`#${id}-${suffix})`);
  }
  return svg.replace(/<svg /, `<svg class="${className}" aria-hidden="true" focusable="false" `);
}
