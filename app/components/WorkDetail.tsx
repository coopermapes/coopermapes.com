"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, CaretLeft, CaretRight, Plus, X } from "@phosphor-icons/react";
import { useIsMobile } from "../hooks/useIsMobile";
import { FadeUp } from "./FadeUp";
import { InlineLink } from "./InlineLink";
import { SignupForm } from "./SignupForm";
import { AudioPlayer } from "./AudioPlayer";
import { getScoreWork, isOnSale, isScoreOnlyOnSale, type ScoreWork } from "../lib/scoreWorks";

// One page per concert/chamber/solo piece (coopermapes.com/<slug>), opened from the title-page grid
// on /portfolio. Layout agreed 2026-11-29: title page left, essentials + purchase right,
// reading material (program note, instrumentation, premiere) below. Phones stack it all.
// It must read as a catalog page, not a shop: one restrained button, no store furniture.

const GUTTER = "clamp(24px,5vw,64px)";

// ── Payhip ────────────────────────────────────────────────────────────────────
// Payhip's script binds its buttons in Payhip.Setup(), which it only attaches to the
// window "load" event. Arriving here by client-side navigation (from the grid), "load"
// has already fired, so Setup never runs on its own; later visits need the buttons
// re-bound. Payhip.Button.initiate() re-binds by cloning and replacing each button node,
// so the <a> is written as raw HTML inside a wrapper React doesn't manage.
// Payhip shows its own floating cart button only while the cart has items, which is
// the "cart only when it has something in it" behavior decided for the store.
type PayhipGlobal = { Setup?: () => void; Button?: { initiate?: () => void } };
declare global {
  interface Window { Payhip?: PayhipGlobal; PayhipSetupFinished?: boolean; PayhipConfig?: Record<string, unknown> }
}
const PAYHIP_SCRIPT_ID = "payhip-js";

// Called once per page (in WorkDetail), not once per button: with two buttons, two copies of
// this effect could both run Setup() before PayhipSetupFinished is set and bind every button
// twice, so one click would add two items to the cart.
function usePayhip(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return;
    // The cart is off unless PayhipConfig.enableCart is set before Setup runs (without it,
    // clicking Add to Cart throws inside payhip.js). Bottom-right keeps the floating cart
    // button clear of the fixed nav; colors are the site's accent blue.
    window.PayhipConfig = {
      enableCart: true,
      cart: { position: "bottom-right", launcherBackground: "#1254D9", checkoutButtonBackground: "#1254D9" },
    };
    if (!document.getElementById(PAYHIP_SCRIPT_ID)) {
      const s = document.createElement("script");
      s.id = PAYHIP_SCRIPT_ID;
      s.src = "https://payhip.com/payhip.js";
      s.async = true;
      document.head.appendChild(s);
    }
    let tries = 0;
    const timer = window.setInterval(() => {
      const P = window.Payhip;
      if (P?.Setup && P.Button?.initiate) {
        window.clearInterval(timer);
        if (!window.PayhipSetupFinished) P.Setup();
        else P.Button.initiate();
      } else if (++tries > 75) {
        // ~15s: give up. The button is a real link to the Payhip product page, so it still works.
        window.clearInterval(timer);
      }
    }, 200);
    return () => window.clearInterval(timer);
  }, [enabled]);
}

const buttonText: React.CSSProperties = {
  fontFamily: "var(--font-body)",
  fontWeight: 600,
  letterSpacing: "0.05em",
  textTransform: "uppercase",
};

