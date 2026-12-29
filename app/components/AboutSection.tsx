"use client";

import Image from "next/image";
import AboutGridPattern from "./AboutGridPattern";
import { FadeUp } from "./FadeUp";
import { InlineLink } from "./InlineLink";
import { useIsMobile } from "../hooks/useIsMobile";
import { PHOTOS, YEARS, type Photo, type TimelineYear } from "../lib/aboutTimeline";

const H2: React.CSSProperties = {
  fontFamily: "var(--font-display)", fontWeight: 400, letterSpacing: 0, textTransform: "uppercase",
  fontSize: "clamp(22px, 2.8vw, 32px)", lineHeight: 1, margin: "0 0 24px", color: "#111111",
};

const PHOTO_COLUMN = "min(43vw, 584px)";
const MAX_GROWTH = 1.25;

function Title() {
  return (
    <h1 style={{ fontFamily: "var(--font-display)", fontWeight: 400, fontSize: "clamp(44px, 6.5vw, 80px)", lineHeight: 0.92, margin: 0 }}>
      <Image src="/about-logo.png" alt="About" width={3058} height={637} priority sizes="320px"
        style={{ display: "block", height: "0.8178em", width: "auto", margin: "0.0078em 0 0.0944em" }} />
    </h1>
  );
}

function Picture({ photo, priority }: { photo: Photo; priority?: boolean }) {
  return (
    <Image src={photo.src} alt={photo.alt} width={photo.w} height={photo.h} priority={priority} data-fade-skip={priority ? undefined : ""}
      sizes="100vw"
      style={{ display: "block", width: "100%", height: "auto" }} />
  );
}

// *Title* in the timeline text becomes italic.
const withItalics = (text: string) => text.split("*").map((part, i) => (i % 2 ? <em key={i}>{part}</em> : part));

function Timeline({ years }: { years: TimelineYear[] }) {
  const isMobile = useIsMobile();
  return years.map((y) => (
    <div key={y.year} style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "152px 1fr", columnGap: 16, rowGap: 12, marginBottom: isMobile ? 40 : 48 }}>
      <div><h3 style={{ ...H2, fontSize: isMobile ? 24 : 22, lineHeight: isMobile ? 1 : "28px", margin: 0, whiteSpace: "nowrap" }}>{y.year}</h3></div>
      <div style={{ display: "grid", gap: 24 }}>
        {y.entries.map((e, i) => (
          <div key={i}>
            {e.month && <div style={{ fontSize: 16, fontWeight: 500, lineHeight: "28px", color: "#5A5A5A" }}>{e.month}</div>}
            <div style={{ fontSize: isMobile ? 18 : 20, lineHeight: 1.6, color: "#111111", marginTop: e.month || isMobile ? 0 : -2 }}>{withItalics(e.text)}</div>
          </div>
        ))}
      </div>
    </div>
  ));
}

// The full bio sits below the timeline, one size smaller than it (18 desktop, 16 phones).
function Bio() {
  const isMobile = useIsMobile();
  const p: React.CSSProperties = { fontSize: isMobile ? 16 : 18, lineHeight: 1.6, color: "#3A3A3A", margin: "0 0 16px" };
  return (
    <div>
      <h2 style={H2}>Full bio</h2>
      <p style={p}>
              Cooper Mapes is an arranger, composer, and educator who writes for marching and concert bands. Since 2025 he has been the winds arranger for Olive Branch High School in Olive Branch, Mississippi. His 2025 arrangement, <em>Escher Sketch</em>, helped the band to its first Bands of America (BOA) Regional Finals appearance in Memphis, Tennessee. In 2026, with his arrangement <em>Eternal Spire</em>, the band was named Grand Champion at the Mississippi High School Activities Association (MHSAA) 6A State Championship.
      </p>
      <p style={p}>
              Mapes has taught at Hernando High School in Hernando, Mississippi, since 2019 as a brass and field technician, in the program led by Len Killough, his own high school band director. There he teaches weekly mellophone sectionals and advises the band&apos;s student leaders. He was on staff for the band&apos;s first BOA Super Regional Class 2A championship in Indianapolis, Indiana, in 2025. He has also taught on the visual staff of the Memphis Blues Drum and Bugle Corps and teaches private French horn lessons to middle and high school students. He is the author of <em>The Unity of Sound</em>, a guide to balance and ensemble playing for marching brass.
      </p>
      <p style={p}>
              Mapes also composes for concert band and chamber ensembles. His Grade 3 concert band work <em>Mirage</em> was premiered by the Hernando High School Symphonic Band in April 2026. He publishes his catalog through his own company, Keynote Music Publishing. Recordings of his work are on the{" "}
<InlineLink href="/portfolio">Selected Works page</InlineLink>.
      </p>
      <p style={p}>
              Mapes holds a Master of Music in Composition from the University of Memphis, where he is now pursuing a Doctor of Musical Arts in Composition. He also holds a Bachelor of Arts in Music, magna cum laude, from the University of Mississippi. His composition teachers include Dr. Mahir Cetiz, Dr. Kamran İnce, and Dr. Victor Agudelo. He began writing music at age 12, after downloading MuseScore. He still plays French horn with the Magnolia Winds in Oxford, Mississippi.
      </p>
    </div>
  );
}

