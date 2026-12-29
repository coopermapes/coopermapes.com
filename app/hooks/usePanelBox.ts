"use client";

import { useLayoutEffect, useState, type RefObject } from "react";

// Where a white content panel sits over the page's background grid, in the grid's own coordinates:
// x from the center of the section, y from its top. PageGridPattern hides every grey tile that would
// touch it, so no tile looks cut off at the panel's edge (Cooper, 2026-12-29). Measured live because the
// panel changes with the window and grows when a Portfolio row opens.
export type PanelBox = { left: number; right: number; top: number; bottom: number };

// Call it in the component that renders the <section>; the ref goes on the panel. null until measured.
export function usePanelBox(sectionRef: RefObject<HTMLElement | null>, panelRef: RefObject<HTMLElement | null>): PanelBox | null {
  const [box, setBox] = useState<PanelBox | null>(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const panel = panelRef.current;
    if (!section || !panel) return;

    const measure = () => {
      // offsetLeft/offsetTop instead of getBoundingClientRect: they ignore the FadeUp's 24px slide.
      let x = 0;
      let y = 0;
      for (let el: HTMLElement | null = panel; el && el !== section; el = el.offsetParent as HTMLElement | null) {
        x += el.offsetLeft;
        y += el.offsetTop;
      }
      const left = x - section.clientWidth / 2;
      const next = { left, right: left + panel.offsetWidth, top: y, bottom: y + panel.offsetHeight };
      setBox((b) => (b && b.left === next.left && b.right === next.right && b.top === next.top && b.bottom === next.bottom ? b : next));
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(section);
    observer.observe(panel);
    return () => observer.disconnect();
  }, [sectionRef, panelRef]);

  return box;
}
