import { Suspense } from "react";
import PortfolioSection from "../components/PortfolioSection";
import PortfolioFromLink from "../components/PortfolioFromLink";
import { WORKS } from "../lib/portfolioWorks";
import { VISIBLE_WORKS, isArranged } from "../lib/scoreWorks";

export const metadata = {
  title: "Arranging Portfolio",
  description:
    "Marching band, drum corps, and brass ensemble arrangements by Cooper Mapes, with audio samples, including BOA Regional and MHSAA State performances.",
  alternates: { canonical: "/portfolio" },
};

// What search engines and AI systems read. Built from the same data as the page, so a piece that is
// added, renamed, hidden or launched changes here too.
const SITE = "https://coopermapes.com";
const oneLine = (text: string) => text.replace(/\s+/g, " ");
const LISTED_WORKS = [
  ...VISIBLE_WORKS.map((w) => ({
    name: w.title,
    description: oneLine([
      `${w.ensemble} ${isArranged(w) ? "arrangement" : "work"}, ${w.year}.`,
      w.original && `${w.original[0].toUpperCase()}${w.original.slice(1)}.`,
      w.commission && `${w.commission}.`,
    ].filter(Boolean).join(" ")),
    genre: w.ensemble,
    url: `${SITE}/${w.slug}`,
  })),
  ...WORKS.map((w) => ({
    name: w.title,
    description: w.searchText ?? `${w.type}, ${w.year}.`,
    genre: w.type,
    url: undefined, // no page of its own; JSON.stringify drops this
  })),
];

const WORKS_JSONLD = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: "Arranging portfolio of Cooper Mapes",
  itemListElement: LISTED_WORKS.map((work, i) => ({
    "@type": "ListItem",
    position: i + 1,
    item: { "@type": "CreativeWork", ...work, creator: { "@id": `${SITE}/#person` } },
  })),
};

export default function PortfolioPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(WORKS_JSONLD) }}
      />
      {/* Static HTML has every row closed; ?open=... (from a work page's back link) takes over on load. */}
      <Suspense fallback={<PortfolioSection />}>
        <PortfolioFromLink />
      </Suspense>
    </>
  );
}
