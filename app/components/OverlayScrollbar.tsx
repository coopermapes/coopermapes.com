"use client";

import { useEffect, useRef } from "react";

// Overlay scrollbar for mouse/trackpad devices: a thin black bar floating over the right edge of
// the page, taking no layout space. globals.css hides the native scrollbar on these devices (so
// there is no gutter and no sideways jump between pages) and holds the bar's styles and fade
// timing (fade in 300ms, out 500ms; `data-visible` on the bar switches it).
//
//   • Visible while scrolling, while the pointer is within EDGE_PX of the right edge (so it can
//     be found to drag), and while dragging; fades HIDE_AFTER_MS after the last of those.
//   • Drag the thumb to scroll; click above or below it to page up or down (as native bars do).
//     Wheel, trackpad, keyboard and touch scrolling are untouched (still the browser's own).
//   • Stays hidden when the page can't scroll: too short, or scroll-locked by an overlay that sets
//     overflow: hidden (the WorkDetail image viewer does).
//   • Position updates write styles directly instead of React state: scroll fires every frame,
//     and re-rendering for each would be wasted work.
//   • Phones and tablets: inert (their native scrollbars already float).
const HIDE_AFTER_MS = 1000;
const EDGE_PX = 24;
const MIN_THUMB_PX = 40;
// Gap above and below the thumb's travel, so its rounded ends never touch the window edge (they
// read as clipped there). Matches the 3px right inset in globals.css, plus a pixel.
const END_INSET_PX = 4;
const FINE_POINTER = "(hover: hover) and (pointer: fine)";

export default function OverlayScrollbar() {
  const barRef = useRef<HTMLDivElement>(null);
  const thumbRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const bar = barRef.current;
    const thumb = thumbRef.current;
    if (!bar || !thumb) return;
    const root = document.documentElement;
    const fine = window.matchMedia(FINE_POINTER);

    let hideTimer: number | undefined;
    let nearEdge = false;
    let dragging = false;
    let dragStartY = 0;
    let dragStartScroll = 0;
    let maxScroll = 0; // page height beyond the viewport
    let travel = 0; // distance the thumb can move

    const locked = () => document.body.style.overflow === "hidden" || root.style.overflow === "hidden";
    const canShow = () => fine.matches && maxScroll > 0 && !locked();

    const position = () => {
      const y = Math.min(Math.max(window.scrollY, 0), maxScroll);
      thumb.style.transform = `translateY(${END_INSET_PX + (maxScroll > 0 ? (y / maxScroll) * travel : 0)}px)`;
    };
    const measure = () => {
      const vh = window.innerHeight;
      const track = vh - 2 * END_INSET_PX; // the thumb lives between the two insets
      const total = root.scrollHeight;
      maxScroll = Math.max(0, total - vh);
      const thumbH = maxScroll > 0 ? Math.max(MIN_THUMB_PX, (track * vh) / total) : 0;
      travel = track - thumbH;
      thumb.style.height = `${thumbH}px`;
      position();
      if (!canShow()) hideNow();
    };

    const hideNow = () => {
      window.clearTimeout(hideTimer);
      bar.removeAttribute("data-visible");
    };
    const show = () => {
      if (!canShow()) return hideNow();
      window.clearTimeout(hideTimer);
      bar.setAttribute("data-visible", "");
    };
    const scheduleHide = () => {
      window.clearTimeout(hideTimer);
      hideTimer = window.setTimeout(() => {
        if (!nearEdge && !dragging) bar.removeAttribute("data-visible");
      }, HIDE_AFTER_MS);
    };

    const onScroll = () => {
      position();
      show();
      if (!dragging) scheduleHide();
    };
    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      const near = e.clientX >= window.innerWidth - EDGE_PX;
      if (near === nearEdge) return;
      nearEdge = near;
      if (near) show();
      else if (!dragging) scheduleHide();
    };
    // Pointer left the window.
    const onPointerOut = (e: PointerEvent) => {
      if (e.relatedTarget) return;
      nearEdge = false;
      if (!dragging) scheduleHide();
    };

    // Drag the thumb: pointer capture keeps the drag going when the pointer leaves the thin bar.
    const onThumbDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      e.preventDefault(); // no text selection while dragging
      e.stopPropagation(); // not a track click
      thumb.setPointerCapture(e.pointerId);
      dragging = true;
      dragStartY = e.clientY;
      dragStartScroll = window.scrollY;
      show();
    };
    const onThumbMove = (e: PointerEvent) => {
      if (!dragging || travel <= 0) return;
      const top = dragStartScroll + ((e.clientY - dragStartY) * maxScroll) / travel;
      window.scrollTo({ top, behavior: "instant" });
    };
    const onThumbUp = () => {
      if (!dragging) return;
      dragging = false;
      scheduleHide();
    };
    // Click the track above or below the thumb: page up or down, as a native scrollbar does.
    const onTrackDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      e.preventDefault();
      const dir = e.clientY < thumb.getBoundingClientRect().top ? -1 : 1;
      window.scrollBy({ top: dir * window.innerHeight * 0.9, behavior: "smooth" });
    };

    const resizeObserver = new ResizeObserver(measure); // content height changes (sections opening, route changes)
    resizeObserver.observe(document.body);
    window.addEventListener("resize", measure);
    fine.addEventListener("change", measure);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerout", onPointerOut);
    thumb.addEventListener("pointerdown", onThumbDown);
    thumb.addEventListener("pointermove", onThumbMove);
    thumb.addEventListener("pointerup", onThumbUp);
    thumb.addEventListener("pointercancel", onThumbUp);
    bar.addEventListener("pointerdown", onTrackDown);
    measure();

    return () => {
      window.clearTimeout(hideTimer);
      resizeObserver.disconnect();
      window.removeEventListener("resize", measure);
      fine.removeEventListener("change", measure);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerout", onPointerOut);
      thumb.removeEventListener("pointerdown", onThumbDown);
      thumb.removeEventListener("pointermove", onThumbMove);
      thumb.removeEventListener("pointerup", onThumbUp);
      thumb.removeEventListener("pointercancel", onThumbUp);
      bar.removeEventListener("pointerdown", onTrackDown);
    };
  }, []);

  // aria-hidden: purely visual; keyboard and assistive tech scroll the page natively.
  return (
    <div ref={barRef} className="overlay-scrollbar" aria-hidden="true">
      <div ref={thumbRef} className="overlay-scrollbar-thumb" />
    </div>
  );
}
