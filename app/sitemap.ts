import type { MetadataRoute } from "next";
import { VISIBLE_WORKS } from "./lib/scoreWorks";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: "https://coopermapes.com",
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      url: "https://coopermapes.com/portfolio",
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: "https://coopermapes.com/projects",
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: "https://coopermapes.com/about",
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: "https://coopermapes.com/contact",
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    // One entry per visible piece (coopermapes.com/<slug>); hidden pieces stay out.
    ...VISIBLE_WORKS.map((w) => ({
      url: `https://coopermapes.com/${w.slug}`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    // Self-contained tool apps served from public/ — listed so search engines
    // discover them (they're only reachable via the Projects page otherwise).
    {
      url: "https://coopermapes.com/tuning-tool.html",
      lastModified: new Date(),
      changeFrequency: "yearly",
      priority: 0.5,
    },
    {
      url: "https://coopermapes.com/dci-historical-performance.html",
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.5,
    },
  ];
}
