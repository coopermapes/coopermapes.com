"use client";

import { useState, useRef, useEffect, useLayoutEffect } from "react";
import { useIsMobileReady, useIsTablet } from "../hooks/useIsMobile";
import Image from "next/image";
import EmailLink from "./EmailLink";
import { CONTACT_EMAIL } from "../lib/contact";

const SOCIAL = [
  {
    key: "instagram",
    label: "Instagram",
    href: "https://www.instagram.com/coopermapesmusic/",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <rect x="2" y="2" width="20" height="20" rx="5" ry="5" fill="none" stroke="currentColor" strokeWidth="2"/>
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" fill="none" stroke="currentColor" strokeWidth="2"/>
        <circle cx="17.5" cy="6.5" r="1.5"/>
      </svg>
    ),
  },
  {
    key: "facebook",
    label: "Facebook",
    href: "https://www.facebook.com/ctmapes/",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>
      </svg>
    ),
  },
  {
    key: "linkedin",
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/coopermapes/",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/>
        <rect x="2" y="9" width="4" height="12"/>
        <circle cx="4" cy="4" r="2"/>
      </svg>
    ),
  },
  {
    key: "youtube",
    label: "YouTube",
    href: "https://youtube.com/@coopermapes/videos?sub_confirmation=1",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M22.54 6.42a2.78 2.78 0 0 0-1.95-1.96C18.88 4 12 4 12 4s-6.88 0-8.59.46A2.78 2.78 0 0 0 1.46 6.42 29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58 2.78 2.78 0 0 0 1.95 1.96C5.12 20 12 20 12 20s6.88 0 8.59-.46a2.78 2.78 0 0 0 1.96-1.96A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58z"/>
        <polygon points="9.75 15.02 15.5 12 9.75 8.98 9.75 15.02" fill="#FFFFFF"/>
      </svg>
    ),
  },
];

// Footer links share one rest color (the footer text grey) and one hover color (accent blue,
// the site-wide link hover), so the icons and the email behave the same way.
const LINK_COLOR = "#5A5A5A";
const LINK_HOVER = "#1254D9";

function SocialLink({ href, label, icon, tapPadding = 0 }: { href: string; label: string; icon: React.ReactNode; tapPadding?: number }) {
  const [hov, setHov] = useState(false);
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{ color: hov ? LINK_HOVER : LINK_COLOR, transition: "color .2s ease", display: "flex", alignItems: "center", padding: tapPadding }}
    >
      {icon}
    </a>
  );
}

