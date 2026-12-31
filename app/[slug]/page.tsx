import { notFound } from "next/navigation";
import WorkDetail from "../components/WorkDetail";
import { VISIBLE_WORKS, getScoreWork, isArranged } from "../lib/scoreWorks";

// One static page per visible piece, straight off the site root (coopermapes.com/joytotheworld):
// short enough to say in an Instagram video (Cooper, 2026-12-07). The fixed pages (/about,
// /portfolio, ...) are their own folders, and Next always prefers those over this [slug] route;
// scoreWorks.ts also refuses a slug that matches one of them. Hidden pieces are skipped, and any
// other /<name> is a 404 rather than a page rendered on demand.
export const dynamicParams = false;

export function generateStaticParams() {
  return VISIBLE_WORKS.map((w) => ({ slug: w.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const w = getScoreWork(slug);
  if (!w) return {};
  // As Seen Online: say what people search for ("free ... sheet music").
  const free = w.category === "online";
  return {
    title: free ? `${w.title}: Free Score & Parts (${w.ensemble})` : `${w.title} (${w.ensemble})`,
    description: `${free ? "Free sheet music: PDF score and parts. " : ""}${w.title}${w.original ? ` (${w.original})` : ""} for ${w.ensemble.toLowerCase()}${isArranged(w) ? ", arranged by" : " by"} Cooper Mapes. ${w.grade ? `${w.grade}, ` : ""}${w.duration.replace(/(\d)(?:m\b|')/g, "$1 min").replace(/(\d)s\b/g, "$1 sec")}, ${w.year}. Published by Keynote Music Publishing.`,
    alternates: { canonical: `/${w.slug}` },
  };
}

export default async function WorkPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const w = getScoreWork(slug);
  if (!w) notFound();
  return (
    <div style={{ paddingTop: 96 }}>
      <WorkDetail slug={w.slug} />
    </div>
  );
}
