"use client";

import { useLayoutEffect, useState } from "react";

// The grey tiles of the decorative background grid, shared by GridPattern (Home, Contact),
// and PageGridPattern (Portfolio, Projects, About). Every page draws the same grid
// geometry, so on a page switch only the tiles change. This crossfades them (Cooper, 2026-12-14):
// tiles both pages share stay put, this page's new tiles fade in, and the previous page's tiles
// that this page doesn't use are drawn once more here and fade out.
//
// How it knows the previous page's tiles: on a direct page switch the new page renders while the
// old page's grid is still on screen, so the useState initializer below can read what the old one
// recorded. If no grid is mounted at that moment (first load, or arriving from a page without a
// grid such as a work page), there's nothing to crossfade from and the tiles just appear.
// The fades are CSS keyframes in globals.css (.grid-tile-in / .grid-tile-out, 700ms, the same
// speed as Home's hover tiles); reduced motion swaps instantly.

export const BLOCK_PATH =
  "M45.119 4.5a11.5 11.5 0 0 0-11.277 9.245l-25.6 128C6.82 148.861 12.262 155.5 19.52 155.5h63.366a11.5 11.5 0 0 0 11.277-9.245l25.6-128c1.423-7.116-4.02-13.755-11.277-13.755H45.119Z";

type Tile = [number, number];
const keyOf = ([x, y]: Tile) => `${x},${y}`;

// The tiles of the grid currently on screen, or null when no grid is mounted.
let onScreen: Tile[] | null = null;

function TilePath({ tile: [x, y], className }: { tile: Tile; className?: string }) {
  return (
    <path
      className={className}
      transform={`translate(${-32 * y + 96 * x} ${160 * y})`}
      d={BLOCK_PATH}
      fill="rgba(0,0,0,0.025)"
    />
  );
}

// `isHidden` (optional) fades out tiles that would touch a page's white content panel.
export default function GridTiles({ blocks, isHidden }: { blocks: Tile[]; isHidden?: (tile: Tile) => boolean }) {
  // Snapshot of the previous page's tiles, taken while that page is still on screen.
  const [previous] = useState(() => onScreen);

  useLayoutEffect(() => {
    onScreen = blocks;
    return () => {
      if (onScreen === blocks) onScreen = null;
    };
  }, [blocks]);

  const prevKeys = new Set(previous?.map(keyOf));
  const mineKeys = new Set(blocks.map(keyOf));
  const leaving = previous ? previous.filter((t) => !mineKeys.has(keyOf(t))) : [];

  return (
    <>
      {blocks.map((t) => (
        // The fade is on a wrapper because the crossfade animation controls the tile's own opacity.
        <g key={keyOf(t)} style={{ opacity: isHidden?.(t) ? 0 : 1, transition: "opacity 0.3s ease" }}>
          <TilePath tile={t} className={previous && !prevKeys.has(keyOf(t)) ? "grid-tile-in" : undefined} />
        </g>
      ))}
      {leaving.map((t) => (
        <TilePath key={`out-${keyOf(t)}`} tile={t} className="grid-tile-out" />
      ))}
    </>
  );
}
