"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import AboutGridPattern from "./AboutGridPattern";
import { useIsMobile } from "../hooks/useIsMobile";
import { FadeUp } from "./FadeUp";

const LOGOS = [
  {
    src: "/University_of_Memphis_seal.svg.png",
    w: 960, h: 1377,
    alt: "University of Memphis",
    label: "University of Memphis",
    // Desktop hover overlay only: the seal is narrow, so the label breaks after "University" (the
    // longest remaining line, "OF MEMPHIS", fits the overlay). Mobile and screen readers use the full name.
    shortLabel: "University\nof Memphis",
    // The seal is too narrow for its degree lines, so its overlay extends right across the gap
    // up to (never over) the Ole Miss logo.
    overlayIntoGap: true,
    lines: [
      { text: "M.M. in Music Composition", year: "2023–2025" },
      { text: "DMA in Music Composition", year: "2025–present" },
    ],
  },
  {
    src: "/Ole-Miss-Logo-PNG-File.png",
    w: 833, h: 833,
    alt: "University of Mississippi",
    label: "University of Mississippi",
    lines: [
      { text: "B.A. in Music", year: "2021–2023" },
    ],
  },
  {
    src: "/hb-logo.png",
    w: 500, h: 400,
    alt: "Hernando HS Band",
    label: "Hernando HS Band",
    lines: [
      { text: "Member", year: "2015–2019" },
      { text: "Adjunct Staff", year: "2019–present" },
    ],
  },
];

// Desktop gap between logos. Also used by the Memphis overlay, which extends exactly this far right.
const DESKTOP_LOGO_GAP = "clamp(32px,4.5vw,65px)";

// Link inside body text. Always underlined (touch screens have no hover, so color alone can't
// signal a link); turns accent blue on hover/focus per VISUAL_STANDARDS.md ("links on hover").
// Hover is React state, like the logo hovers below, to match this file's inline-style approach.
function InlineLink({ href, children }: { href: string; children: React.ReactNode }) {
  const [hovered, setHovered] = useState(false);
  return (
    <Link
      href={href}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      style={{
        color: hovered ? "#1254D9" : "inherit",
        textDecoration: "underline",
        textDecorationThickness: 1,
        textUnderlineOffset: 4,
        transition: "color 0.2s ease",
      }}
    >
      {children}
    </Link>
  );
}

// The label + degree lines shown for a logo. Desktop: inside the hover overlay on the logo itself.
// Mobile: in the shared panel under the logo row (the logos are too small to hold this text).
// breakComposition (desktop overlay only): put "Composition" on its own line so the degree text fits the narrow card.
function LogoDetails({ label, lines, breakComposition }: { label: string; lines: typeof LOGOS[0]["lines"]; breakComposition?: boolean }) {
  return (
    <>
      <div style={{
        fontFamily: "var(--font-body)",
        fontSize: 16,
        fontWeight: 600,
        letterSpacing: "1px",
        textTransform: "uppercase",
        whiteSpace: "pre-line",
        color: "#1254D9",
        marginBottom: 6,
      }}>
        {label}
      </div>
      {lines.map((l, i) => (
        <div key={i} style={{ fontFamily: "var(--font-body)", fontSize: 16, lineHeight: 1.5, color: "#111111", marginBottom: i === lines.length - 1 ? 0 : 6 }}>
          <div style={{ whiteSpace: "pre-line" }}>{breakComposition ? l.text.replace(" Composition", "\nComposition") : l.text}</div>
          <div style={{ color: "#6A6A6A" }}>{l.year}</div>
        </div>
      ))}
    </>
  );
}

