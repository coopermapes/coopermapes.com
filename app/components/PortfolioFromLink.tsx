"use client";

import { useSearchParams } from "next/navigation";
import PortfolioSection from "./PortfolioSection";

// Reads ?open=arrangements|marching|ensemble and opens that row. useSearchParams needs a <Suspense>
// boundary on a statically built page; see app/portfolio/page.tsx.
export default function PortfolioFromLink() {
  const params = useSearchParams();
  return <PortfolioSection initialOpen={params.get("open") ?? undefined} />;
}
