"use client";

import { useSyncExternalStore } from "react";

// Snapshot values: 0 = desktop, 1 = mobile, 2 = "not measured yet" (server render and the
// hydration pass, where the viewport is unknown).
const UNKNOWN = 2;

function makeStore(query: string) {
  return {
    subscribe(onChange: () => void) {
      const mql = window.matchMedia(query);
      mql.addEventListener("change", onChange);
      return () => mql.removeEventListener("change", onChange);
    },
    getSnapshot: () => (window.matchMedia(query).matches ? 1 : 0),
    getServerSnapshot: () => UNKNOWN,
  };
}

const stores = new Map<string, ReturnType<typeof makeStore>>();
function storeFor(query: string) {
  let s = stores.get(query);
  if (!s) { s = makeStore(query); stores.set(query, s); }
  return s;
}

// `ready` is false until the screen width has actually been measured. The server can't know
// the viewport, so it always renders the desktop markup; on a phone that wrong layout would
// paint (nav links, desktop footer) until hydration swaps it. Chrome that isn't faded in
// (Nav, Footer) hides itself while !ready so the first thing a visitor sees is the correct
// layout, never the desktop one.
export function useIsMobileReady(breakpoint = 768): { isMobile: boolean; ready: boolean } {
  const store = storeFor(`(max-width: ${breakpoint}px)`);
  const v = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getServerSnapshot);
  return { isMobile: v === 1, ready: v !== UNKNOWN };
}

// SSR-safe: false on the server and during hydration, then the real value.
export function useIsMobile(breakpoint = 768): boolean {
  return useIsMobileReady(breakpoint).isMobile;
}

// Tablet = wider than the phone layout AND touch-only. Width alone can't tell a sideways iPad
// (1366px) from a laptop. An iPad with a trackpad attached may report a pointer and count as desktop.
// SSR-safe: false on the server and during hydration, then the real value.
const TABLET = "(min-width: 769px) and (hover: none) and (pointer: coarse)";
export function useIsTablet(): boolean {
  const store = storeFor(TABLET);
  return useSyncExternalStore(store.subscribe, store.getSnapshot, store.getServerSnapshot) === 1;
}
