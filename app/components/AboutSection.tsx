"use client";

import { Children } from "react";
import Image from "next/image";
import PageGridPattern from "./PageGridPattern";
import { scatterTiles } from "../lib/scatterTiles";
import { FadeUp } from "./FadeUp";
import { InlineLink } from "./InlineLink";
import { useIsMobile, useIsTablet } from "../hooks/useIsMobile";
import { hyphenate, JUSTIFIED } from "../lib/hyphenate";
import { PHOTOS, YEARS, type Photo, type TimelineYear } from "../lib/aboutTimeline";

const H2: React.CSSProperties = {
  fontFamily: "var(--font-display)", fontWeight: 400, letterSpacing: 0, textTransform: "uppercase",
  fontSize: "clamp(22px, 2.8vw, 32px)", lineHeight: 1, margin: "0 0 24px", color: "#111111",
};

// Phones: the two section headings are larger than the years (22px) under them.
const H2_PHONE: React.CSSProperties = { ...H2, fontSize: 28 };

const PHOTO_COLUMN = "min(43vw, 470px)";
const MAX_GROWTH = 1.25;
// Tablets keep all eight photos, smaller (Cooper, 2026-12-31). At this width they match the length of the timeline,
// so the bio, which would run ~1000px past them, sits below both columns instead of beside the photos.
const PHOTO_COLUMN_TABLET = "min(35vw, 360px)";
const MAX_GROWTH_TABLET = 1.4;

// Grey tiles for this page's background grid. Each page has its own layout (see scatterTiles).
const ABOUT_TILES = scatterTiles(10134214);

// Desktop: soft white behind each piece of text, over the background grid (Cooper, 2026-12-29). The white
// patch itself is blurred, so it eases out over about 80px with no visible edge. `spread` is how far the patch
// reaches past the text: 40 keeps the intro and bio fully white; 8 on the timeline lets tiles show between years.
// The parent needs position: relative and no z-index: zIndex -1 then puts every patch under all of the page's
// text and photos, so one entry's white can't wash over its neighbor. Phones have no grid, so no patch.
function SoftWhite({ spread }: { spread: number }) {
  const isMobile = useIsMobile();
  if (isMobile) return null;
  return <div aria-hidden="true" style={{ position: "absolute", inset: -spread, zIndex: -1, background: "#FFFFFF", filter: "blur(20px)", pointerEvents: "none" }} />;
}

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

// Phones, timeline only: left-aligned, no hyphens. Only about six words fit on a line, so justifying left
// wide gaps. The bio stays justified on phones too (Cooper, 2026-12-29).
// hyphens "none" also switches off the break points from WORD_BREAKS.
const LEFT_ALIGNED: React.CSSProperties = { textAlign: "left", hyphens: "none", WebkitHyphens: "none" };

function BioText({ style, children }: { style: React.CSSProperties; children: React.ReactNode }) {
  const count = Children.count(children);
  return (
    <p style={style}>
      {Children.map(children, (c, i) => (typeof c === "string" ? hyphenate(c, i < count - 1) : c))}
    </p>
  );
}

// *Title* in the timeline text becomes italic.
const withItalics = (text: string) => text.split("*").map((part, i, all) => (i % 2 ? <em key={i}>{part}</em> : hyphenate(part, i < all.length - 1)));

