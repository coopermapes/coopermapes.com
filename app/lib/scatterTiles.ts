// Grey tiles for the background grid, scattered down the whole page so they never run out on scroll
// (Cooper, 2026-12-29). Used by About, Projects, Portfolio and the As Seen Online pages, each with its own seed so no two pages match.
// A seed always gives the same layout: it looks random, but it is identical on the server, in the browser
// and on every visit. A random seed can still form visible lines or bare stretches, so each page's seed was
// picked by a script that checked the tiles you can see at common window widths. Don't swap one without looking.
const ROWS = 48;         // 160px each; enough for the longest page. Rows past the page's end are clipped.
const HALF_WIDTH = 1300; // px each side of center, covers screens up to about 2600px wide

export function scatterTiles(seed: number): [number, number][] {
  let state = seed;
  const random = () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const tiles: [number, number][] = [];
  let above = new Set<number>();
  for (let y = 0; y < ROWS; y++) {
    const row = new Set<number>();
    // Rows lean: each one starts 32px further left, so the column range moves along with it.
    const last = Math.ceil((HALF_WIDTH + 32 * y) / 96);
    let x = Math.floor((-HALF_WIDTH + 32 * y) / 96) + Math.floor(random() * 6);
    while (x <= last) {
      // Never touching a tile in the row above, even at a corner: corner-touching tiles lined up into
      // diagonal staircases on About.
      if (!above.has(x - 1) && !above.has(x) && !above.has(x + 1)) {
        row.add(x);
        tiles.push([x, y]);
        x += 3 + Math.floor(random() * 6);
      } else x += 1;
    }
    above = row;
  }
  return tiles;
}
