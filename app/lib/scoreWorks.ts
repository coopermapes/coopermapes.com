// ── Concert / chamber / solo catalog ──────────────────────────────────────────
// One entry per piece. Feeds the Ensemble/Chamber/Solo grid on /portfolio AND the
// work pages at /<slug>. Store decisions behind this file: status.md, 2026-11-29.
//
// ── Adding a new piece (Joy to the World is the model page, cleaned up 2026-12-19) ──
// Everything on the work page, the /portfolio grid card, the sitemap and the any-capitalization
// URL comes from one entry below; no other file needs editing.
//
//  1. Title page: export the cover, resize to 1200px wide (keep its shape; landscape is fine),
//     save as public/portfolio/images/<name>.jpg, and set `image`, `width`, `height` to match.
//  2. Required fields: slug (lowercase letters/digits only, e.g. "silentnight"), category,
//     title, ensemble, duration ("3m" or "30s"), grade ("Grade 3.5"), year, includesParts.
//  3. Long titles: nothing to do. Titles shrink to stay on one line (lib/fitTitle.ts).
//  4. Recording (optional): MP3 into public/portfolio/audio/, set `audio` ({ src, length "m:ss" }),
//     then run `python scripts/make-peaks.py` from site/.
//  5. Perusal score (optional): from site/ run
//        python scripts/make-perusal.py "<score.pdf>" <slug> <pages>
//     and paste the `perusal: [...]` block it prints.
//  6. Instrumentation (optional): one string per instrument family, e.g. "Trumpet 1/2, Mellophone".
//  7. Program note (optional, one string per paragraph) and premiere (optional, one line).
//  8. To sell it: upload the ZIP to Payhip, paste the product code (the part after payhip.com/b/)
//     into `payhipId`, set `price` (whole dollars). Optional cheaper edition: `scoreOnly`.
//     No `payhipId` = the page shows "Inquire About This Work" instead of a price.
//     Arrangement of a COPYRIGHTED song: never Payhip. ArrangeMe's license only covers sales through
//     ArrangeMe, so set `arrangeMe` instead (see HEY!), and add `arrangeme` to the make-perusal.py command.
//  9. Check it in `npm run dev` at localhost:3000/<slug>, desktop and phone width, then push.
//
// Optional content (programNote, instrumentation, premiere, perusal, audio) is simply left
// off the page when missing. Never add "TBA" placeholders.

export type ScoreWork = {
  // URL: coopermapes.com/<slug>. Lowercase letters and digits only, no hyphens, so it can be read
  // out in a video and typed (e.g. "joytotheworld"). Must not match a fixed page; see RESERVED_PATHS.
  slug: string;
  // Which /portfolio row lists it: "ensemble" = Ensemble/Chamber/Solo, "arrangement" = Arrangements.
  // Also decides the work page's back link (?open=...) and "by" vs "arranged by" in its metadata.
  category: "ensemble" | "arrangement";
  // true = left off the site entirely: no grid card, and /<slug> is a 404. For pieces
  // not ready to show yet (2026-12-07: launch with Joy to the World only; Songbirds hidden too).
  hidden?: boolean;
  title: string;
  // Optional fixed line breaks for the work page heading (the grid card still uses `title`).
  // Only for a title far too long for one line; the heading shrinks to fit the widest of them.
  titleLines?: string[];
  ensemble: string;
  duration: string;          // "3m" = minutes, "30s" = seconds (Cooper, 2026-12-22: 30" read as minutes).
                             // Hidden pieces still use the old 3' style; convert when un-hiding.
  grade: string;
  year: string;
  image: string;             // title-page artwork in public/portfolio/images/
  width: number;             // pixel size of `image`
  height: number;
  price?: number;            // whole US dollars
  payhipId?: string;         // Payhip product code
  // true = the main edition includes parts: the button reads "Purchase Score & Parts", else "Purchase Score".
  // (Replaced productLabel 2026-12-19, whose text was searched for the word "parts".)
  includesParts: boolean;
  // Optional cheaper second edition (separate Payhip product), shown as a second, outlined button.
  scoreOnly?: { payhipId?: string; price: number };
  // Licensed arrangements sold through ArrangeMe instead of Payhip. `url` = the Sheet Music Plus product page the
  // Purchase button opens; until it is set the page shows the Inquire button. Never combine with payhipId.
  arrangeMe?: { url?: string };
  original?: string;         // source song, shown in grey above "arr. Cooper Mapes", e.g. "TGIF by GloRilla"
  commission?: string;       // full sentence, shown under the details line
  programNote?: string[];    // one string per paragraph
  instrumentation?: string[]; // one line each; shown in the "Instrumentation" dropdown on the work page
  premiere?: string;
  // Watermarked page images made by scripts/make-perusal.py, in reading order.
  // Full score for ensemble works; only a page or two for the solo piano works.
  perusal?: { src: string; width: number; height: number }[];
  // Recording for the work page's audio player (same player as /portfolio). The MP3 lives in
  // public/portfolio/audio/ so scripts/make-peaks.py picks it up; re-run that script after adding one.
  audio?: { src: string; length: string };
};