// `yearsAbove` (tablets held upright): beside the years the text was only ~395px wide, too narrow to justify without
// wide gaps between words. `narrow` (small tablets held upright): also 18px, so the timeline doesn't outrun the photos.
function Timeline({ years, yearsAbove = false, narrow = false }: { years: TimelineYear[]; yearsAbove?: boolean; narrow?: boolean }) {
  const isMobile = useIsMobile();
  const stack = isMobile || yearsAbove;
  return years.map((y) => (
    <div key={y.year} style={{ display: "grid", gridTemplateColumns: stack ? "1fr" : "152px 1fr", columnGap: 16, rowGap: 12, marginBottom: stack ? 40 : 48 }}>
      <div><h3 style={{ ...H2, position: "relative", width: "fit-content", fontSize: 22, lineHeight: stack ? 1 : "28px", margin: 0, whiteSpace: "nowrap" }}><SoftWhite spread={8} />{y.year}</h3></div>
      <div style={{ display: "grid", gap: 24 }}>
        {y.entries.map((e, i) => (
          <div key={i} style={{ position: "relative" }}>
            <SoftWhite spread={8} />
            {e.month && <div style={{ fontSize: 16, fontWeight: 500, lineHeight: "28px", color: "#5A5A5A" }}>{e.month}</div>}
            <div style={{ ...(isMobile ? LEFT_ALIGNED : JUSTIFIED), fontSize: isMobile || narrow ? 18 : 20, lineHeight: 1.6, color: "#111111", marginTop: e.month || stack ? 0 : -2 }}>{withItalics(e.text)}</div>
          </div>
        ))}
      </div>
    </div>
  ));
}

// The full bio sits below the timeline, one size smaller than it (18 desktop, 16 phones).
function Bio({ columns = 1 }: { columns?: number }) {
  const isMobile = useIsMobile();
  const p: React.CSSProperties = {
    fontSize: isMobile ? 16 : 18, lineHeight: 1.6, color: "#3A3A3A", margin: "0 0 16px",
    ...JUSTIFIED,
  };
  return (
    <div style={{ position: "relative" }}>
      <SoftWhite spread={40} />
      <h2 style={isMobile ? H2_PHONE : H2}>Full bio</h2>
      <div style={columns > 1 ? { columnCount: columns, columnGap: 48 } : undefined}>
      <BioText style={p}>
              Cooper Mapes is an arranger, composer, and educator who writes for marching and concert bands. Since 2025 he has been the winds arranger for Olive Branch High School in Olive Branch, Mississippi. His 2025 arrangement, <em>Escher Sketch</em>, helped the band to its first Bands of America (BOA) Regional Finals appearance in Memphis, Tennessee. In 2026, with his arrangement <em>Eternal Spire</em>, the band was named Grand Champion at the Mississippi High School Activities Association (MHSAA) 6A State Championship.
      </BioText>
      <BioText style={p}>
              Mapes has taught at Hernando High School in Hernando, Mississippi, since 2019 as a brass and field technician, in the program led by Len Killough, his own high school band director. There he teaches weekly mellophone sectionals and advises the band&apos;s student leaders. He was on staff for the band&apos;s first BOA Super Regional Class 2A championship in Indianapolis, Indiana, in 2025. He has also taught on the visual staff of the Memphis Blues Drum and Bugle Corps and teaches private French horn lessons to middle and high school students. He is the author of <em>The Unity of Sound</em>, a guide to balance and ensemble playing for marching brass.
      </BioText>
      <BioText style={p}>
              Mapes also composes for concert band and chamber ensembles. His Grade 3 concert band work <em>Mirage</em> was premiered by the Hernando High School Symphonic Band in April 2026. He publishes his catalog through his own company, Keynote Music Publishing. Recordings of his work are on the{" "}
<InlineLink href="/portfolio">Selected Works page</InlineLink>.
      </BioText>
      <BioText style={p}>
              Mapes holds a Master of Music in Composition from the University of Memphis, where he is now pursuing a Doctor of Musical Arts in Composition. He also holds a Bachelor of Arts in Music, magna cum laude, from the University of Mississippi. His composition teachers include Dr. Mahir Cetiz, Dr. Kamran İnce, and Dr. Victor Agudelo. He began writing music at age 12, after downloading MuseScore. He still plays French horn with the Magnolia Winds in Oxford, Mississippi.
      </BioText>
      </div>
    </div>
  );
}

