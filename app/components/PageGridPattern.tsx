// Static (non-interactive) version of the decorative grid, with the grey tiles supplied by the page.
// Used by Portfolio, Projects, About and the As Seen Online pages. Each page passes its own `blocks` ([column, row] pairs) so no two pages share the same tile layout.
// Tiles are drawn by GridTiles (shared, crossfades them on page switch). PATTERN_PATH is a copy of
// the one in GridPattern.tsx.

import { useId } from "react";
import GridTiles from "./GridTiles";
import type { PanelBox } from "../hooks/usePanelBox";

const PATTERN_PATH =
  "M128 0 98.572 147.138A16 16 0 0 1 82.883 160H13.117a16 16 0 0 0-15.69 12.862l-26.855 134.276A16 16 0 0 1-45.117 320H-116M64-160 34.572-12.862A16 16 0 0 1 18.883 0h-69.766a16 16 0 0 0-15.69 12.862l-26.855 134.276A16 16 0 0 1-109.117 160H-180M192 160l-29.428 147.138A15.999 15.999 0 0 1 146.883 320H77.117a16 16 0 0 0-15.69 12.862L34.573 467.138A16 16 0 0 1 18.883 480H-52M-136 480h58.883a16 16 0 0 0 15.69-12.862l26.855-134.276A16 16 0 0 1-18.883 320h69.766a16 16 0 0 0 15.69-12.862l26.855-134.276A16 16 0 0 1 109.117 160H192M-72 640h58.883a16 16 0 0 0 15.69-12.862l26.855-134.276A16 16 0 0 1 45.117 480h69.766a15.999 15.999 0 0 0 15.689-12.862l26.856-134.276A15.999 15.999 0 0 1 173.117 320H256M-200 320h58.883a15.999 15.999 0 0 0 15.689-12.862l26.856-134.276A16 16 0 0 1-82.883 160h69.766a16 16 0 0 0 15.69-12.862L29.427 12.862A16 16 0 0 1 45.117 0H128";

// A tile's bounding box, from BLOCK_PATH and the position GridTiles gives it, plus a little clearance.
const CLEARANCE = 8;
const NO_TILES: [number, number][] = [];
const touches = ([x, y]: [number, number], p: PanelBox) => {
  const left = 96 * x - 32 * y + 8;
  const top = 160 * y + 4.5;
  return left < p.right + CLEARANCE && left + 112 > p.left - CLEARANCE && top < p.bottom + CLEARANCE && top + 151 > p.top - CLEARANCE;
};

// `avoid`: a page with a white content panel passes its box (usePanelBox); tiles touching it are hidden.
// While the box is null (not measured yet) no tiles are drawn. Pages without a panel leave it out.
export default function PageGridPattern({ blocks, avoid }: { blocks: [number, number][]; avoid?: PanelBox | null }) {
  const rawId = useId();
  const id = "pgp-" + rawId.replace(/:/g, "");

  return (
    <svg
      aria-hidden="true"
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none", zIndex: 0 }}
    >
      <rect width="100%" height="100%" fill={`url(#${id})`} strokeWidth="0" />
      <svg x="50%" y={0} strokeWidth="0" style={{ overflow: "visible" }}>
        <GridTiles blocks={avoid === null ? NO_TILES : blocks} isHidden={avoid ? (t) => touches(t, avoid) : undefined} />
      </svg>
      <defs>
        <pattern
          id={id}
          width="96"
          height="480"
          x="50%"
          patternUnits="userSpaceOnUse"
          fill="none"
          stroke="rgba(0,0,0,0.04)"
          strokeWidth="1"
        >
          <path d={PATTERN_PATH} />
        </pattern>
      </defs>
    </svg>
  );
}