export const SCORE_WORKS: ScoreWork[] = [
  {
    slug: "feast-or-famine",
    category: "ensemble",
    hidden: true,
    title: "Feast or Famine",
    ensemble: "Saxophone Quartet",
    duration: "5'",
    grade: "Grade 5",
    year: "2026",
    image: "/portfolio/images/feast-or-famine-title-v4.jpg",
    width: 1200,
    height: 1553,
    price: 40,
    includesParts: true,      // PDF score and parts (digital download)
    instrumentation: ["Soprano Saxophone", "Alto Saxophone", "Tenor Saxophone", "Baritone Saxophone"],
  },
  {
    slug: "improvisation-for-solo-piano-book-i",
    category: "ensemble",
    hidden: true,
    title: "Improvisation for Solo Piano: Book I",
    titleLines: ["Improvisation", "for Solo Piano:", "Book I"], // keeps "Solo Piano" together
    ensemble: "Solo Piano",
    duration: "6'-10'",
    grade: "Grade 2-5",
    year: "2026",
    image: "/portfolio/images/improv-piano-title.jpg",
    width: 1600,
    height: 1235,
    price: 20,
    includesParts: false,      // PDF score (digital download)
    // Three randomly drawn music pages (7-9 of the 11-page book: Dots and Dashes,
    // Holiday Special, Woodpecker), from Downloads/Improv Master Project (1).pdf.
    perusal: [
      { src: "/works/improvisation-for-solo-piano-book-i/perusal-1-4095a521.jpg", width: 1650, height: 1275 },
      { src: "/works/improvisation-for-solo-piano-book-i/perusal-2-ba1f8d77.jpg", width: 1650, height: 1275 },
      { src: "/works/improvisation-for-solo-piano-book-i/perusal-3-b65b85be.jpg", width: 1650, height: 1275 },
    ],
  },
  {
    slug: "mirage",
    category: "ensemble",
    hidden: true,
    title: "Mirage",
    ensemble: "Concert Band",
    duration: "3'",
    grade: "Grade 3",
    year: "2025",
    image: "/portfolio/images/mirage-title-v2.jpg",
    width: 1200,
    height: 1553,
    price: 60,
    includesParts: true,      // PDF full score and parts (digital download)
    premiere: "Hernando High School Symphonic Band, April 2026",
  },
  {
    slug: "of-songbirds-and-squalls",
    category: "ensemble",
    hidden: true,
    title: "Of Songbirds and Squalls",
    ensemble: "Solo Piano",
    duration: "2'",
    grade: "Grade 3",
    year: "2023",
    image: "/portfolio/images/songbirds-squalls-title.jpg",
    width: 1200,
    height: 1553,
    price: 10,
    payhipId: "M1VSQ",
    includesParts: false,      // PDF score (digital download)
    perusal: [{ src: "/works/of-songbirds-and-squalls/perusal-1-e36089cd.jpg", width: 1350, height: 1800 }],
  },

  // ── Arrangements ──
  {
    slug: "war",
    category: "arrangement",
    hidden: true,              // score unfinished; everything below is a placeholder (2026-12-26)
    title: "WAR",
    ensemble: "Marching Band",
    duration: "1m",            // PLACEHOLDER, score unfinished (Cooper, 2026-12-26): 24 bars of 4/4 at 96 bpm = 60s, from Documents/MuseScore4/Scores/WAR.mscz (2026-12-24)
    grade: "Grade 5",
    year: "2026",
    // From Desktop/War Cover.png (1545x1999), resized.
    image: "/portfolio/images/war-title.jpg",
    width: 1200,
    height: 1553,
    includesParts: true,
    arrangeMe: {},             // PLACEHOLDER: add `url` (Sheet Music Plus page) once listed; shows Inquire until then
    original: "War by the Hypnotic Brass Ensemble", // Cooper, 2026-12-26; same wording as the score's subtitle
    // PLACEHOLDER: page 1 of 4 of the unfinished score (WAR.mscz, 2026-12-24 save). Remake from the final PDF before pushing.
    perusal: [{ src: "/works/war/perusal-1-479e529e.jpg", width: 1650, height: 1275 }],
    // No audio yet: waiting on a recording.
    // PLACEHOLDER, score unfinished: recheck against the final score. From the staves (WAR.mscz). No bari sax or percussion part.
    instrumentation: [
      "Piccolo, Clarinet 1/2",
      "Alto Sax, Tenor Sax",
      "Trumpet 1/2/3, Mellophone",
      "Trombone 1/2, Tbn. 3/Euph, Tuba",
    ],
  },
  {
    slug: "land",                     // short for "Land of a Thousand Dances" (Cooper, 2026-12-26); image folder keeps the old name
    category: "arrangement",
    title: "Land of a Thousand Dances",
    ensemble: "Marching Band",
    duration: "40s",           // 26 bars at 160 bpm = 39s
    grade: "Grade 4",
    year: "2026",
    // From Arranging Master Folder/Cover Art/Land of a Thousand Dances Cover Cover Art.png (1545x1999), resized.
    image: "/portfolio/images/landofathousanddances-title.jpg",
    width: 1200,
    height: 1553,
    includesParts: true,
    arrangeMe: { url: "https://www.sheetmusicplus.com/en/product/land-of-a-thousand-dances-24149534.html" },
    original: "by Chris Kenner", // same as the cover; the title is already the heading. Confirmed by Cooper 2026-12-24
    // Page 1 of 4, from Stands Tunes/Land of a Thousand Dances/Final with Wordmark/DIRECTORS SCORE (2026-12-26, final).
    perusal: [{ src: "/works/landofathousanddances/perusal-1-f0afa102.jpg", width: 1650, height: 1275 }],
    // From Desktop/Land YouTube/Land of a Thousand UPDATED AUDIO.mp3 (Cooper, 2026-12-26; same as the YouTube video), 0.5s of opening silence left, 5% volume off; 41.6s.
    audio: { src: "/portfolio/audio/land-of-a-thousand-dances.mp3", length: "0:41" },
    // From the score's staves. No percussion part.
    instrumentation: [
      "Flute, Clarinet 1/2, Bass Clarinet",
      "Alto Sax, Tenor Sax, Bari Sax",
      "Trumpet 1/2/3, Mellophone",
      "Trombone 1/2, Tbn. 3/Euph, Tuba",
    ],
  },
  {
    slug: "hey",
    category: "arrangement",
    title: "HEY!",
    ensemble: "Marching Band",
    duration: "30s",           // 18 bars at 144 bpm = 30s; the recording rings out past that
    grade: "Grade 4",
    year: "2026",
    // From Arranging Master Folder/Cover Art/Hey! Cover Art.png (1545x1999), resized. v2 = "Cover Art ©" line.
    image: "/portfolio/images/hey-title-v2.jpg",
    width: 1200,
    height: 1553,
    includesParts: true,
    arrangeMe: { url: "https://www.sheetmusicplus.com/en/product/tgif-23831334.html" }, // the store page ArrangeMe publishes to (its arrangeme.com/title/ link is seller-only)
    original: "TGIF by GloRilla", // same wording as the cover (Cooper, 2026-12-22)
    commission: "Commissioned by the University\u00a0of\u00a0Memphis Mighty\u00a0Sound of the South, 2026.", // from the score
    // Page 1 of 3, from "DIRECTORS SCORE - Hey!.pdf" (publisher notice corrected).
    perusal: [{ src: "/works/hey/perusal-1-5fe3ff21.jpg", width: 1650, height: 1275 }],
    // From Desktop/Composition Files/Hey - Stands Tune ed..mp3, minus 2s of opening silence (0.5s left) and 5% volume; 31.1s.
    audio: { src: "/portfolio/audio/hey.mp3", length: "0:31" },
    // From the score's staves. No percussion or bari sax part.
    instrumentation: [
      "Piccolo, Clarinet",
      "Alto Sax, Tenor Sax",
      "Trumpet 1/2/3, Mellophone",
      "Trombone 1/2, Tbn. 3/Euph, Tuba",
    ],
  },
  {
    slug: "joytotheworld",            // was /works/joy-to-the-world (redirected in next.config.ts)
    category: "arrangement",
    title: "Joy to the World",
    ensemble: "Parade Band",   // title page: "For Parade Band - 2026, Grade 3.5"
    duration: "1m",            // recording is 0:57
    grade: "Grade 3.5",
    year: "2026",              // confirmed by Cooper 2026-12-03 (old carousel entry wrongly said 2024)
    // From Arranging Master Folder/Joy to the World/Joy to the World Title Page.png (1545x1999), resized.
    image: "/portfolio/images/joy-to-the-world-title.jpg",
    width: 1200,
    height: 1553,
    price: 30,
    payhipId: "ZYheD",         // "Score & Parts" ($30; was $40 until 2026-12-07)
    includesParts: true,      // PDF score and parts (digital download)
    scoreOnly: { payhipId: "3b6rh", price: 5 }, // "Score Only" ($5)
    // Page 1 only (Cooper's choice, 2026-12-03), from "SCORE - Joy to the World.pdf".
    perusal: [{ src: "/works/joy-to-the-world/perusal-1-8411255c.jpg", width: 1650, height: 1275 }],
    // From Desktop/Joy to the World Ensemble Audio.MP3 (Cooper, 2026-12-07); 56.3s.
    audio: { src: "/portfolio/audio/joy-to-the-world-ensemble.mp3", length: "0:56" },
    // One line per instrument family, as Cooper listed them (2026-12-07). No percussion parts listed.
    instrumentation: [
      "Flute, Clarinet 1/2, Bass Clarinet",
      "Alto Sax, Tenor Sax, Bari Sax",
      "Trumpet 1/2, Mellophone",
      "Trombone 1/2, Tbn. 3/Euph, Tuba",
    ],
  },
];

