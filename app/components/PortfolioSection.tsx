"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { fitTitle } from "../lib/fitTitle";
import { ARRANGEMENT_WORKS, ENSEMBLE_WORKS, type ScoreWork } from "../lib/scoreWorks";
import { useIsMobile } from "../hooks/useIsMobile";
import { FadeUp } from "./FadeUp";
import PageGridPattern from "./PageGridPattern";
import { scatterTiles } from "../lib/scatterTiles";
import { usePanelBox } from "../hooks/usePanelBox";
import { CoverflowCarousel } from "./CoverflowCarousel";
import { AudioPlayer } from "./AudioPlayer";
import { ArrowRight, Plus } from "@phosphor-icons/react";

// ── Works data ────────────────────────────────────────────────────────────────
// Filler until Cooper writes each piece's description (edit the `description` field per work).
const PLACEHOLDER_DESCRIPTION =
  "Placeholder description. A short paragraph about this piece will go here: what inspired it, how it was written, and what to listen for.";

// `achievements` is optional: list each award as one string and it shows under the description.
type Work = {
  slot: string; title: string; type: string; year: string; length: string;
  image: string; audio: string; posY: number; description: string; achievements?: string[];
  volume?: number; // playback level, 0-1 (default 1); lowers one track without editing the audio file
};

// Grey tiles for this page's background grid. Each page has its own layout (see scatterTiles).
const PORTFOLIO_TILES = scatterTiles(20802284);

// "More about this work" panel under the Marching Band player (description + achievements).
// Shown per work, only when it has something real to say: a written description (not
// PLACEHOLDER_DESCRIPTION) or an achievements list. Placeholder text never renders.
// Cooper, 2026-12-15: achievements on for Eternal Spire and Escher Sketch; descriptions to come.
const hasRealDescription = (w: Work) => w.description !== PLACEHOLDER_DESCRIPTION;
const hasAchievements = (w: Work) => !!w.achievements && w.achievements.length > 0;
const hasWorkDetails = (w: Work) => hasRealDescription(w) || hasAchievements(w);

const WORKS: Work[] = [
  { slot: "pf-spire",     title: "Eternal Spire",     type: "Marching Band",  year: "2026", length: "7:03", image: "/portfolio/images/pf-spire.jpeg",     audio: "/portfolio/audio/eternal-spire.mp3",    posY: 50, description: PLACEHOLDER_DESCRIPTION, achievements: ["Grand Champion - MHSAA 6A State Championship", "Grand Champion - Mississippi Invitational Marching Classic","All Superior Ratings - MHSAA State Evaluations", "Participant - BOA Middle Tennessee Regional"] },
  { slot: "pf-escher",    title: "Escher Sketch",     type: "Marching Band",  year: "2025", length: "6:21", image: "/portfolio/images/pf-escher.jpeg",    audio: "/portfolio/audio/escher-sketch.mp3",    posY: 2 , description: PLACEHOLDER_DESCRIPTION, achievements: ["Finalist - BOA Memphis Regional", "2nd Place - MHSAA State Championship", "2nd Place - ICC Tomahawk Marching Band Championship", "All Superior Ratings - MHSAA State Evaluations"] },
  { slot: "pf-calmstorm", title: "In Calm and Storm", type: "Drum Corps",     year: "2026", length: "3:33", image: "/portfolio/images/pf-calmstorm.jpeg", audio: "/portfolio/audio/in-calm-and-storm.mp3", posY: 50, description: PLACEHOLDER_DESCRIPTION },
  { slot: "pf-ramayana",  title: "Ramayana",          type: "Drum Corps",     year: "2025", length: "2:00", image: "/portfolio/images/pf-ramayana.jpeg",  audio: "/portfolio/audio/ramayana.mp3",          posY: 16, description: PLACEHOLDER_DESCRIPTION },
  { slot: "pf-grace",     title: "Amazing Grace",     type: "Brass Ensemble", year: "2024", length: "1:51", image: "/portfolio/images/pf-grace.jpeg",     audio: "/portfolio/audio/amazing-grace.mp3",    posY: 50, description: PLACEHOLDER_DESCRIPTION },
  { slot: "pf-gospel",    title: "Gospel",            type: "Flow Chorale",   year: "2025", length: "0:44", image: "/portfolio/images/pf-gospel.jpeg",    audio: "/portfolio/audio/gospel.mp3",            posY: 50, description: PLACEHOLDER_DESCRIPTION },
  { slot: "pf-horkstow",  title: "Horkstow Grange",   type: "Flow Chorale",   year: "2026", length: "0:37", image: "/portfolio/images/pf-horkstow.jpeg",  audio: "/portfolio/audio/horkstow-grange.mp3",  posY: 50, description: PLACEHOLDER_DESCRIPTION },
  { slot: "pf-jurassic",  title: "Jurassic Park",     type: "Flow Chorale",   year: "2026", length: "1:20", image: "/portfolio/images/pf-jurassic.jpeg",  audio: "/portfolio/audio/jurassic-park.mp3",    posY: 48, description: PLACEHOLDER_DESCRIPTION },
  { slot: "pf-partys-over", title: "When the Party's Over", type: "Marching Band", year: "2026", length: "2:00", image: "/portfolio/images/pf-partys-over.jpg", audio: "/portfolio/audio/when-the-partys-over.mp3", posY: 75, description: PLACEHOLDER_DESCRIPTION },
  { slot: "pf-awakening",   title: "The Awakening",          type: "Drum Corps", year: "2026", length: "0:54", image: "/portfolio/images/pf-awakening.jpg",   audio: "/portfolio/audio/awakening.mp3",          posY: 50, description: PLACEHOLDER_DESCRIPTION, volume: 0.95 },
];