export default function AboutSection() {
  const isMobile = useIsMobile();
  const isTablet = useIsTablet();
  const narrow = useIsMobile(900) && isTablet;
  const yearsAbove = useIsMobile(1100) && isTablet;
  const photoColumn = isTablet ? PHOTO_COLUMN_TABLET : PHOTO_COLUMN;
  const maxGrowth = isTablet ? MAX_GROWTH_TABLET : MAX_GROWTH;
  const intro = (
    <div>
      <Title />
      <p style={{ fontSize: isMobile ? 20 : 22, lineHeight: 1.6, color: "#3A3A3A", margin: "24px 0 48px" }}>
        I&apos;m Cooper Mapes, an arranger, composer, and educator who writes for marching and concert bands.
      </p>
    </div>
  );

  if (isMobile) {
    // Phones: only the first photo, on top. The others are desktop-only (Cooper, 2026-12-29).
    const pad = "0 clamp(20px, 5vw, 40px)";
    return (
      <div style={{ paddingTop: 96, paddingBottom: 48, background: "#FFFFFF" }}><FadeUp onMount>
        <div><Picture photo={PHOTOS[0]} priority /></div>
        <div style={{ padding: pad, marginTop: 40 }}>{intro}<h2 style={H2_PHONE}>Timeline</h2></div>
        <div style={{ padding: pad }}><Timeline years={YEARS} /></div>
        <div style={{ padding: pad }}><Bio /></div>
      </FadeUp></div>
    );
  }

  return (
    // overflow "clip", not "hidden": hidden would stop the last photo from sticking.
    <div style={{ position: "relative", overflow: "clip", paddingTop: 96, background: "#FFFFFF" }}>
      <PageGridPattern blocks={ABOUT_TILES} />
      {/* One fade for the whole page on load, nothing on scroll (Cooper, 2026-12-28). Only the first photo
          holds the fade; the rest are off screen and carry data-fade-skip. */}
      <FadeUp onMount style={{ position: "relative", zIndex: 1 }}>
      <div style={{ display: "flex", alignItems: "stretch" }}>
        {/* Photo column: runs the full height of the page. At 470px wide the eight photos nearly match
            the text; the rest is absorbed by growing each photo by the same share (trimming its sides),
            up to MAX_GROWTH. On narrow windows the text is far longer than that, so the last photo
            stays on screen beside it (sticky). */}
        <div style={{ flex: `0 0 ${photoColumn}`, display: "flex", flexDirection: "column", gap: 16 }}>
          {PHOTOS.map((photo, i) => {
            const last = i === PHOTOS.length - 1;
            const shape = photo.h / photo.w;
            const box = (
              <div key={photo.src} style={{
                position: last ? "sticky" : "relative", top: last ? 96 : undefined,
                flex: `${shape} 0 auto`, aspectRatio: `${photo.w} / ${photo.h}`,
                maxHeight: `calc(${photoColumn} * ${(shape * maxGrowth).toFixed(4)})`,
              }}>
                <div style={{ position: "absolute", inset: 0 }}>
                  <Image src={photo.src} alt={photo.alt} fill priority={i === 0} data-fade-skip={i === 0 ? undefined : ""}
                    sizes="(max-width: 1093px) 54vw, 588px" style={{ objectFit: "cover" }} />
                </div>
              </div>
            );
            return last ? <div key={photo.src} style={{ flex: `${shape} 0 auto`, display: "flex", flexDirection: "column" }}>{box}</div> : box;
          })}
        </div>
        <div style={{ flex: 1, minWidth: 0, padding: isTablet ? "clamp(48px, 6vw, 80px) clamp(40px, 5vw, 80px) 0" : "clamp(48px, 6vw, 80px) clamp(40px, 5vw, 80px)" }}>
          <div style={{ maxWidth: 720, margin: "0 auto" }}>
            <div style={{ position: "relative" }}><SoftWhite spread={40} />{intro}</div>
            <h2 style={{ ...H2, position: "relative", width: "fit-content" }}><SoftWhite spread={8} />Timeline</h2>
            <Timeline years={YEARS} yearsAbove={yearsAbove} narrow={narrow} />
            {!isTablet && <div style={{ marginTop: 64 }}><Bio /></div>}
          </div>
        </div>
      </div>
      {isTablet && <div style={{ maxWidth: 1180, margin: "0 auto", padding: "64px clamp(40px, 5vw, 80px) 48px" }}><Bio columns={narrow ? 1 : 2} /></div>}
      </FadeUp>
    </div>
  );
}
