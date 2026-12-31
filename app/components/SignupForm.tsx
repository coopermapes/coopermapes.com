"use client";

import { useState } from "react";

// Mailing list signup (Cooper, 2026-12-07). Posts straight to a MailerLite embedded form, the same
// way the contact form posts to Formspree: no backend, no API key in the browser. The address is the
// `action` of the form's "Embed form -> HTML code" in MailerLite (Forms -> Embedded forms -> Website),
// which adds the person to the "New releases" group. Buyers reach the same group through Payhip's
// MailerLite integration (Payhip -> Marketing -> Mailing Lists).
// Empty = the live site renders nothing (dev still shows it), so this is safe to ship before the account exists.
// Verified 2026-12-07: answers any origin (access-control-allow-origin: *) with JSON; a bad or missing
// email comes back as HTTP 200 + {"success":false,...}, so the check below reads `success`, not just res.ok.
// The form's "I'm not a robot" block was removed in MailerLite: with it on, this request would be rejected.
export const MAILERLITE_FORM_ACTION = "https://assets.mailerlite.com/jsonp/2854033/forms/206231851205920142/subscribe";

// Remembered in this browser so the download pop-up (DownloadSignup.tsx) stops asking people already on the
// list. Storage can be blocked (private browsing); then the pop-up simply asks again.
const SIGNED_UP_KEY = "cm-signed-up";
export function hasSignedUp() {
  try { return localStorage.getItem(SIGNED_UP_KEY) === "1"; } catch { return false; }
}
function rememberSignup() {
  try { localStorage.setItem(SIGNED_UP_KEY, "1"); } catch {}
}

type Status = "idle" | "sending" | "done" | "error";

// `bare` drops the top line and spacing, for use inside the pop-up.
export function SignupForm({ isMobile, id = "signup", bare = false }: { isMobile: boolean; id?: string; bare?: boolean }) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [hovered, setHovered] = useState(false);

  // Without an address: hidden on the live site, shown in `npm run dev` so it can be previewed.
  if (!MAILERLITE_FORM_ACTION && process.env.NODE_ENV === "production") return null;

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!MAILERLITE_FORM_ACTION) { setStatus("error"); return; } // dev preview: nowhere to send yet
    setStatus("sending");
    const body = new FormData();
    // Field names MailerLite's own embed sends.
    body.append("fields[email]", email);
    body.append("ml-submit", "1");
    body.append("anticsrf", "true");
    try {
      const res = await fetch(MAILERLITE_FORM_ACTION, { method: "POST", body });
      const data = await res.json().catch(() => null);
      const ok = res.ok && data?.success === true;
      if (ok) rememberSignup();
      setStatus(ok ? "done" : "error");
    } catch {
      setStatus("error");
    }
  }

  const text: React.CSSProperties = { fontFamily: "var(--font-body)", fontSize: 16, lineHeight: 1.7, color: "#5A5A5A", margin: 0 };

  return (
    <div style={bare ? undefined : { marginTop: 32, paddingTop: 24, borderTop: "1px solid #DBDBDB" }}>
      <label htmlFor={`${id}-email`} style={{ display: "block", fontFamily: "var(--font-body)", fontSize: 18, fontWeight: 600, color: "#111111" }}>
        Be the first to hear my new works
      </label>
      {status === "done" ? (
        <p role="status" style={{ ...text, marginTop: 12, color: "#111111" /* regular weight: two-three lines of bold read heavy (Cooper, 2026-12-07) */ }}>You&rsquo;re on the list. I&rsquo;ll email you when a new piece is out.</p>
      ) : (
        <form
          onSubmit={submit}
          // One row on phones too (Cooper, 2026-12-07): stacked, a full-width outline button right under the
          // Purchase buttons read as a third purchase option.
          style={{ display: "flex", marginTop: 12 }}
        >
          <input
            id={`${id}-email`}
            type="email"
            required
            autoComplete="email"
            placeholder="Email address"
            value={email}
            onChange={(e) => { setEmail(e.target.value); if (status === "error") setStatus("idle"); }}
            style={{ flex: 1, minWidth: 0, fontFamily: "var(--font-body)", fontSize: 18, color: "#111111", background: "#FFFFFF", border: "1px solid #DBDBDB", borderRight: "none", height: 48, boxSizing: "border-box", padding: "0 16px" }}
          />
          <button
            type="submit"
            disabled={status === "sending"}
            onMouseEnter={isMobile ? undefined : () => setHovered(true)}
            onMouseLeave={isMobile ? undefined : () => setHovered(false)}
            style={{
              fontFamily: "var(--font-body)", fontSize: 18, fontWeight: 600, letterSpacing: "0.05em",
              textTransform: "uppercase", whiteSpace: "nowrap", // uppercase like the Purchase buttons
              height: 48, boxSizing: "border-box", // same 48px as the email box, on the 4px grid
              padding: isMobile ? "0 16px" : "0 20px", cursor: status === "sending" ? "default" : "pointer",
              // Black outline, fills black on hover (Cooper, 2026-12-19): blue on the work page means
              // "buy", and a blue Sign Up read as a third purchase option under the two Purchase buttons.
              color: hovered ? "#FFFFFF" : "#111111", background: hovered ? "#111111" : "transparent",
              border: "1.5px solid #111111", transition: "background-color .2s ease, color .2s ease",
            }}
          >
            {status === "sending" ? "Signing up…" : "Sign up"}
          </button>
        </form>
      )}
      {status === "error" && (
        <p role="alert" style={{ ...text, marginTop: 8, color: "#B3261E" }}>That didn&rsquo;t go through. Please try again.</p>
      )}
    </div>
  );
}