// ── Player: carousel + audio + "More about this work" ────────────────────────
// Mounted only while its section is open, so WaveSurfer is created on open and
// destroyed (audio stops) on close.
function WorksPlayer({ works }: { works: Work[] }) {
  const [pfIndex,  setPfIndex]  = useState(0);
  const [aboutOpen, setAboutOpen] = useState(false);
  const isMobile = useIsMobile();

  const work = works[pfIndex];

  const slides = works.map(w => ({
    src: w.image,
    alt: w.title,
    title: w.title,
    meta: [
      { label: "Type",   value: w.type },
      { label: "Year",   value: w.year },
      { label: "Length", value: w.length },
    ],
    objectPositionY: w.posY,
  }));

  return (
    <>
      {/* ── Carousel ── */}
      <FadeUp delay={0}>
        <div style={{ marginTop: 28 }}>
          <CoverflowCarousel
            slides={slides}
            onSelectedChange={(i) => { setPfIndex(i); setAboutOpen(false); }}
          />
        </div>
      </FadeUp>

      {/* ── Audio player ── (shared with the work pages: AudioPlayer.tsx). Turning the carousel
          swaps the track; the player fades the old one out and loads the new one. */}
      <div style={{ display: "flex", justifyContent: "center", marginTop: 32 }}>
        <AudioPlayer track={{ src: work.audio, title: work.title, length: work.length, volume: work.volume }} />
      </div>
      {/* ── More about this work ── only for works with a real description or achievements
          (see hasWorkDetails above). */}
      {hasWorkDetails(work) && <>
        <div style={{ display: "flex", justifyContent: "center", marginTop: 8 }}>
          <div style={{ width: "100%", maxWidth: 420, borderTop: "1px solid #DBDBDB", borderBottom: "1px solid #DBDBDB" }}>
            <button
              type="button"
              onClick={() => setAboutOpen(o => !o)}
              aria-expanded={aboutOpen}
              aria-controls="work-about"
              // Phones center the label to match the centered page; the + stays pinned right
              // (absolute) so it doesn't push the label off center (Cooper, 2026-12-15).
              style={isMobile
                ? { position: "relative", width: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "transparent", border: "none", padding: "16px 40px", cursor: "pointer", fontFamily: "var(--font-body)", fontSize: 16, fontWeight: 600, letterSpacing: "0.05em", textTransform: "uppercase", color: "#111111", textAlign: "center" }
                : { width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, background: "transparent", border: "none", padding: "16px 16px", cursor: "pointer", fontFamily: "var(--font-body)", fontSize: 16, fontWeight: 600, letterSpacing: "0.05em", textTransform: "uppercase", color: "#111111", textAlign: "left" }}
            >
              Achievements
              <Plus size={16} weight="bold" aria-hidden style={{ flexShrink: 0, transition: "transform .35s ease", transform: aboutOpen ? "rotate(45deg)" : "rotate(0deg)", ...(isMobile ? { position: "absolute", right: 16, top: "50%", marginTop: -8 } : {}) }} />
            </button>
            <div id="work-about" role="region" aria-hidden={!aboutOpen} style={{ display: "grid", gridTemplateRows: aboutOpen ? "1fr" : "0fr", transition: "grid-template-rows .35s ease" }}>
              <div style={{ overflow: "hidden", minHeight: 0 }}>
                {hasRealDescription(work) && (
                  <p style={{ fontFamily: "var(--font-body)", fontSize: 18, lineHeight: 1.7, color: "#3A3A3A", margin: 0, padding: "4px 16px 20px", textAlign: isMobile ? "center" : undefined }}>
                    {work.description}
                  </p>
                )}
                {hasAchievements(work) && work.achievements && (
                  <div style={{ padding: hasRealDescription(work) ? "0 16px 20px" : "4px 16px 20px" }}>
                    {/* The toggle itself reads "Achievements", so this subheading only appears
                        when a description sits above the list. */}
                    {hasRealDescription(work) && (
                      <div style={{ fontFamily: "var(--font-body)", fontSize: 16, fontWeight: 600, letterSpacing: "0.05em", textTransform: "uppercase", color: "#111111", marginBottom: 6, textAlign: isMobile ? "center" : undefined }}>
                        Achievements
                      </div>
                    )}
                    {/* Phones: centered like the rest of the page. Each entry is written "Award - Competition";
                        phones split it at the " - " into two lines (award 18px weight 600 for contrast, then competition 16px, so
                        "Mississippi Invitational Marching Classic" fits one line down to 375px) with no dash,
                        and 10px between entries so each pair reads as one item (Cooper, 2026-12-15).
                        Desktop shows the entry as written, on one line. */}
                    <ul style={isMobile
                      ? { margin: 0, padding: 0, listStyle: "none", textAlign: "center", display: "flex", flexDirection: "column", gap: 10 }
                      : { margin: 0, padding: 0, listStyle: "none" }}>
                      {work.achievements.map(a => {
                        const split = a.indexOf(" - ");
                        return (
                          <li key={a} style={{ fontFamily: "var(--font-body)", fontSize: 18, lineHeight: 1.6, color: "#5A5A5A", textWrap: isMobile ? "balance" : undefined } as React.CSSProperties}>
                            {isMobile && split > 0
                              ? <><span style={{ display: "block", fontWeight: 600 }}>{a.slice(0, split)}</span><span style={{ display: "block", fontSize: 16 }}>{a.slice(split + 3)}</span></>
                              : a}
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </>}

    </>
  );
}

// ── Title-page grid (Arrangements row and Ensemble/Chamber/Solo row) ──────────
// The pieces live in app/lib/scoreWorks.ts (shared with the /<slug> work pages); each
// work's `category` decides which row lists it. Each card links to its work page.

// One title-page card. Desktop hover: the frame lifts 4px, gains a soft shadow and a slightly darker border.
function EnsembleCard({ w, isMobile }: { w: ScoreWork; isMobile: boolean }) {
  const [hovered, setHovered] = useState(false);
  const lifted = !isMobile && hovered;
  return (
    <Link href={`/${w.slug}`} style={{ display: "block", color: "inherit", textDecoration: "none" }}>
    <figure style={{ margin: 0 }} onMouseEnter={isMobile ? undefined : () => setHovered(true)} onMouseLeave={isMobile ? undefined : () => setHovered(false)}>
      {/* Fixed portrait-shaped box (letter ratio) with the page centered inside it, so portrait
          and landscape title pages share one caption line. The border is on the box, not the
          image, so a landscape page sits inside a portrait-shaped frame like the others. */}
      {/* Phones: 64% wide and centered, the same size as the cover on the work page itself, so a
          row with one card doesn't fill a whole screen (Cooper, 2026-12-07). */}
      <div style={{ width: isMobile ? "64%" : undefined, margin: isMobile ? "0 auto" : undefined, aspectRatio: "1200 / 1553", display: "flex", alignItems: "center", justifyContent: "center", border: `1px solid ${lifted ? "#BCBCBC" : "#DBDBDB"}`, boxSizing: "border-box", transition: "transform .2s ease, box-shadow .2s ease, border-color .2s ease", transform: lifted ? "translateY(-4px)" : "none", boxShadow: lifted ? "0 10px 24px rgba(0,0,0,0.10)" : "0 0 0 rgba(0,0,0,0)" }}>
        <Image
          src={w.image}
          alt={`${w.title} title page`}
          width={w.width}
          height={w.height}
          sizes="(max-width: 768px) 64vw, 340px"
          style={{ display: "block", width: "100%", height: "auto" }}
        />
      </div>
      <figcaption style={{ marginTop: 16, textAlign: "center", containerType: "inline-size" }}>
        {/* One line always (fitTitle). The line height is fixed so a shrunk title keeps the text below level with the other cards. */}
        <div style={{ fontFamily: "var(--font-display)", fontWeight: 400, fontSize: fitTitle(isMobile ? "22px" : "26px", w.title), whiteSpace: "nowrap", lineHeight: isMobile ? "24px" : "28px", letterSpacing: "0", textTransform: "uppercase", color: "#111111" }}>{w.title}</div>
        <div style={{ fontFamily: "var(--font-body)", fontSize: 18, fontWeight: 600, color: "#111111", marginTop: 8 }}>{w.ensemble}</div>
        <div style={{ fontFamily: "var(--font-body)", fontSize: 18, color: "#5A5A5A", marginTop: 4 }}>
          {[w.duration, w.grade, w.year].map((part, i) => (
            <span key={i}>
              {i > 0 && <span style={{ color: "#B5B5B5", margin: "0 8px" }}>|</span>}
              {part}
            </span>
          ))}
        </div>
        {/* Phones have no hover lift, so the card says it opens something (Cooper, 2026-12-07). The arrow
            drops 0.175em (2.8px at 16px): flex centering puts it at the middle of Piazzolla's tall line
            box, which sits above the middle of the lowercase letters (measured in the browser). */}
        {isMobile && (
          <div style={{ display: "inline-flex", alignItems: "center", gap: 8, marginTop: 12, fontFamily: "var(--font-body)", fontSize: 16, fontWeight: 600, color: "#1254D9" }}>
            {w.audio ? "View score & audio" : "View score"} <ArrowRight size={16} weight="bold" aria-hidden style={{ position: "relative", top: "0.175em" }} />
          </div>
        )}
      </figcaption>
    </figure>
    </Link>
  );
}

// Fades up when its row opens, the same shared <FadeUp> as the Marching Band carousel (it waits for
// the title-page images, so the cards never fade in empty). Before 2026-12-14 the grid just popped in.
function EnsembleGrid({ works, isMobile }: { works: ScoreWork[]; isMobile: boolean }) {
  // Three or more cards spread edge to edge; fewer are centered as a group, so a row with one
  // card (only Joy to the World, 2026-12-19) doesn’t leave it stranded at the left edge.
  // Tablets (769-1023px) get two per row, centered: three made the columns so narrow that long
  // titles shrank below 14px (Cooper, 2026-12-26).
  const isTablet = useIsMobile(1023) && !isMobile;
  const perRow = isTablet ? 2 : 3;
  const few = works.length < perRow;
  return (
    <FadeUp delay={0}>
    <div style={{
      display: "grid",
      // Desktop: three fixed-ish columns spread edge to edge of the row (first at the left
      // edge, last at the right edge, middle centered). Columns shrink on narrower screens.
      gridTemplateColumns: isMobile ? "1fr" : `repeat(${few ? works.length : perRow}, minmax(0, 340px))`,
      justifyContent: isMobile ? undefined : few || isTablet ? "center" : "space-between",
      gap: isMobile ? 32 : 40,
      maxWidth: isMobile ? 420 : undefined,
      margin: isMobile ? "0 auto" : 0,
      padding: isMobile ? "8px 0 48px" : "40px 0 56px",
    }}>
      {works.map(w => <EnsembleCard key={w.slug} w={w} isMobile={isMobile} />)}
    </div>
    </FadeUp>
  );
}

// ── Collapsible category row ──────────────────────────────────────────────────
// Mobile size for the "Ensemble/Chamber/Solo" heading so it stays on one line. The label is ~15.9x
// its font size wide in Alfa Slab One; the room for it is the screen minus 32px side padding,
// the 16px gap and the 24px + icon (72px). Dividing by 16.5 instead of 15.9 leaves a ~4% margin.
// ≈19px on a 390px phone, ≈17.5px on a 360px phone, capped at the normal 32px max.
const ENSEMBLE_MOBILE_FONT_SIZE = "min(32px, calc((100vw - 72px) / 16.5))";

function CategoryRow({ id, label, open, onToggle, isMobile, mobileFontSize, children }: {
  id: string; label: string; open: boolean; onToggle: () => void; isMobile: boolean; mobileFontSize?: string; children: React.ReactNode;
}) {
  return (
    <div style={{ borderBottom: "1px solid #DBDBDB" }}>
      <h2 style={{ margin: 0 }}>
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          aria-controls={id}
          style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, background: "transparent", border: "none", padding: isMobile ? "24px 0" : "28px 0", cursor: "pointer", fontFamily: "var(--font-display)", fontWeight: 400, fontSize: isMobile ? (mobileFontSize ?? "clamp(22px,6vw,32px)") : "clamp(26px,3vw,40px)", lineHeight: 1, letterSpacing: "0", textTransform: "uppercase", color: "#111111", textAlign: "left" }}
        >
          {label}
          <Plus size={isMobile ? 24 : 32} weight="bold" aria-hidden style={{ flexShrink: 0, transition: "transform .35s ease", transform: open ? "rotate(45deg)" : "rotate(0deg)" }} />
        </button>
      </h2>
      <div id={id} role="region">{open && children}</div>
    </div>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────
const MARCHING_BAND_WORKS = WORKS; // all current works; move pieces to an ensemble list later

type Section = "arrangements" | "marching" | "ensemble";
const isSection = (v: string | null | undefined): v is Section => v === "arrangements" || v === "marching" || v === "ensemble";

// A browser refresh of /portfolio starts with every row closed (Cooper, 2026-12-03), even though
// the open row is kept in the address. Only the first Portfolio mount after a full page load can
// be that refresh: later mounts come from in-site navigation (a work page's back link, the
// browser Back button), which should still reopen the row. Module state survives in-site
// navigation but resets on a real load, so this flag marks "first mount checked".
let hardLoadChecked = false;
function isRefreshOfThisPage() {
  const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
  return nav?.type === "reload" && nav.name === window.location.href;
}

// `initialOpen` comes from ?open=arrangements|marching|ensemble (see PortfolioFromLink). The work
// pages' back link uses ?open=arrangements or ?open=ensemble so visitors return to the row they came from.
export default function PortfolioSection({ initialOpen }: { initialOpen?: string } = {}) {
  const isMobile = useIsMobile();
  const sectionRef = useRef<HTMLElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const panel = usePanelBox(sectionRef, panelRef);
  // Decided in the initializer (before the first paint, so a refresh never flashes a row open).
  // Only the instance that has an initialOpen reads the browser: that's the client-rendered one
  // from PortfolioFromLink. The Suspense-fallback copy (and the server render) skips it.
  const [openSection, setOpenSection] = useState<Section | null>(() =>
    isSection(initialOpen) && !(!hardLoadChecked && isRefreshOfThisPage()) ? initialOpen : null
  );
  // After the first mount: mark the check done and, on a refresh, drop ?open from the address so
  // the URL matches the closed rows. (No state change here; the initializer already decided.)
  useEffect(() => {
    if (initialOpen === undefined || hardLoadChecked) return;
    hardLoadChecked = true;
    if (isRefreshOfThisPage()) window.history.replaceState(null, "", window.location.pathname);
  }, [initialOpen]);
  // Keep the footer on the bottom edge of the screen while the rows are closed: the section is at
  // least (viewport - footer height) tall. The footer publishes its measured height as --footer-h
  // (Footer.tsx), so it's already known when this page mounts (no jump on page switch).
  // The open row is mirrored into the address (?open=...) without adding a history entry,
  // so the browser's Back button from a work page also lands on the opened row.
  const toggle = (k: Section) => {
    const next = openSection === k ? null : k;
    setOpenSection(next);
    window.history.replaceState(null, "", next ? `${window.location.pathname}?open=${next}` : window.location.pathname);
  };

  return (
    <section ref={sectionRef} id="portfolio" style={{ background: "#ffffff", paddingTop: "96px", boxSizing: "border-box", minHeight: "calc(100svh - var(--footer-h, 0px) + 2px)", position: "relative", overflow: "hidden" }}>
      {!isMobile && <PageGridPattern blocks={PORTFOLIO_TILES} avoid={panel} />}
      <div style={{
        position: "relative",
        zIndex: 1,
        maxWidth: 1320,
        margin: "0 auto",
        padding: isMobile
          ? "clamp(32px,8vw,56px) clamp(16px,4vw,32px) clamp(32px,6vw,56px)"
          : "clamp(48px,6vw,96px) clamp(24px,5vw,64px) clamp(48px,5vw,64px)",
      }}>

        {/* ── Header ── */}
        <div style={{ display: "flex", justifyContent: "center", borderBottom: "1px solid #DBDBDB", paddingBottom: 24 }}>
          <FadeUp delay={150}>
            <h1 style={{ fontFamily: "var(--font-display)", fontWeight: 400, fontSize: isMobile ? "clamp(40px,10vw,60px)" : "clamp(44px,6.5vw,80px)", lineHeight: .92, letterSpacing: "0", textTransform: "uppercase", color: "#111111", margin: 0, textAlign: "center" }}>
              {/* Wordmark image, sized in em off the h1's own font-size so its cap height
                  matches the other page titles (same method as the Projects logo): caps are
                  607/635 of the image height → 0.8139em tall, and the 0.0207em top offset
                  seats its baseline where the text glyphs would sit in a 0.92 line box.
                  On phones the full one-line width (10.35em) is wider than the screen, so
                  width is capped to the available space and the height follows. */}
              <Image
                src="/selected-works-logo.png"
                alt="Selected Works"
                width={8072}
                height={635}
                priority
                sizes="(max-width: 768px) 100vw, 830px"
                style={{
                  display: "block",
                  width: "min(10.347em, calc(100vw - 2 * clamp(16px, 4vw, 32px)))",
                  height: "auto",
                  margin: "0.0207em 0 0.0854em",
                }}
              />
            </h1>
          </FadeUp>
        </div>

        {/* White panel behind the three rows (and whatever opens inside them) so the background grid
            doesn't run behind the text. It grows as a row expands and reaches 32px past the
            divider lines on each side, so the lines don't sit on the panel's edge. */}
        {/* Rows fade up after the title (title 150ms, rows 350ms — same rhythm as Contact). The
            accordion redesign had dropped the fade the old carousel/player had. */}
        <FadeUp delay={350}>
        <div ref={panelRef} style={{ background: "#FFFFFF", padding: isMobile ? 0 : "0 32px", margin: isMobile ? 0 : "0 -32px" }}>
          <CategoryRow id="pf-arrangements" label="Arrangements" open={openSection === "arrangements"} onToggle={() => toggle("arrangements")} isMobile={isMobile}>
            <EnsembleGrid works={ARRANGEMENT_WORKS} isMobile={isMobile} />
          </CategoryRow>
          <CategoryRow id="pf-marching" label="Marching Band" open={openSection === "marching"} onToggle={() => toggle("marching")} isMobile={isMobile}>
            <div style={{ paddingBottom: 40 }}>
              <WorksPlayer works={MARCHING_BAND_WORKS} />
            </div>
          </CategoryRow>
          {/* The row only appears once it has a visible piece: all of them are hidden for now
              (Cooper, 2026-12-07). Un-hiding any piece in scoreWorks.ts brings the row back. */}
          {ENSEMBLE_WORKS.length > 0 && (
            <CategoryRow id="pf-ensemble" label="Ensemble/Chamber/Solo" mobileFontSize={ENSEMBLE_MOBILE_FONT_SIZE} open={openSection === "ensemble"} onToggle={() => toggle("ensemble")} isMobile={isMobile}>
              <EnsembleGrid works={ENSEMBLE_WORKS} isMobile={isMobile} />
            </CategoryRow>
          )}
        </div>
        </FadeUp>

      </div>
    </section>
  );
}
