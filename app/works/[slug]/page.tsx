import { notFound } from "next/navigation";
import WorkDetail from "../../components/WorkDetail";
import { VISIBLE_WORKS, getScoreWork } from "../../lib/scoreWorks";

// One static page per visible piece (VISIBLE_WORKS: hidden ones are skipped), built at deploy time. Any other
// /works/<slug> is a 404 rather than a page rendered on demand.
export const dynamicParams = false;

export function generateStaticParams() {
  return VISIBLE_WORKS.map((w) => ({ slug: w.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const w = getScoreWork(slug);
  if (!w) return {};
  return {
    title: `${w.title} (${w.ensemble})`,
    description: `${w.title} for ${w.ensemble.toLowerCase()}${w.category === "arrangement" ? ", arranged by" : " by"} Cooper Mapes. ${w.grade}, ${w.duration.replace("'", " min")}, ${w.year}. Published by Keynote Music Publishing.`,
    alternates: { canonical: `/works/${w.slug}` },
  };
}

export default async function WorkPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const w = getScoreWork(slug);
  if (!w) notFound();
  return (
    <div style={{ paddingTop: 98 }}>
      <WorkDetail slug={w.slug} />
    </div>
  );
}
