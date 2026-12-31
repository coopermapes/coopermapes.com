"use client";

import { useEffect, useRef, useState } from "react";
import { CaretDown, DownloadSimple, X } from "@phosphor-icons/react";
import { SignupForm, hasSignedUp } from "./SignupForm";
import type { ScoreWork } from "../lib/scoreWorks";

// Free downloads for the As Seen Online pieces (Cooper, 2026-12-30). The PDF downloads right away, no
// email required; the first click on a page also opens the mailing list pop-up. It never opens
// for someone who already signed up in this browser, and a second download on the same page doesn't
// bring it back.
export function DownloadPicker({ w, isMobile }: { w: ScoreWork; isMobile: boolean }) {
  const [popupOpen, setPopupOpen] = useState(false);
  const asked = useRef(false);
  const onDownload = () => {
    if (asked.current || hasSignedUp()) return;
    asked.current = true;
    setPopupOpen(true);
  };
  return (
    <>
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <FileMenu files={w.downloads ?? []} onDownload={onDownload} isMobile={isMobile} />
      </div>
      {popupOpen && <SignupPopup onClose={() => setPopupOpen(false)} isMobile={isMobile} />}
    </>
  );
}

// Visitors pick the full score or their own part, then download just that PDF (Cooper, 2026-12-30). A native <select>, like the
// Contact page's Topic menu, so phones show their own full-size picker. Nothing is preselected: a default would
// have people downloading the wrong PDF by accident. Pressing the button first opens the menu instead.
function FileMenu({ files, onDownload, isMobile }: { files: { name: string; file: string }[]; onDownload: () => void; isMobile: boolean }) {
  const [file, setFile] = useState("");
  const select = useRef<HTMLSelectElement>(null);
  const picked = files.find((p) => p.file === file);
  const openMenu = () => {
    select.current?.focus();
    try { select.current?.showPicker(); } catch {} // older browsers: the menu is focused, just not opened
  };
  return (
    <>
      <label htmlFor="download-picker" style={{ fontFamily: "var(--font-body)", fontSize: 18, fontWeight: 600, color: "#111111", textAlign: "center" }}>Choose the full score or your part</label>
      {/* The browser's own arrow sits right against the edge and can't be moved, so it is hidden and drawn here,
          16px in to match the text on the left. Clicks pass through it to the menu. */}
      <div style={{ position: "relative" }}>
      <select
        id="download-picker"
        ref={select}
        value={file}
        onChange={(e) => setFile(e.target.value)}
        style={{ fontFamily: "var(--font-body)", fontSize: 18, color: file ? "#111111" : "#5A5A5A", background: "#FFFFFF", border: "1px solid #DBDBDB", borderRadius: 0, height: 52, boxSizing: "border-box", padding: "0 48px 0 16px", width: "100%", cursor: "pointer", appearance: "none", WebkitAppearance: "none" }}
      >
        <option value="" disabled>Select one</option>
        {files.map((p) => <option key={p.file} value={p.file} style={{ color: "#111111" }}>{p.name}</option>)}
      </select>
      <CaretDown size={18} weight="bold" color="#111111" aria-hidden style={{ position: "absolute", right: 16, top: "50%", transform: "translateY(-50%)", pointerEvents: "none" }} />
      </div>
      <DownloadButton href={picked?.file} label={picked ? `Download ${picked.name}` : "Download"} onDownload={picked ? onDownload : openMenu} isMobile={isMobile} />
    </>
  );
}

// Same look as the primary PurchaseButton in WorkDetail.tsx. Without `href` it is a plain button.
function DownloadButton({ href, label, onDownload, isMobile }: { href?: string; label: string; onDownload: () => void; isMobile: boolean }) {
  const [hovered, setHovered] = useState(false);
  const fill = hovered ? "#0E45B5" : "#1254D9";
  const shared = {
    onClick: onDownload,
    onMouseEnter: isMobile ? undefined : () => setHovered(true),
    onMouseLeave: isMobile ? undefined : () => setHovered(false),
    style: {
      fontFamily: "var(--font-body)", fontSize: 18, fontWeight: 600, letterSpacing: isMobile ? 0 : "0.05em", textTransform: "uppercase",
      width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
      minHeight: 52, boxSizing: "border-box", padding: isMobile ? "0 12px" : "0 24px",
      color: "#FFFFFF", background: fill, border: `1.5px solid ${fill}`, textDecoration: "none", cursor: "pointer",
      transition: "background-color .2s ease, border-color .2s ease",
    } as React.CSSProperties,
  };
  const content = <>{label} <DownloadSimple size={18} weight="bold" aria-hidden /></>;
  return href ? <a href={href} download {...shared}>{content}</a> : <button type="button" {...shared}>{content}</button>;
}

// A native <dialog>: the browser keeps keyboard focus inside it, closes it on Esc and draws it above
// everything else, so none of that is hand-built. Backdrop and fade: `.signup-popup` in globals.css.
function SignupPopup({ onClose, isMobile }: { onClose: () => void; isMobile: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (!dialog.open) dialog.showModal();
    // Desktop: ready to type. Phones: leave it, or the keyboard covers half the pop-up.
    if (!isMobile) dialog.querySelector("input")?.focus();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = overflow; };
  }, [isMobile]);
  return (
    <dialog
      ref={ref}
      className="signup-popup"
      aria-label="Join the mailing list"
      onClose={onClose}
      onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }} // the dark area around the box
      style={{ margin: "auto", padding: 0, border: "none", background: "#FFFFFF", width: "calc(100vw - 32px)", maxWidth: 480 }}
    >
      <div style={{ position: "relative", padding: isMobile ? "32px 24px" : 40 }}>
        <button type="button" onClick={() => ref.current?.close()} aria-label="Close" style={{ position: "absolute", top: 0, right: 0, width: 48, height: 48, display: "grid", placeItems: "center", background: "transparent", border: "none", color: "#111111", cursor: "pointer", outlineOffset: -4 /* keeps the focus ring inside the box */ }}>
          <X size={20} />
        </button>
        <p style={{ fontFamily: "var(--font-body)", fontSize: 18, lineHeight: 1.7, color: "#5A5A5A", margin: "0 0 4px" }}>Thanks for downloading.</p>
        <SignupForm isMobile={isMobile} id="signup-popup" bare />
      </div>
    </dialog>
  );
}
