"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import GridPattern from "./GridPattern";
import { useIsMobile } from "../hooks/useIsMobile";
import { FadeUp } from "./FadeUp";

// Hero buttons. "solid" is the main action (blue fill); "outline" is the second action (blue
// border and text on white) so the two never compete; on hover it fills blue like the solid one.
// They are links (next/link), not buttons, because they navigate: middle-click and "open in new
// tab" work, and screen readers announce them as links.
const BLUE = "#1254D9";
const BLUE_HOVER = "#0E45B5";

function HeroButton({ href, variant, isMobile, children }: {
  href: string; variant: "solid" | "outline"; isMobile: boolean; children: React.ReactNode;
}) {
  const [hovered, setHovered] = useState(false);
  const [pressed, setPressed] = useState(false);
  const solid = variant === "solid";
  const filled = solid || hovered;

  return (
    <Link
      href={href}
      onMouseEnter={isMobile ? undefined : () => setHovered(true)}
      onMouseLeave={isMobile ? undefined : () => setHovered(false)}
      onTouchStart={() => setPressed(true)}
      onTouchEnd={() => setPressed(false)}
      onTouchCancel={() => setPressed(false)}
      style={{
        fontFamily: "var(--font-body)", fontSize: isMobile ? 16 : 18, fontWeight: 600, letterSpacing: "0.05em", textTransform: "uppercase",
        display: "inline-flex", alignItems: "center", justifyContent: "center", boxSizing: "border-box",
        // Fixed 52px height (border included, via border-box) keeps the button on the 4px grid;
        // padding alone can't, because the 1.5px border adds 3px (unslop audit, 2026-12-19).
        // Phones: 44px (Apple's minimum tap size) and 16px text; 52/18 outweighed the name (Cooper, 2026-12-29).
        cursor: "pointer", lineHeight: 1, height: isMobile ? 44 : 52, padding: "0 20px", borderRadius: 0, textDecoration: "none", whiteSpace: "nowrap",
        color: filled ? "#ffffff" : BLUE,
        background: filled ? (solid && hovered ? BLUE_HOVER : BLUE) : "#ffffff",
        border: `1.5px solid ${solid && hovered ? BLUE_HOVER : BLUE}`,
        transition: "background-color .2s ease, border-color .2s ease, color .2s ease, transform 0.1s ease, opacity 0.1s ease",
        transform: isMobile && pressed ? "scale(0.96)" : "scale(1)",
        opacity: isMobile && pressed ? 0.75 : 1,
      }}
    >
      {children}
    </Link>
  );
}