function LogoItem({ src, w, h, alt, label, shortLabel, overlayIntoGap, lines, active, dimmed, onActivate }: typeof LOGOS[0] & { shortLabel?: string; overlayIntoGap?: boolean; active: boolean; dimmed: boolean; onActivate: () => void }) {
  const isMobile = useIsMobile();
  const [hovered, setHovered] = useState(false);
  const [pressed, setPressed] = useState(false);
  const ariaLabel = `${label}: ${lines.map(l => `${l.text} ${l.year}`).join(", ")}`;
  // Desktop: hovering swaps the logo for an overlay of its details. Mobile: no overlay (the text
  // overflowed the small logo box) — the active logo stays full-strength, the others dim, and the
  // details show in the panel under the row.
  const isRevealed = !isMobile && hovered;
  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={ariaLabel}
      aria-pressed={isMobile ? active : undefined}
      style={{ position: "relative", zIndex: isRevealed ? 2 : undefined, cursor: "pointer", display: "flex", alignItems: "center", transition: "transform 0.1s ease, opacity 0.1s ease", transform: isMobile && pressed ? "scale(0.96)" : "scale(1)", opacity: isMobile && pressed ? 0.75 : 1 }}
      onMouseEnter={isMobile ? undefined : () => { setHovered(true); }}
      onMouseLeave={isMobile ? undefined : () => { setHovered(false); }}
      onFocus={isMobile ? undefined : () => { setHovered(true); }}
      onBlur={isMobile ? undefined : () => { setHovered(false); }}
      onClick={isMobile ? onActivate : undefined}
      onTouchStart={() => setPressed(true)}
      onTouchEnd={() => setPressed(false)}
      onTouchCancel={() => setPressed(false)}
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onActivate(); } }}
    >
      <Image
        src={src}
        alt={alt}
        width={w}
        height={h}
        sizes="175px"
        style={{
          height: "clamp(80px,23vw,175px)",
          width: "auto",
          display: "block",
          transition: "opacity .35s ease",
          opacity: isMobile ? (dimmed ? 0.35 : 1) : (isRevealed ? 0.1 : 1),
        }}
      />
      {!isMobile && (
        <div
          style={{
            position: "absolute",
            top: 0,
            bottom: 0,
            left: 0,
            right: overlayIntoGap ? `calc(-1 * ${DESKTOP_LOGO_GAP})` : 0,
            background: "rgba(255,255,255,0.95)",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            padding: 10,
            opacity: isRevealed ? 1 : 0,
            transition: "opacity .35s ease",
            pointerEvents: "none",
          }}
        >
          <LogoDetails label={shortLabel ?? label} lines={lines} breakComposition />
        </div>
      )}
    </div>
  );
}

