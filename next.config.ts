import type { NextConfig } from "next";
import { VISIBLE_WORKS } from "./app/lib/scoreWorks";

const nextConfig: NextConfig = {
  // Dev server only: lets a phone on the same Wi-Fi load the dev site at this computer's LAN address.
  // Without it Next blocks its dev resources for that origin ("Blocked cross-origin request" in the
  // dev log), so the page shows up but never becomes interactive. Ignored by production builds.
  // If the computer's local IP changes, update it here (see `npm run dev` output, "Network:").
  allowedDevOrigins: ["192.168.1.223"],
  images: {
    // Instagram reel thumbnails (Projects page) are served from Meta's CDN.
    remotePatterns: [
      { protocol: "https", hostname: "**.cdninstagram.com" },
      { protocol: "https", hostname: "**.fbcdn.net" },
    ],
    // Next 16 only serves the qualities listed here (default [75]); anything else is coerced.
    // 60 is used for the portfolio carousel covers (small cards, photo-heavy artwork).
    qualities: [60, 75],
  },
  // Work pages moved from /works/<slug> to /<slug> on 2026-12-07 (short URLs for Instagram).
  // The old Joy address was live from 2026-12-03, so it forwards permanently (308) instead of 404ing.
  async redirects() {
    return [
      { source: "/works/joy-to-the-world", destination: "/joytotheworld", permanent: true },
      // Renamed to /land 2026-12-26; also catches anyone who types the full title.
      { source: "/landofathousanddances", destination: "/land", permanent: true },
      // Same for The Awakening, once its page is showing.
      ...(VISIBLE_WORKS.some((w) => w.slug === "awakening") ? [{ source: "/theawakening", destination: "/awakening", permanent: true }] : []),
    ];
  },
  // Instagram viewers type these addresses by hand, so "/JoyToTheWorld" has to work too. The page
  // files themselves are lowercase and file lookup is case-sensitive on Netlify's (Linux) servers,
  // but Next matches rewrite sources IGNORING case (node_modules/next/dist/shared/lib/router/utils/
  // path-match.js: `sensitive: false`). So "/joytotheworld" -> "/joytotheworld" catches every
  // capitalization and serves the lowercase page. (A redirect can't do this: it would also match
  // the lowercase address and loop.) The page's canonical tag names the lowercase URL for search.
  async rewrites() {
    return {
      beforeFiles: VISIBLE_WORKS.map((w) => ({ source: `/${w.slug}`, destination: `/${w.slug}` })),
      afterFiles: [],
      fallback: [],
    };
  },
};

export default nextConfig;