export default function HomeSection() {
  const isMobile = useIsMobile();
  // Hero + footer exactly fill the viewport on every screen, so the home page never scrolls: the
  // footer keeps its size and the hero takes whatever height is left (Cooper, 2026-12-14; phones
  // already worked this way, desktop used to be a full screen tall with the footer below it).
  // The footer's height depends on text wrapping, so the footer measures itself and publishes it
  // as --footer-h (Footer.tsx). The nav is fixed over the page, so the hero starts at the top
  // behind it and pads 96px down to center its content in the visible space between nav and footer.
  // Eyebrow sits on the body scale: 16 on phones, 20 on desktop. It used to be a fluid
  // clamp(16px,1.45vw,22px), which landed between scale steps (18.6px at 1280 wide) — unslop audit 2026-12-19.
  // Phones 380px wide or narrower get 14, or the roles line runs wider than the name (Cooper,
  // 2026-12-29). The * 100 makes the clamp a switch: it is 14 or 16, never a size in between.
  const eyebrowSize = isMobile ? "clamp(14px, calc((100vw - 380px) * 100), 16px)" : 20;

  return (
    <section id="home">
      {/* ── Hero ── */}
      <div style={{
        position: "relative",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        // +2px: the footer overlaps the section above it by 2px (marginTop: -2 in Footer.tsx), so the
        // hero is 2px taller to land the footer's bottom edge exactly on the screen's bottom edge.
        minHeight: "calc(100svh - var(--footer-h, 0px) + 2px)",
        background: "#ffffff",
        paddingTop: 96,
      }}>
        <GridPattern interactive />

        <div style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          padding: isMobile
            ? "clamp(48px,14vw,72px) clamp(20px,5vw,40px)"
            : "clamp(48px,10vh,96px) clamp(24px,5vw,64px)",
          position: "relative",
          zIndex: 1,
        }}>
          {/* Entrance stagger: name 100ms, roles 250/300/350, availability 400, buttons 450, so the
              buttons are fully in by ~1.05s. It used to run 150 → 1150 (buttons in at ~1.75s,
              last thing on screen) — shortened after the unslop audit, 2026-12-19. */}
          {/* H1 */}
          <FadeUp delay={100}>
            <h1 style={{ fontFamily: "var(--font-display)", fontWeight: 400, fontSize: isMobile ? "min(clamp(27px,9.6vw,60px), calc((100vw - 2 * clamp(20px,5vw,40px)) / 9.71))" : "min(clamp(43.2px,8.64vw,115.2px), calc((100vw - 2 * clamp(24px,5vw,64px)) / 10.781))", lineHeight: ".84", letterSpacing: "0", textTransform: "uppercase", color: "#111111", margin: 0 }}>
              {/* Wordmark image, sized in em off the h1's own font-size (same method as the
                  page-title logos). The small letters' caps are 607px of the 861px-tall image
                  → image is 1.1035em tall and 9.703em wide; the big C and M rise above the
                  cap line. marginTop (-0.3192em) puts the image's baseline where the text
                  glyphs' baseline sat in this 0.84 line box, and marginBottom keeps the box
                  0.84em tall so the spacing below is unchanged. The font-size above is capped
                  so the 9.703em-wide image always fits between the hero's side padding.
                  Sizes are 90% of the original (10% smaller than first set); 10.781 = 9.703 / 0.9.
                  Phones go the full width between the side padding instead (9.71), so the name is
                  wider than the roles line under it (Cooper, 2026-12-29). */}
              <Image
                src="/name-wordmark.png"
                alt="Cooper Mapes"
                width={7571}
                height={861}
                priority
                sizes="(max-width: 768px) 100vw, 1250px"
                style={{ display: "block", height: "1.1035em", width: "auto", margin: "-0.3192em 0 0.0557em" }}
              />
            </h1>
          </FadeUp>

          {/* Eyebrow */}
          <div style={{ display: "flex", gap: 8, alignItems: "center", marginTop: 20 }}>
            <FadeUp delay={250} style={{ display: "inline-block" }}>
              <span style={{ fontFamily: "var(--font-body)", fontSize: eyebrowSize, fontWeight: 500, letterSpacing: "0.05em", textTransform: "uppercase", color: "#111111" }}>Arranger</span>
            </FadeUp>
            <FadeUp delay={250} style={{ display: "inline-block" }}>
              <span style={{ fontFamily: "var(--font-body)", fontSize: eyebrowSize, fontWeight: 500, color: "#111111", opacity: 0.5 }}> · </span>
            </FadeUp>
            <FadeUp delay={300} style={{ display: "inline-block" }}>
              <span style={{ fontFamily: "var(--font-body)", fontSize: eyebrowSize, fontWeight: 500, letterSpacing: "0.05em", textTransform: "uppercase", color: "#111111" }}>Composer</span>
            </FadeUp>
            <FadeUp delay={300} style={{ display: "inline-block" }}>
              <span style={{ fontFamily: "var(--font-body)", fontSize: eyebrowSize, fontWeight: 500, color: "#111111", opacity: 0.5 }}> · </span>
            </FadeUp>
            <FadeUp delay={350} style={{ display: "inline-block" }}>
              <span style={{ fontFamily: "var(--font-body)", fontSize: eyebrowSize, fontWeight: 500, letterSpacing: "0.05em", textTransform: "uppercase", color: "#111111" }}>Educator</span>
            </FadeUp>
          </div>

          {/* Availability (Cooper, 2026-12-15). Plain text: the Get In Touch button does the linking.
              Phones: 10px wider on each side, so it stays on two lines at 360px wide. */}
          <FadeUp delay={400} style={{ marginTop: 20 }}>
            <p style={{ fontFamily: "var(--font-body)", fontSize: isMobile ? 18 : 20, fontWeight: 400, lineHeight: 1.5, color: "#5A5A5A", margin: isMobile ? "0 -10px" : 0, textWrap: "balance" as React.CSSProperties["textWrap"] }}>
              Now accepting arrangement commissions for the fall 2027 marching season.
            </p>
          </FadeUp>

          {/* CTAs. Desktop: side by side, equal widths (inline-grid with two 1fr columns sizes both
              to the wider label). Phones: stacked, Get In Touch on top, both as wide as the longer
              label (one 1fr column), not full width: full-width bars looked oversized (Cooper, 2026-12-15). */}
          <FadeUp delay={450} style={{ marginTop: isMobile ? 28 : 32 }}>
            <div style={isMobile
              ? { display: "inline-grid", gridTemplateColumns: "1fr", gap: 12 }
              : { display: "inline-grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              {/* Get In Touch is the main action (Cooper, 2026-12-15): first and solid. */}
              <HeroButton href="/contact?topic=arranging" variant="solid" isMobile={isMobile}>Get In Touch</HeroButton>
              <HeroButton href="/portfolio" variant="outline" isMobile={isMobile}>Explore My Works</HeroButton>
            </div>
          </FadeUp>
        </div>
      </div>
    </section>
  );
}