// Everything the site shows. Hidden pieces stay in the list above (ready to switch back on)
// but nothing outside this file should read SCORE_WORKS directly.
export const VISIBLE_WORKS = SCORE_WORKS.filter((w) => !w.hidden);
export const ENSEMBLE_WORKS = VISIBLE_WORKS.filter((w) => w.category === "ensemble");
export const ARRANGEMENT_WORKS = VISIBLE_WORKS.filter((w) => w.category === "arrangement");

// Top-level names a piece's slug can't take, because a page or a public/ folder already lives
// there. Next would quietly serve the fixed page instead of the piece. Add a name here when a new
// page or a top-level public/ folder is created. ("works" stays reserved for the old /works/ redirect
// and the perusal images in public/works/.)
const RESERVED_PATHS = ["about", "contact", "links", "links-experiment", "portfolio", "projects", "works", "site", "api", "_next"];
for (const w of SCORE_WORKS) {
  if (!/^[a-z0-9]+$/.test(w.slug) && !w.hidden) {
    throw new Error(`scoreWorks: slug "${w.slug}" must be lowercase letters and digits only (it becomes coopermapes.com/${w.slug}).`);
  }
  if (RESERVED_PATHS.includes(w.slug)) {
    throw new Error(`scoreWorks: slug "${w.slug}" is already a page on the site; pick another.`);
  }
}

for (const w of SCORE_WORKS) {
  if (w.arrangeMe && (w.payhipId || w.scoreOnly)) {
    throw new Error(`scoreWorks: "${w.slug}" is licensed through ArrangeMe, so it can't also be sold on Payhip.`);
  }
}

export function getScoreWork(slug: string) {
  return VISIBLE_WORKS.find((w) => w.slug === slug);
}

// The store is not launched (no Payhip payouts until the Keynote EIN arrives).
// Purchase buttons show in `npm run dev` for testing, but a production build hides
// them unless NEXT_PUBLIC_STORE_OPEN is "true" — so pushing the Portfolio redesign
// can't accidentally open the store. Launch = set that variable in Netlify.
export const STORE_OPEN =
  process.env.NODE_ENV !== "production" || process.env.NEXT_PUBLIC_STORE_OPEN === "true";

export function isOnSale(w: ScoreWork) {
  return STORE_OPEN && !!w.payhipId && w.price !== undefined;
}

// The second "Score Only" button shows only alongside the main one, never on its own.
export function isScoreOnlyOnSale(w: ScoreWork) {
  return isOnSale(w) && !!w.scoreOnly?.payhipId;
}
