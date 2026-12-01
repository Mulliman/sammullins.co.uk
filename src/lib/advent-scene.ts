// The advent calendar's night scene (ticket 1501): seeded random numbers and pine-forest paths, shared by the
// calendar block and the AIdvent hub at the foot of each day's article.

/** Seeded random numbers, so every build gives the same doors and the same forest. */
export const seeded = (start: number) => {
  let seed = start;
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
};

export type PineRow = { count: number; min: number; max: number; base: number };

/** One SVG path per row of pines, each tree three overlapping triangles, with the ground filled in below. */
export const pines = (rows: PineRow[], W: number, H: number, rand: () => number) =>
  rows.map(({ count, min, max, base }) => {
    const step = W / count;
    let d = '';
    for (let t = -1; t <= count; t++) {
      const x = (t + 0.2 + rand() * 0.6) * step;
      const h = min + rand() * (max - min);
      const w = h * (0.5 + rand() * 0.12);
      const tiers: [number, number, number][] = [
        [0, 0.62, 1],
        [0.3, 0.84, 0.74],
        [0.56, 1, 0.48],
      ];
      for (const [from, to, scale] of tiers) {
        const y = Math.round(base - h * from);
        const half = (w * scale) / 2;
        d += `M${Math.round(x - half)} ${y}L${Math.round(x)} ${Math.round(base - h * to)}L${Math.round(x + half)} ${y}Z`;
      }
    }
    return d + `M0 ${base - 6}H${W}V${H}H0Z`;
  });

// The scene's forest, drawn 4000 wide (about 4.5 times as wide as it is tall at its full height), so even an
// ultrawide screen, which scales the scene to its width, never stretches it tall enough to cut off the tops of
// the back row. Narrower screens show the middle of it.
export const FOREST_W = 4000;
export const FOREST_H = 600;
export const forest = () =>
  pines(
    [
      { count: 75, min: 250, max: 360, base: FOREST_H - 70 },
      { count: 60, min: 180, max: 270, base: FOREST_H - 30 },
      { count: 45, min: 120, max: 200, base: FOREST_H + 10 },
    ],
    FOREST_W,
    FOREST_H,
    seeded(1225),
  );

// A shorter forest for the AIdvent hub band: generated as one 1000px tile and repeated four times across
// FOREST_W with <use> so below-the-fold hubs don't bloat every page's HTML.
export const HUB_FOREST_H = 300;
export const HUB_TILE_W = 1000;
export const hubForest = () =>
  pines(
    [
      { count: 38, min: 125, max: 180, base: HUB_FOREST_H - 35 },
      { count: 30, min: 90, max: 135, base: HUB_FOREST_H - 15 },
      { count: 22, min: 60, max: 100, base: HUB_FOREST_H + 5 },
    ],
    HUB_TILE_W,
    HUB_FOREST_H,
    seeded(1225),
  );