export default function Footer() {
  const { isMobile, ready } = useIsMobileReady();
  const bottomRowRef = useRef<HTMLDivElement>(null);
  // Desktop only: true when the row is wide enough to seat the logo between the
  // copyright text (left) and social/email (right) without crowding them.
  const [wide, setWide] = useState(false);

  useEffect(() => {
    if (isMobile) return;
    const row = bottomRowRef.current;
    if (!row) return;
    const measure = () => setWide(row.offsetWidth >= 1100);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(row);
    return () => ro.disconnect();
  }, [isMobile]);
  // Publishes the footer's height as --footer-h on <html>, for pages that fill exactly one screen
  // with the footer (Home, Portfolio: `calc(100svh - var(--footer-h) + 2px)`). The footer stays
  // mounted across page switches, so the value is already right when the next page renders.
  // Each page used to measure the footer itself after mounting, starting from 0: on every switch
  // the footer painted a screen lower, then jumped up its own height (the stutter, 2026-12-14).
  // useLayoutEffect sets it before the first paint, so first loads never show a wrong height.
  const footerRef = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const footer = footerRef.current;
    if (!footer) return;
    const root = document.documentElement;
    const publish = () => root.style.setProperty("--footer-h", `${footer.getBoundingClientRect().height}px`);
    publish();
    const ro = new ResizeObserver(publish);
    ro.observe(footer);
    return () => { ro.disconnect(); root.style.removeProperty("--footer-h"); };
  }, []);
  // Tablet: everything centered in one stack, upright and sideways. Upright, the two groups (949px)
  // don't fit side by side and wrapped to the left under a centered logo. Sideways, the inline row
  // needs about 1344px to keep the copyright on one line and the biggest iPad has about 1250px.
  const stacked = useIsTablet();
  const inline = !isMobile && !stacked && wide;
  const logo = (
    <Image
      src="/keynote-publishing-v2.png"
      alt="Keynote Music Publishing"
      width={3862}
      height={918}
      sizes={stacked ? "280px" : "234px"}
      style={{ width: isMobile ? 180 : stacked ? 280 : 234, height: "auto", display: "block" }}
    />
  );

  return (
    <footer ref={footerRef} style={{
      backgroundColor: "#EAEAEA",
      color: "#111111",
      padding: isMobile
        ? "16px clamp(20px,5vw,40px) 16px"
        : "clamp(40px,5vw,64px) clamp(24px,5vw,64px) 32px",
      marginTop: -2,
      // Hidden until the viewport is measured so phones never paint the desktop layout first.
      visibility: ready ? "visible" : "hidden",
    }}>
      {/* Keynote Music Publishing logo — stacked above the row unless it fits inline */}
      {!inline && (
        // Mobile: the artwork's ink is top-heavy (KEYNOTE is bolder than "Music Publishing", so its
        // visual centroid sits ~39% down, not 50%). Shift it down 3px for optical centering; the
        // padding/margin pair keeps the footer's total height unchanged.
        <div style={{ display: "flex", justifyContent: "center", paddingTop: isMobile ? 3 : 0, marginBottom: isMobile ? 12 : 40 }}>
          {logo}
        </div>
      )}

      {/* Bottom row */}
      <div ref={bottomRowRef} style={inline ? {
        display: "grid",
        gridTemplateColumns: "1fr auto 1fr",
        alignItems: "center",
        gap: 16,
        borderTop: "1px solid #DBDBDB",
        paddingTop: 24,
      } : stacked ? {
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 4,
        borderTop: "1px solid #DBDBDB",
        paddingTop: 24,
      } : {
        display: "flex",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: "space-between",
        gap: isMobile ? 8 : 16,
        borderTop: "1px solid #DBDBDB",
        paddingTop: isMobile ? 10 : 24,
      }}>
        <div style={{ display: "flex", flexDirection: isMobile ? "column" : "row", alignItems: "center", width: isMobile ? "100%" : undefined }}>
          <span style={{
            fontFamily: "var(--font-body)",
            fontSize: isMobile ? 14 : 16,
            fontWeight: 500,
            letterSpacing: "0.05em", lineHeight: isMobile ? 1.4 : 1.5,
            textTransform: "uppercase",
            color: "#5A5A5A",
            width: isMobile ? "100%" : undefined,
            textAlign: isMobile ? "center" : undefined,
          }}>
            {isMobile ? (
              // Mobile: centered, no divider, tagline on its own line.
              <>© Cooper Mapes 2026<br />Arranger · Composer · Educator</>
            ) : (
              <>
                © Cooper Mapes 2026{" "}
                <span style={{ color: "#B5B5B5" }}>|</span>
                {" "}Arranger · Composer · Educator
              </>
            )}
          </span>
        </div>

        {inline && logo}

        {/* Stacked tablet: icons get 12px of padding (44px tap areas). The negative margins cancel the
            outer padding so the visible row is truly centered and the footer isn't taller below it. */}
        <div style={{ display: "flex", gap: isMobile || stacked ? 0 : 16, margin: stacked ? "0 0 -12px -12px" : undefined, alignItems: "center", width: isMobile ? "100%" : undefined, justifyContent: isMobile ? "space-between" : undefined, justifySelf: inline ? "end" : undefined }}>
          {SOCIAL.map(s => (
            <SocialLink key={s.key} href={s.href} label={s.label} icon={s.icon} tapPadding={stacked ? 12 : 0} />
          ))}
          <span style={{ color: "#B5B5B5", margin: stacked ? "0 16px 0 4px" : undefined }}>|</span>
          <EmailLink
            color={LINK_COLOR}
            hoverColor={LINK_HOVER}
            style={{ fontFamily: "var(--font-body)", fontSize: isMobile ? 14 : 16, fontWeight: 500 }}
          >
            {CONTACT_EMAIL}
          </EmailLink>
        </div>

      </div>
    </footer>
  );
}
