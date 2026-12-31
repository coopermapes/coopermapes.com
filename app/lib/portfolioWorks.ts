// The Marching Band row on /portfolio. A plain data file (not inside PortfolioSection, which runs in the
// browser) so app/portfolio/page.tsx can build the search-engine list from the same pieces visitors see.

// ── Works data ────────────────────────────────────────────────────────────────
// Filler until Cooper writes each piece's description (edit the `description` field per work).
export const PLACEHOLDER_DESCRIPTION =
  "Placeholder description. A short paragraph about this piece will go here: what inspired it, how it was written, and what to listen for.";

// `achievements` is optional: list each award as one string and it shows under the description.
export type Work = {
  slot: string; title: string; type: string; year: string; length: string;
  image: string; audio: string; posY: number; description: string; achievements?: string[];
  // One line for search engines (the list in app/portfolio/page.tsx). Without it they get the type and year.
  searchText?: string;
  volume?: number; // playback level, 0-1 (default 1); lowers one track without editing the audio file
};

export const WORKS: Work[] = [
  { slot: "pf-spire",     title: "Eternal Spire",     type: "Marching Band",  year: "2026", length: "7:03", image: "/portfolio/images/pf-spire.jpeg",     audio: "/portfolio/audio/eternal-spire.mp3",    posY: 50, description: PLACEHOLDER_DESCRIPTION, achievements: ["Grand Champion - MHSAA 6A State Championship", "Grand Champion - Mississippi Invitational Marching Classic","All Superior Ratings - MHSAA State Evaluations", "Participant - BOA Middle Tennessee Regional"] },
  { slot: "pf-escher",    title: "Escher Sketch",     type: "Marching Band",  year: "2025", length: "6:21", image: "/portfolio/images/pf-escher.jpeg",    audio: "/portfolio/audio/escher-sketch.mp3",    posY: 2 , description: PLACEHOLDER_DESCRIPTION, searchText: "Marching band show for Olive Branch HS, 2025. Performed at BOA Regional and MHSAA State 2025.", achievements: ["Finalist - BOA Memphis Regional", "2nd Place - MHSAA State Championship", "2nd Place - ICC Tomahawk Marching Band Championship", "All Superior Ratings - MHSAA State Evaluations"] },
  { slot: "pf-calmstorm", title: "In Calm and Storm", type: "Drum Corps",     year: "2026", length: "3:33", image: "/portfolio/images/pf-calmstorm.jpeg", audio: "/portfolio/audio/in-calm-and-storm.mp3", posY: 50, description: PLACEHOLDER_DESCRIPTION },
  { slot: "pf-ramayana",  title: "Ramayana",          type: "Drum Corps",     year: "2025", length: "2:00", image: "/portfolio/images/pf-ramayana.jpeg",  audio: "/portfolio/audio/ramayana.mp3",          posY: 16, description: PLACEHOLDER_DESCRIPTION, searchText: "Drum corps, 2025. Percussion by Simon Edwards." },
  { slot: "pf-grace",     title: "Amazing Grace",     type: "Brass Ensemble", year: "2024", length: "1:51", image: "/portfolio/images/pf-grace.jpeg",     audio: "/portfolio/audio/amazing-grace.mp3",    posY: 50, description: PLACEHOLDER_DESCRIPTION, searchText: "Brass ensemble, Hernando HS, 2024." },
  { slot: "pf-gospel",    title: "Gospel",            type: "Flow Chorale",   year: "2025", length: "0:44", image: "/portfolio/images/pf-gospel.jpeg",    audio: "/portfolio/audio/gospel.mp3",            posY: 50, description: PLACEHOLDER_DESCRIPTION, searchText: "Flow Chorale, Olive Branch HS, 2025." },
  { slot: "pf-horkstow",  title: "Horkstow Grange",   type: "Flow Chorale",   year: "2026", length: "0:37", image: "/portfolio/images/pf-horkstow.jpeg",  audio: "/portfolio/audio/horkstow-grange.mp3",  posY: 50, description: PLACEHOLDER_DESCRIPTION, searchText: "Flow Chorale, Olive Branch HS, 2026." },
  { slot: "pf-jurassic",  title: "Jurassic Park",     type: "Flow Chorale",   year: "2026", length: "1:20", image: "/portfolio/images/pf-jurassic.jpeg",  audio: "/portfolio/audio/jurassic-park.mp3",    posY: 48, description: PLACEHOLDER_DESCRIPTION },
  { slot: "pf-partys-over", title: "When the Party's Over", type: "Marching Band", year: "2026", length: "2:00", image: "/portfolio/images/pf-partys-over.jpg", audio: "/portfolio/audio/when-the-partys-over.mp3", posY: 75, description: PLACEHOLDER_DESCRIPTION },
];
