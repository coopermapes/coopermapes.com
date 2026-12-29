// About page timeline and photos. Text is from Cooper's notes (2026-12-28).
// Wrap a title in *asterisks* for italics.
export type Photo = { src: string; alt: string; w: number; h: number; phoneAfter?: string };
export type TimelineYear = { year: string; entries: { month?: string; text: string }[] };

// Desktop: stacked top to bottom in this order. Phones: each photo follows the year in `phoneAfter`
// (the first photo opens the page). w/h are the file's real pixel size.
export const PHOTOS: Photo[] = [
  { src: "/grad.jpg", alt: "Cooper Mapes with a French horn", w: 1200, h: 1600 },
  { src: "/about-hernando-2015.jpg", alt: "Cooper Mapes with the Hernando High School band in 2015", w: 1400, h: 1867, phoneAfter: "2015" },
  { src: "/about-concert-2015.jpg", alt: "Cooper Mapes in a tuxedo with a French horn on stage in 2015", w: 1400, h: 1867, phoneAfter: "2015" },
  { src: "/about-ole-miss.jpg", alt: "Cooper Mapes in an Ole Miss band uniform", w: 960, h: 640, phoneAfter: "2021 – 2022" },
  { src: "/teaching.jpg", alt: "Cooper Mapes at a marching band rehearsal", w: 1800, h: 1200, phoneAfter: "2024" },
  { src: "/about-indianapolis-2025.jpg", alt: "Cooper Mapes and a colleague outside Lucas Oil Stadium in Indianapolis, 2025", w: 1400, h: 1050, phoneAfter: "2025" },
  { src: "/about-headshot.jpg", alt: "Cooper Mapes in a suit and red striped tie", w: 1283, h: 1283, phoneAfter: "2026" },
];

export const YEARS: TimelineYear[] = [
  {
    year: "2013",
    entries: [
      { month: "September", text: "My sister came home with her flute for the first time, and I asked my parents to let me join the middle school band, a year later than everyone else. So began my music journey." },
      { month: "November", text: "Downloaded MuseScore and started tinkering with notes and sounds. Something about it fascinated my 12-year-old brain." },
    ],
  },
  { year: "2014", entries: [{ text: "Started to dislike band. Playing stands tunes on my mellophone kept me around." }] },
  {
    year: "2015",
    entries: [
      { month: "July", text: "Began high school marching band. I had never done something so challenging yet rewarding. Little did I know what this newfound passion would turn into." },
      { month: "December", text: "Made top band and performed at the State Band Clinic in Natchez. I realized I had no option but to be the best at my horn." },
    ],
  },
  { year: "2016 – 2018", entries: [{ text: "Countless first chair placements, honor bands, and new experiences. We won MHSAA State my senior year, and I had never been prouder than I was helping my peers reach that summit." }] },
  {
    year: "2019",
    entries: [
      { month: "May", text: "Graduated high school with no idea what to do next. Music was my life, but I didn't think education was for me." },
      { month: "July", text: "Asked to come back and tech for my old marching program and got told \"no.\" I showed up to band camp anyway. After two weeks of being stubborn, I was offered a spot teching for the season." },
    ],
  },
  { year: "2020", entries: [{ text: "I arranged my first real stands tune during the lockdown. Continued teching at Hernando while attending community college." }] },
  { year: "2021 – 2022", entries: [{ text: "Started at Ole Miss, still pretty lost on my career path. I wasn't enjoying music at all, and I dropped Music Ed. This was a confusing time for me." }] },
  {
    year: "2023",
    entries: [
      { month: "May", text: "Graduated from Ole Miss with a BA in Music. I was proud of myself, but I knew I had more to learn." },
      { month: "August", text: "Moved home and started a master's in Music Composition at the University of Memphis, fully convinced film scoring was my calling." },
    ],
  },
  {
    year: "2024",
    entries: [
      { month: "February", text: "It took one class that required writing in a DAW to learn that film scoring was not for me. Somehow, that made me want to revisit MuseScore." },
      { month: "July", text: "After three years away from the program, I messaged my old band director to ask if I could come back for the marching season." },
      { month: "September", text: "We needed a saxophone solo for the ballad. No one asked me, but I used what I knew and wrote one. One play-through and my music was in the show." },
      { month: "November", text: "One season back was all it took. At 23, I finally realized I loved education." },
    ],
  },
  {
    year: "2025",
    entries: [
      { month: "May", text: "Graduated from the University of Memphis with my MM in Music Composition. One more degree to go." },
      { month: "August", text: "Started that last degree, a DMA in Music Composition, at the University of Memphis." },
      { month: "November", text: "Finished another marching season with Hernando, with first place in 2A at the Indianapolis Super Regional. Olive Branch High School performed my first marching band winds book." },
    ],
  },
  { year: "2026", entries: [{ text: "Another whirlwind of a year. I went to Dayton teching cymbals with the indoor group. My alma mater premiered *Mirage*, my first concert band work. I spent a second year helping the student leadership team, had another amazing marching season, and started really working on my career for the future." }] },
];
