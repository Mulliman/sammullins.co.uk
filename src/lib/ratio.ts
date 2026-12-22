/**
 * Picture shapes as classes. Style attributes are not allowed, so CSS that needs a picture's shape (a
 * gallery row, a photo capped by the window's height) reads `--r` from the nearest of these. The rules
 * are in global.css (`.r-150` sets `--r: 1.5`); keep the two lists in step.
 */
import type { ImageMetadata } from 'astro';

const RATIOS = [
  0.5, 0.5625, 0.625, 0.6667, 0.7143, 0.75, 0.8, 0.8333, 0.9, 1, 1.1, 1.2, 1.25, 1.3333, 1.4, 1.5, 1.6, 1.6667, 1.7778,
  1.9, 2, 2.2, 2.4, 3,
];

/** The listed shape (width over height) nearest to this one. */
export const nearestRatio = (ratio: number) =>
  RATIOS.reduce((a, b) => (Math.abs(b - ratio) < Math.abs(a - ratio) ? b : a));

/** The class that sets `--r` for a picture. */
export const ratioClass = (src: Pick<ImageMetadata, 'width' | 'height'>) =>
  `r-${Math.round(nearestRatio(src.width / src.height) * 100)}`;