// "primary" = solid blue (main edition). "secondary" = outlined, fills blue on hover, like
// InquireButton (the cheaper Score Only edition). `label` is HTML (entities allowed). `mobileLabel`
// (optional) replaces it on phones, e.g. "Score & Parts - $30", which fits a 360px screen.
function PurchaseButton({ payhipId, label, mobileLabel, variant = "primary", isMobile }: { payhipId: string; label: string; mobileLabel?: string; variant?: "primary" | "secondary"; isMobile: boolean }) {
  const [hovered, setHovered] = useState(false);
  // The visible button is the wrapper (React owns its colors); the Payhip <a> fills it and
  // inherits the wrapper's text color, since Payhip clones the <a> and React can't restyle it.
  // The <a> markup must not change between renders (React would re-insert it and drop Payhip's
  // click binding), so its side padding reads a CSS variable the wrapper sets (--pb-pad-x), and
  // both labels are always in it: the wrapper's data-pb-short picks which one shows (globals.css).
  const text = mobileLabel
    ? `<span class="pb-label-full">${label}</span><span class="pb-label-short">${mobileLabel}</span>`
    : label;
  const html =
    `<a href="https://payhip.com/b/${payhipId}" class="payhip-add-to-cart-button" data-theme="none" data-product="${payhipId}" ` +
    `style="flex:1 1 auto;display:flex;align-items:center;justify-content:center;padding:0 var(--pb-pad-x, 24px);color:inherit;text-decoration:none;text-align:center">${text}</a>`;
  // React 19 rewrites innerHTML whenever the dangerouslySetInnerHTML OBJECT is new, even if the
  // string is identical (react-dom 19.2.4 updateProperties compares props with !==). A fresh
  // { __html } on every render meant any re-render (this button's own hover, the cover hover, a
  // phone rotating past 768px) replaced the <a> Payhip had bound, so the click went to payhip.com
  // instead of opening the on-page cart. Memoizing keeps the object, so React leaves the <a> alone.
  // Found and verified in the browser 2026-12-07.
  const innerHtml = useMemo(() => ({ __html: html }), [html]);
  const primary = variant === "primary";
  const fill = primary ? (hovered ? "#0E45B5" : "#1254D9") : (hovered ? "#1254D9" : "transparent");
  return (
    <div
      data-pb-short={isMobile && mobileLabel ? "true" : undefined}
      onMouseEnter={isMobile ? undefined : () => setHovered(true)}
      onMouseLeave={isMobile ? undefined : () => setHovered(false)}
      style={{
        ...buttonText,
        // 52px tall like the Home buttons (on the 4px grid; it was 51: 15px padding + 18px text + 3px
        // border). minHeight, not height, so a label that ever wraps grows the button instead of clipping.
        display: "flex", minHeight: 52, boxSizing: "border-box",
        fontSize: 18, // desktop raised from 16 at Cooper's request; mobile buttons are always 18 (VISUAL_STANDARDS §1)
        // Mobile: no letter-spacing and 12px side padding (with the <a> above) so "PURCHASE SCORE & PARTS - $30"
        // (294px of text) stays on one line down to a 375px-wide phone instead of dropping "$30" (2026-12-07).
        ...(isMobile && { letterSpacing: 0 }),
        ["--pb-pad-x" as string]: isMobile ? "12px" : "24px",
        // Width comes from the wrapper in WorkDetail (fit to the longest label on desktop), so a
        // second button stretches to match the first.
        color: primary || hovered ? "#FFFFFF" : "#1254D9",
        background: fill,
        border: `1.5px solid ${primary ? fill : "#1254D9"}`,
        transition: "background-color .2s ease, border-color .2s ease, color .2s ease",
      }}
      dangerouslySetInnerHTML={innerHtml}
    />
  );
}

// Licensed arrangements: a plain link to the ArrangeMe listing, styled like the primary PurchaseButton.
// Opens in a new tab so the recording and score stay open here.
function ArrangeMeButton({ url, includesParts, isMobile }: { url: string; includesParts: boolean; isMobile: boolean }) {
  const [hovered, setHovered] = useState(false);
  const fill = hovered ? "#0E45B5" : "#1254D9";
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      onMouseEnter={isMobile ? undefined : () => setHovered(true)}
      onMouseLeave={isMobile ? undefined : () => setHovered(false)}
      style={{
        ...buttonText,
        fontSize: 18, // matches PurchaseButton
        ...(isMobile && { letterSpacing: 0 }),
        width: "100%", display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center",
        minHeight: 52, boxSizing: "border-box", padding: isMobile ? "0 12px" : "0 24px",
        color: "#FFFFFF", background: fill, border: `1.5px solid ${fill}`, textDecoration: "none",
        transition: "background-color .2s ease, border-color .2s ease",
      }}
    >
      Purchase {includesParts ? "Score & Parts" : "Score"}
    </a>
  );
}

