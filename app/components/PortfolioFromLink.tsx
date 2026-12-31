"use client";

import { useSyncExternalStore } from "react";
import { useSearchParams } from "next/navigation";
import PortfolioSection from "./PortfolioSection";

const noSubscribe = () => () => {};

// Reads ?open=arrangements|marching|ensemble|online and opens that row. useSearchParams needs a <Suspense>
// boundary on a statically built page; see app/portfolio/page.tsx.
//
// `inBrowser` is false on the server and during hydration, so both draw every row closed. Without it,
// refreshing /portfolio?open=... on the dev server was a hydration error: the server drew the row open,
// but PortfolioSection starts closed on a refresh, which only the browser can detect. (The live site was
// never affected: its static HTML already has every row closed.) The keys make React mount a fresh
// PortfolioSection for the real address, since the open row is decided once, at mount.
export default function PortfolioFromLink() {
  const open = useSearchParams().get("open") ?? undefined;
  const inBrowser = useSyncExternalStore(noSubscribe, () => true, () => false);
  return inBrowser ? <PortfolioSection key="browser" initialOpen={open} /> : <PortfolioSection key="static" />;
}