export default function AboutSection() {
  const isMobile = useIsMobile();
  const intro = (
    <div>
      <Title />
      <p style={{ fontSize: isMobile ? 20 : 22, lineHeight: 1.6, color: "#3A3A3A", margin: "24px 0 48px" }}>
        I&apos;m Cooper Mapes, an arranger, composer, and educator who writes for marching and concert bands.
      </p>
    </div>
  );

  if (isMobile) {
    // Phones: first photo on top, the rest follow the year they belong to.
    const [first, ...rest] = PHOTOS;
    const pad = "0 clamp(20px, 5vw, 40px)";
    return (
      <div style={{ paddingTop: 96, paddingBottom: 48, background: "#FFFFFF" }}><FadeUp onMount>
        <div><Picture photo={first} priority /></div>
        <div style={{ padding: pad, marginTop: 40 }}>{intro}<h2 style={H2}>Timeline</h2></div>
        {YEARS.map((y) => (
          <div key={y.year}>
            <div style={{ padding: pad }}><Timeline years={[y]} /></div>
            {rest.filter((photo) => photo.phoneAfter === y.year).map((photo) => (
              <div key={photo.src} style={{ marginBottom: 40 }}><Picture photo={photo} /></div>
            ))}
          </div>
        ))}
        <div style={{ padding: pad }}><Bio /></div>
      </FadeUp></div>
    );
  }

  return (
    // overflow "clip", not "hidden": hidden would stop the last photo from sticking.
    <div style={{ position: "relative", overflow: "clip", paddingTop: 96, background: "#FFFFFF" }}>
      <AboutGridPattern />
      {/* One fade for the whole page on load, nothing on scroll (Cooper, 2026-12-28). Only the first photo
          holds the fade; the rest are off screen and carry data-fade-skip. */}
      <FadeUp onMount style={{ position: "relative", zIndex: 1, display: "flex", alignItems: "stretch" }}>
        {/* Photo column: runs the full height of the page. At 584px wide the seven photos nearly match
            the text; the rest is absorbed by growing each photo by the same share (trimming its sides),
            up to MAX_GROWTH. On narrow windows the text is far longer than that, so the last photo
            stays on screen beside it (sticky). */}
        <div style={{ flex: `0 0 ${PHOTO_COLUMN}`, display: "flex", flexDirection: "column", gap: 16 }}>
          {PHOTOS.map((photo, i) => {
            const last = i === PHOTOS.length - 1;
            const shape = photo.h / photo.w;
            const box = (
              <div key={photo.src} style={{
                position: last ? "sticky" : "relative", top: last ? 96 : undefined,
                flex: `${shape} 0 auto`, aspectRatio: `${photo.w} / ${photo.h}`,
                maxHeight: `calc(${PHOTO_COLUMN} * ${(shape * MAX_GROWTH).toFixed(4)})`,
              }}>
                <div style={{ position: "absolute", inset: 0 }}>
                  <Image src={photo.src} alt={photo.alt} fill priority={i === 0} data-fade-skip={i === 0 ? undefined : ""}
                    sizes="(max-width: 1358px) 54vw, 584px" style={{ objectFit: "cover" }} />
                </div>
              </div>
            );
            return last ? <div key={photo.src} style={{ flex: `${shape} 0 auto`, display: "flex", flexDirection: "column" }}>{box}</div> : box;
          })}
        </div>
        <div style={{ flex: 1, minWidth: 0, padding: "clamp(48px, 6vw, 80px) clamp(40px, 5vw, 80px)" }}>
          <div style={{ maxWidth: 720, margin: "0 auto" }}>
            {intro}
            <h2 style={H2}>Timeline</h2>
            <Timeline years={YEARS} />
            <div style={{ marginTop: 64 }}><Bio /></div>
          </div>
        </div>
      </FadeUp>
    </div>
  );
}