function InquireButton({ w, isMobile }: { w: ScoreWork; isMobile: boolean }) {
  const [hovered, setHovered] = useState(false);
  return (
    <Link
      href={`/contact?topic=score&work=${encodeURIComponent(w.title)}`}
      onMouseEnter={isMobile ? undefined : () => setHovered(true)}
      onMouseLeave={isMobile ? undefined : () => setHovered(false)}
      style={{
        ...buttonText,
        fontSize: 18, // matches PurchaseButton
        ...(isMobile && { letterSpacing: 0 }), // matches PurchaseButton on mobile
        width: "100%", // fills the 420px column like the Purchase buttons
        display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
        minHeight: 52, boxSizing: "border-box", // same height as PurchaseButton
        padding: isMobile ? "0 12px" : "0 24px",
        color: hovered ? "#FFFFFF" : "#1254D9",
        background: hovered ? "#1254D9" : "transparent",
        border: "1.5px solid #1254D9",
        textDecoration: "none",
        transition: "background-color .2s ease, color .2s ease",
      }}
    >
      Inquire About This Work <ArrowRight size={18} />
    </Link>
  );
}

// ── Perusal viewer ────────────────────────────────────────────────────────────
// Full-screen, one watermarked page at a time. Arrow keys / buttons flip, Esc closes.
function PerusalViewer({ w, start, onClose, isMobile }: { w: ScoreWork; start: number; onClose: () => void; isMobile: boolean }) {
  const pages = w.perusal ?? [];
  const [i, setI] = useState(start);
  const prev = useCallback(() => setI((n) => Math.max(0, n - 1)), []);
  const next = useCallback(() => setI((n) => Math.min(pages.length - 1, n + 1)), [pages.length]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowLeft") prev();
      else if (e.key === "ArrowRight") next();
    };
    window.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = overflow; };
  }, [onClose, prev, next]);

  const page = pages[i];
  const navBtn = (disabled: boolean): React.CSSProperties => ({
    display: "grid", placeItems: "center", width: 48, height: 48,
    background: "transparent", border: "1px solid #2E2E2E", color: "#FFFFFF",
    cursor: disabled ? "default" : "pointer", opacity: disabled ? 0.3 : 1,
  });

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${w.title} perusal score`}
      onClick={onClose}
      style={{ position: "fixed", inset: 0, zIndex: 100, background: "rgba(2, 2, 2,0.94)", display: "flex", flexDirection: "column" }}
    >
      <div onClick={(e) => e.stopPropagation()} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: isMobile ? "12px 16px" : "16px 24px", color: "#FFFFFF", fontFamily: "var(--font-body)", fontSize: 16, fontWeight: 500 }}>
        {/* The page count only shows for multi-page perusals, like the arrows; "1/1" says nothing (Cooper, 2026-12-07). */}
        <span>{w.title} <span style={{ color: "#9A9A9A", margin: "0 8px" }}>|</span> Perusal score{pages.length > 1 && <>{" "}<span style={{ color: "#9A9A9A", margin: "0 8px" }}>|</span> {i + 1}/{pages.length}</>}</span>
        <button type="button" onClick={onClose} aria-label="Close perusal score" style={{ ...navBtn(false), border: "none" }}>
          <X size={24} />
        </button>
      </div>
      <div style={{ flex: 1, minHeight: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: isMobile ? 0 : 24, padding: isMobile ? "0 8px" : "0 24px 24px" }}>
        {!isMobile && pages.length > 1 && (
          <button type="button" aria-label="Previous page" disabled={i === 0} onClick={(e) => { e.stopPropagation(); prev(); }} style={navBtn(i === 0)}><CaretLeft size={22} /></button>
        )}
        <div onClick={(e) => e.stopPropagation()} style={{ position: "relative", height: "100%", aspectRatio: `${page.width} / ${page.height}`, maxWidth: "100%" }}>
          <Image
            key={page.src}
            src={page.src}
            alt={`${w.title} perusal score, page ${i + 1}`}
            fill
            sizes={isMobile ? "100vw" : "70vw"}
            style={{ objectFit: "contain", background: "#FFFFFF" }}
            onContextMenu={(e) => e.preventDefault()}
            draggable={false}
          />
        </div>
        {!isMobile && pages.length > 1 && (
          <button type="button" aria-label="Next page" disabled={i === pages.length - 1} onClick={(e) => { e.stopPropagation(); next(); }} style={navBtn(i === pages.length - 1)}><CaretRight size={22} /></button>
        )}
      </div>
      {isMobile && pages.length > 1 && (
        <div onClick={(e) => e.stopPropagation()} style={{ display: "flex", justifyContent: "center", gap: 16, padding: "12px 0 20px" }}>
          <button type="button" aria-label="Previous page" disabled={i === 0} onClick={prev} style={navBtn(i === 0)}><CaretLeft size={22} /></button>
          <button type="button" aria-label="Next page" disabled={i === pages.length - 1} onClick={next} style={navBtn(i === pages.length - 1)}><CaretRight size={22} /></button>
        </div>
      )}
    </div>
  );
}

// Open/close row for details a buyer checks before purchasing (first use: Instrumentation,
// Cooper 2026-12-07, so directors can see whether their band can play the piece). Same look as the
// "More about this work" toggle on /portfolio: hairlines above and below, small uppercase label,
// a + that turns into an x, and the panel sliding open (grid rows 0fr -> 1fr). Starts closed.
function Dropdown({ id, label, children }: { id: string; label: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ borderTop: "1px solid #DBDBDB", borderBottom: "1px solid #DBDBDB" }}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls={id}
        style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, background: "transparent", border: "none", padding: "16px 0", cursor: "pointer", fontFamily: "var(--font-body)", fontSize: 16, fontWeight: 600, letterSpacing: "0.05em", textTransform: "uppercase", color: "#111111", textAlign: "left" }}
      >
        {label}
        <Plus size={16} weight="bold" aria-hidden style={{ flexShrink: 0, transition: "transform .35s ease", transform: open ? "rotate(45deg)" : "rotate(0deg)" }} />
      </button>
      <div id={id} role="region" aria-label={label} aria-hidden={!open} style={{ display: "grid", gridTemplateRows: open ? "1fr" : "0fr", transition: "grid-template-rows .35s ease" }}>
        <div style={{ overflow: "hidden", minHeight: 0 }}>{children}</div>
      </div>
    </div>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────
function Meta({ w }: { w: ScoreWork }) {
  return (
    <>
      {[w.duration, w.grade, w.year].map((part, i) => (
        <span key={i}>
          {i > 0 && <span style={{ color: "#B5B5B5", margin: "0 8px" }}>|</span>}
          {part}
        </span>
      ))}
    </>
  );
}

// Title size: the normal clamp, but for works with `titleFitEm`, never wider than the column.
// The column is a size container, so 100cqi = its width; dividing by the widest line's width
// in em gives the largest font size at which that line still fits. (Improvisation needed it:
// "FOR SOLO PIANO:" is 9.68em, and even "IMPROVISATION" alone, 9.37em = 562px at 60px,
// overflowed the 539px column at 1440px.) A future title with a word wider than ~9em
// at 60px should get a titleFitEm too.
function titleFontSize(w: ScoreWork, isMobile: boolean) {
  const base = isMobile ? "clamp(32px,9vw,44px)" : "clamp(40px,4.4vw,60px)";
  return w.titleFitEm ? `min(${base}, calc(100cqi / ${w.titleFitEm}))` : base;
}

const sectionHeading: React.CSSProperties = {
  fontFamily: "var(--font-body)", fontSize: 16, fontWeight: 500, letterSpacing: "0.05em",
  textTransform: "uppercase", color: "#111111", margin: "0 0 12px", // black like the Home roles line (2026-12-19)
};

export default function WorkDetail({ slug }: { slug: string }) {
  const w = getScoreWork(slug)!;
  const isMobile = useIsMobile();
  const [viewerOpen, setViewerOpen] = useState(false);
  const closeViewer = () => setViewerOpen(false);
  const [imgHover, setImgHover] = useState(false);
  const hasPerusal = !!w.perusal?.length;
  const isArrangement = w.category === "arrangement";
  // Phones center the title and details lines, like the Marching Band row on /portfolio
  // (Cooper, 2026-12-07). Controls keep their own layout: the audio player, the Instrumentation row
  // and its list, the full-width buttons, and the fine print under them (left-aligned by Cooper's
  // choice). The back link stays left. Desktop stays left-aligned.
  const mobileAlign = isMobile ? ("center" as const) : undefined;
  const onSale = isOnSale(w);
  const scoreOnlyOnSale = isScoreOnlyOnSale(w);
  usePayhip(onSale);
  const hasDetails = !!(w.programNote?.length || w.premiere); // instrumentation lives in its dropdown
  const lifted = !isMobile && hasPerusal && imgHover;

  return (
    <section style={{ background: "#FFFFFF", minHeight: "calc(100vh - 96px)" }}>
      <div style={{ maxWidth: 1180, margin: "0 auto", padding: isMobile ? `32px ${GUTTER} 64px` : `48px ${GUTTER} 96px` }}>
        <FadeUp delay={150} onMount>
          {/* Back to /portfolio with this work's row (Arrangements or Ensemble/Chamber/Solo) already open. */}
          <Link href={`/portfolio?open=${w.category === "arrangement" ? "arrangements" : "ensemble"}`} style={{ display: "inline-flex", alignItems: "center", gap: 8, fontFamily: "var(--font-body)", fontSize: 18, fontWeight: 500, color: "#5A5A5A", textDecoration: "none" }}>
            <ArrowLeft size={18} /> Selected Works
          </Link>
        </FadeUp>

        <div style={{ display: "flex", flexDirection: isMobile ? "column" : "row", gap: isMobile ? 32 : "clamp(40px,5vw,72px)", marginTop: isMobile ? 24 : 40, alignItems: isMobile ? "stretch" : "flex-start" }}>
          {/* Title page. Opens the perusal viewer when one exists. */}
          <FadeUp delay={250} onMount style={{ flex: isMobile ? undefined : "0 0 42%" }}>
            <button
              type="button"
              disabled={!hasPerusal}
              onClick={() => setViewerOpen(true)}
              onMouseEnter={isMobile ? undefined : () => setImgHover(true)}
              onMouseLeave={isMobile ? undefined : () => setImgHover(false)}
              aria-label={hasPerusal ? `Preview the ${w.title} score` : undefined}
              style={{
                // Mobile: 64% wide and centered, so the title, audio and buttons start ~160px sooner on
                // a phone (full width it was 443px tall and pushed the title below the fold; 2026-12-07).
                display: "flex", alignItems: "center", justifyContent: "center", width: isMobile ? "64%" : "100%", margin: isMobile ? "0 auto" : undefined,
                // The frame takes the cover's own shape (landscape covers too). It was fixed at Joy's portrait
                // 1200/1553, which would have put a landscape cover between empty bands (2026-12-19).
                aspectRatio: `${w.width} / ${w.height}`, padding: 0, background: "#FFFFFF",
                border: `1px solid ${lifted ? "#BCBCBC" : "#DBDBDB"}`, cursor: hasPerusal ? "pointer" : "default",
                transition: "transform .2s ease, box-shadow .2s ease, border-color .2s ease",
                transform: lifted ? "translateY(-4px)" : "none",
                boxShadow: lifted ? "0 10px 24px rgba(0,0,0,0.10)" : "0 0 0 rgba(0,0,0,0)",
              }}
            >
              <Image src={w.image} alt={`${w.title} title page`} width={w.width} height={w.height} priority sizes="(max-width: 768px) 64vw, 480px" style={{ display: "block", width: "100%", height: "auto" }} />
            </button>
            {hasPerusal && (
              <p style={{ fontFamily: "var(--font-body)", fontSize: 16, fontWeight: 500, color: "#5A5A5A", textAlign: "center", margin: "12px 0 0" }}>
                <button type="button" onClick={() => setViewerOpen(true)} style={{ background: "none", border: "none", padding: 0, font: "inherit", color: "inherit", textDecoration: "underline", textUnderlineOffset: 4, cursor: "pointer" }}>
                  Preview the score
                </button>
              </p>
            )}
          </FadeUp>

          {/* Essentials + purchase */}
          <FadeUp delay={350} onMount style={{ flex: 1, minWidth: 0, containerType: "inline-size" }}>
            <h1 style={{ fontFamily: "var(--font-display)", fontWeight: 400, fontSize: titleFontSize(w, isMobile), lineHeight: 1.02, letterSpacing: "0", textTransform: "uppercase", color: "#111111", margin: 0, textAlign: mobileAlign }}>
              {w.titleLines ? w.titleLines.map((line, i) => <span key={i}>{i > 0 && <br />}{line}</span>) : w.title}
            </h1>
            <div style={{ fontFamily: "var(--font-body)", fontSize: 20, fontWeight: 600, color: "#111111", marginTop: 16, textAlign: mobileAlign }}>{w.ensemble}</div>
            {/* Arrangements credit the arranger, matching the title page ("arr. COOPER MAPES"), so the piece
                doesn't read as an original composition. */}
            {w.original && <div style={{ fontFamily: "var(--font-body)", fontSize: 18, fontWeight: 500, color: "#5A5A5A", marginTop: 4, textAlign: mobileAlign }}>{w.original}</div>}
            {isArrangement && <div style={{ fontFamily: "var(--font-body)", fontSize: 18, fontWeight: 500, color: "#5A5A5A", marginTop: 4 /* same as the details line below: one group, one gap; supporting grey */, textAlign: mobileAlign }}>arr. Cooper Mapes</div>}
            <div style={{ fontFamily: "var(--font-body)", fontSize: 18, color: "#5A5A5A", marginTop: 4, textAlign: mobileAlign }}><Meta w={w} /></div>
            {w.commission && <div style={{ fontFamily: "var(--font-body)", fontSize: 18, lineHeight: 1.5, color: "#5A5A5A", marginTop: 16, maxWidth: isMobile ? undefined : 420, textAlign: mobileAlign, textWrap: "balance" }}>{w.commission}</div>}

            {/* Listen before buying: title, details, recording, then the purchase buttons. Same player
                as the Marching Band row on /portfolio; side padding 0 so it lines up with the text. Its top line
                says "Audio preview" rather than repeating the title printed just above, with no name line on
                arrangements (both Cooper, 2026-12-07). */}
            {w.audio && (
              <div style={{ marginTop: 32 }}>
                <AudioPlayer track={{ src: w.audio.src, title: "Audio preview", credit: isArrangement ? null : undefined, ariaName: w.title, length: w.audio.length }} padding="0" />
              </div>
            )}

            {/* Reading order for a director (Cooper, 2026-12-07): what it is -> how it sounds -> can my
                band play it (this) -> buy -> delivery and payment fine print. */}
            {w.instrumentation?.length ? (
              <div style={{ marginTop: w.audio ? 32 : 40, maxWidth: isMobile ? undefined : 420 }}>
                <Dropdown id="work-instrumentation" label="Instrumentation">
                  {/* Bulleted, one row per instrument family (Cooper, 2026-12-07). The 22px left padding gives the
                      browser's bullet room so the text, not the bullet, lines up 22px in from the hairline. */}
                  <ul style={{ listStyle: "disc", margin: 0, padding: "0 0 16px 22px", fontFamily: "var(--font-body)", fontSize: 18, lineHeight: 1.7, color: "#3A3A3A" }}>
                    {w.instrumentation.map((x) => <li key={x}>{x}</li>)}
                  </ul>
                </Dropdown>
              </div>
            ) : null}

            <div style={{ marginTop: w.audio || w.instrumentation?.length ? 32 : 40, maxWidth: isMobile ? undefined : 420 }}>
              {onSale ? (
                // Both buttons fill the 420px column, so they share one right edge with the player and
                // the text below (Cooper, 2026-12-07; they used to shrink to the longest label, ~360px).
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  <PurchaseButton
                    payhipId={w.payhipId!}
                    label={`Purchase ${w.includesParts ? "Score &amp; Parts" : "Score"} - $${w.price}`}
                    // Phones drop "Purchase" from the long label so it stays on one line on 360px screens and
                    // pairs with "Score Only - $5" below (Cooper, 2026-12-07). "Purchase Score - $10" already fits.
                    mobileLabel={w.includesParts ? `Score &amp; Parts - $${w.price}` : undefined}
                    isMobile={isMobile}
                  />
                  {scoreOnlyOnSale && (
                    <PurchaseButton payhipId={w.scoreOnly!.payhipId!} label={`Score Only - $${w.scoreOnly!.price}`} variant="secondary" isMobile={isMobile} />
                  )}
                </div>
              ) : w.arrangeMe?.url ? (
                <ArrangeMeButton url={w.arrangeMe.url} includesParts={w.includesParts} isMobile={isMobile} />
              ) : (
                <InquireButton w={w} isMobile={isMobile} />
              )}
              <p style={{ fontFamily: "var(--font-body)", fontSize: 16, lineHeight: 1.7, color: "#5A5A5A", margin: "16px 0 0" /* left-aligned on phones too (Cooper, 2026-12-07) */ }}>
                {onSale ? (
                  <>
                    {/* Replaced the "This product includes the ..." edition text (Cooper, 2026-12-07); the
                        button labels already say which edition is which. */}
                    Instant PDF download upon purchase.
                    {/* Tells buyers the buttons hand off to Payhip (Cooper, 2026-12-07). Worded to stay true
                        whether payhip.js opens its checkout as an overlay (desktop) or a new page. */}
                    <span style={{ display: "block", marginTop: 12 }}>
                      Payments are processed by Payhip.
                    </span>
                    {/* Own block with a 12px gap so the PO line reads separately from the edition text. */}
                    <span style={{ display: "block", marginTop: 12 }}>
                      Paying with a school purchase order? <span style={{ whiteSpace: isMobile ? "nowrap" : undefined }}><InlineLink href={`/contact?topic=po&work=${encodeURIComponent(w.title)}`}>Request an invoice</InlineLink>.</span>
                    </span>
                  </>
                ) : w.arrangeMe ? (
                  // No invoice line: ArrangeMe's license doesn't let Cooper sell these directly.
                  <>{w.arrangeMe.url ? "Licensed through ArrangeMe, sold on Sheet Music Plus." : "The sheet music is licensed through ArrangeMe."}</>
                ) : (
                  <>Ask about the score and parts, a perusal copy, or performance plans.</>
                )}
              </p>
              {/* Mailing list, last in the column: visitors who don't buy tonight can still hear about the next piece. */}
              <SignupForm isMobile={isMobile} />
            </div>
          </FadeUp>
        </div>

        {hasDetails && (
          <FadeUp delay={450}>
            <div style={{ marginTop: isMobile ? 48 : 72, paddingTop: isMobile ? 32 : 48, borderTop: "1px solid #DBDBDB", display: "grid", gridTemplateColumns: isMobile ? "1fr" : "minmax(0,3fr) minmax(0,2fr)", gap: isMobile ? 32 : "clamp(40px,5vw,72px)" }}>
              {w.programNote?.length ? (
                <div>
                  <h2 style={sectionHeading}>Program Note</h2>
                  {w.programNote.map((p, i) => (
                    <p key={i} style={{ fontFamily: "var(--font-body)", fontSize: isMobile ? 18 : 20, lineHeight: 1.8, color: "#3A3A3A", margin: i ? "16px 0 0" : 0 }}>{p}</p>
                  ))}
                </div>
              ) : <div />}
              {/* Instrumentation moved up into the dropdown beside the purchase buttons (2026-12-07). */}
              <div style={{ display: "flex", flexDirection: "column", gap: 32 }}>
                {w.premiere && (
                  <div>
                    <h2 style={sectionHeading}>Premiere</h2>
                    <p style={{ fontFamily: "var(--font-body)", fontSize: 18, lineHeight: 1.7, color: "#3A3A3A", margin: 0 }}>{w.premiere}</p>
                  </div>
                )}
              </div>
            </div>
          </FadeUp>
        )}
      </div>

      {viewerOpen && hasPerusal && <PerusalViewer w={w} start={0} onClose={closeViewer} isMobile={isMobile} />}
    </section>
  );
}