export default function AboutSection() {
  const isMobile = useIsMobile();
  const [activeLogo, setActiveLogo] = useState<string | null>(null);

  // Mobile details panel: collapsed (0px, takes no space) until a logo is tapped, then animates
  // to the height of that logo's text. Each logo's details are stacked absolutely inside the
  // panel so their natural heights can be measured; the panel's height follows the active one
  // (and re-measures if the text re-wraps, e.g. on rotation).
  const detailRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const panelRef = useRef<HTMLDivElement>(null);
  const [panelH, setPanelH] = useState(0);
  useEffect(() => {
    const el = activeLogo ? detailRefs.current[activeLogo] : null;
    if (!el) return;
    const ro = new ResizeObserver(() => setPanelH(el.offsetHeight));
    ro.observe(el); // fires once immediately with the initial size
    // Once it has finished opening, make sure the text isn't sitting below the fold.
    const t = setTimeout(() => panelRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" }), 400);
    return () => { ro.disconnect(); clearTimeout(t); };
  }, [activeLogo]);

  const handleActivate = (src: string) => {
    setActiveLogo(prev => prev === src ? null : src);
  };
  return (
    <div style={{ position: "relative", overflow: "hidden", minHeight: "calc(100vh - 98px)", background: "#FFFFFF" }}>
      {!isMobile && <AboutGridPattern />}

      <div style={{
        position: "relative",
        zIndex: 1,
        display: "flex",
        flexWrap: "wrap",
        flexDirection: isMobile ? "column" : "row",
        alignItems: "stretch",
        minHeight: "calc(100vh - 98px)",
      }}>

        {/* Left — Photo */}
        <FadeUp delay={0} style={{
          flex: isMobile ? "0 0 auto" : "0 0 35%",
          width: isMobile ? "100%" : undefined,
          minWidth: isMobile ? 0 : 280,
          position: "relative",
          overflow: "hidden",
          minHeight: isMobile ? "clamp(280px,70vw,420px)" : 540,
          order: isMobile ? 0 : undefined,
        }}>
          {isMobile ? (
            // Mobile: in-flow image at its natural 3:4 ratio, so the box is as tall as the whole
            // photo (390x520 on a phone). `fill` would collapse the box to the 280px minHeight and
            // crop the photo to about half its height.
            <Image
              src="/grad.jpg"
              alt="Cooper Mapes"
              width={1200}
              height={1600}
              priority
              sizes="100vw"
              style={{ width: "100%", height: "auto", display: "block" }}
            />
          ) : (
            // Desktop: the box is stretched to the text column's height, so the photo fills it and
            // crops to fit (focal point 60% / 22%).
            <Image
              src="/grad.jpg"
              alt="Cooper Mapes"
              fill
              priority
              sizes="35vw"
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: "60% 22%",
                display: "block",
              }}
            />
          )}
        </FadeUp>

        {/* Right — Bio. Fills everything right of the photo (the old empty 22% stats column was
            removed so the longer bio has room); right padding matches the left. */}
        <div style={{
          flex: isMobile ? "0 0 auto" : 1,
          width: isMobile ? "100%" : undefined,
          padding: isMobile
            ? "clamp(28px,7vw,48px) clamp(20px,5vw,40px)"
            : "clamp(48px,6vw,80px) clamp(40px,5vw,80px)",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          order: isMobile ? 1 : undefined,
        }}>
          <FadeUp delay={isMobile ? 100 : 150}>
            <h1 style={{
              fontFamily: "var(--font-display)",
              fontWeight: 400,
              fontSize: isMobile ? "clamp(40px,10vw,60px)" : "clamp(44px,6.5vw,80px)",
              lineHeight: 0.92,
              letterSpacing: "0",
              textTransform: "uppercase",
              color: "#111111",
              margin: 0,
            }}>
              {/* Wordmark image sized in em off the h1's font-size (same method as the
                  Projects logo): caps are 606/637 of the image height → 0.8178em tall,
                  and the 0.0078em top offset seats the baseline where the text glyphs
                  would sit in a 0.92 line box. */}
              <Image
                src="/about-logo.png"
                alt="About"
                width={3058}
                height={637}
                priority
                sizes="320px"
                style={{ display: "block", height: "0.8178em", width: "auto", margin: "0.0078em 0 0.0944em" }}
              />
            </h1>
          </FadeUp>

          {/* Load order. Desktop: all four paragraphs and the logo row start on page load as one
              150ms stagger (500 → 1100). On scroll-trigger, the lower ones (below the fold at 1440x900)
              arrived late and separately, each still waiting out its full load delay.
              Mobile: the first paragraph sits below the photo, too low to trip the scroll trigger,
              so it starts on page load; the later paragraphs and logos still fade in on scroll.
              Alignment: justified on desktop, left on mobile — justified at ~30 chars/line left 30 of
              51 lines with gaps over 2x a normal space (worst 35px vs ~4px), measured 2026-11-28. */}
          <FadeUp delay={isMobile ? 150 : 500} onMount>
            <p style={{ fontFamily: "var(--font-body)", fontSize: 20, color: "#3A3A3A", lineHeight: 1.8, marginTop: 28, textAlign: isMobile ? "left" : "justify", textWrap: "pretty" as React.CSSProperties["textWrap"] }}>
              Cooper Mapes is an arranger, composer, and educator who writes for marching and concert bands. Since 2025 he has been the winds arranger for Olive Branch High School in Olive Branch, Mississippi. His 2025 arrangement, <em>Escher Sketch</em>, helped the band to its first Bands of America (BOA) Regional Finals appearance in Memphis, Tennessee. In 2026, with his arrangement <em>Eternal Spire</em>, the band was named Grand Champion at the Mississippi High School Activities Association (MHSAA) 6A State Championship.
            </p>
          </FadeUp>
          <FadeUp delay={isMobile ? 200 : 650} onMount={!isMobile}>
            <p style={{ fontFamily: "var(--font-body)", fontSize: 20, color: "#3A3A3A", lineHeight: 1.8, marginTop: 18, textAlign: isMobile ? "left" : "justify", textWrap: "pretty" as React.CSSProperties["textWrap"] }}>
              Mapes has taught at Hernando High School in Hernando, Mississippi, since 2019 as a brass and field technician, in the program led by Len Killough, his own high school band director. There he teaches weekly mellophone sectionals and advises the band&apos;s student leaders. He was on staff for the band&apos;s first BOA Super Regional Class 2A championship in Indianapolis, Indiana, in 2025. He has also taught on the visual staff of the Memphis Blues Drum and Bugle Corps and teaches private French horn lessons to middle and high school students. He is the author of <em>The Unity of Sound</em>, a guide to balance and ensemble playing for marching brass.
            </p>
          </FadeUp>
          <FadeUp delay={isMobile ? 250 : 800} onMount={!isMobile}>
            <p style={{ fontFamily: "var(--font-body)", fontSize: 20, color: "#3A3A3A", lineHeight: 1.8, marginTop: 18, textAlign: isMobile ? "left" : "justify", textWrap: "pretty" as React.CSSProperties["textWrap"] }}>
              Mapes also composes for concert band and chamber ensembles. His Grade 3 concert band work <em>Mirage</em> was premiered by the Hernando High School Symphonic Band in April 2026. He publishes his catalog through his own company, Keynote Music Publishing. Recordings of his work are on the{" "}
<InlineLink href="/portfolio">Selected Works page</InlineLink>.
            </p>
          </FadeUp>
          <FadeUp delay={isMobile ? 300 : 950} onMount={!isMobile}>
            <p style={{ fontFamily: "var(--font-body)", fontSize: 20, color: "#3A3A3A", lineHeight: 1.8, marginTop: 18, textAlign: isMobile ? "left" : "justify", textWrap: "pretty" as React.CSSProperties["textWrap"] }}>
              Mapes holds a Master of Music in Composition from the University of Memphis, where he is now pursuing a Doctor of Musical Arts in Composition. He also holds a Bachelor of Arts in Music, magna cum laude, from the University of Mississippi. His composition teachers include Dr. Mahir Cetiz, Dr. Kamran İnce, and Dr. Victor Agudelo. He began writing music at age 12, after downloading MuseScore. He still plays French horn with the Magnolia Winds in Oxford, Mississippi.
            </p>
          </FadeUp>

          {/* Logo row */}
          <FadeUp delay={isMobile ? 350 : 1100} onMount={!isMobile}>
            <div style={{
              marginTop: 40,
              paddingTop: 32,
              borderTop: "1px solid #E4E3DE",
              display: "flex",
              // Desktop: the row is only as wide as the logos, so they keep their fixed gap (not spread
              // across the wider bio column) and the divider line ends at the right edge of the HB logo.
              width: isMobile ? undefined : "fit-content",
              gap: isMobile ? "clamp(12px,2vw,28px)" : DESKTOP_LOGO_GAP,
              alignItems: "flex-end",
              justifyContent: isMobile ? "space-between" : "flex-start",
            }}>
              {LOGOS.map(logo => (
                <LogoItem key={logo.src} {...logo} active={activeLogo === logo.src} dimmed={activeLogo !== null && activeLogo !== logo.src} onActivate={() => handleActivate(logo.src)} />
              ))}
            </div>

            {/* Mobile: details for the tapped logo. Collapsed to nothing until a logo is tapped (no
                placeholder, no reserved space); tapping the same logo again closes it. The logos carry
                the full text in their aria-labels, so this is hidden from screen readers to avoid
                reading it twice. */}
            {isMobile && (
              <div
                ref={panelRef}
                aria-hidden="true"
                style={{
                  position: "relative",
                  overflow: "hidden",
                  height: activeLogo ? panelH : 0,
                  transition: "height .35s ease",
                }}
              >
                {LOGOS.map(logo => (
                  <div
                    key={logo.src}
                    ref={(el) => { detailRefs.current[logo.src] = el; }}
                    style={{
                      position: "absolute",
                      top: 0,
                      left: 0,
                      right: 0,
                      paddingTop: 24,
                      textAlign: "center",
                      opacity: activeLogo === logo.src ? 1 : 0,
                      transition: "opacity .35s ease",
                    }}
                  >
                    <LogoDetails label={logo.label} lines={logo.lines} />
                  </div>
                ))}
              </div>
            )}
          </FadeUp>
        </div>

      </div>
    </div>
  );
}
