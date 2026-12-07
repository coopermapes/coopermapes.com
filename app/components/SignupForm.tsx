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

type Status = "idle" | "sending" | "done" | "error";

export function SignupForm({ isMobile, id = "signup" }: { isMobile: boolean; id?: string }) {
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
      setStatus(res.ok && data?.success === true ? "done" : "error");
    } catch {
      setStatus("error");
    }
  }

  const text: React.CSSProperties = { fontFamily: "var(--font-body)", fontSize: 16, lineHeight: 1.7, color: "#5A5A5A", margin: 0 };

  return (
    <div style={{ marginTop: 32, paddingTop: 24, borderTop: "1px solid #E2E1DC" }}>
      <label htmlFor={`${id}-email`} style={{ display: "block", fontFamily: "var(--font-body)", fontSize: 18, fontWeight: 600, color: "#111111" }}>
        Be the first to hear my new works
      </label>
      <p style={{ ...text, marginTop: 4 }}>Sign up for my email list to be notified about my latest releases.</p>

      {status === "done" ? (
        <p role="status" style={{ ...text, marginTop: 12, color: "#111111" /* regular weight: two-three lines of bold read heavy (Cooper, 2026-12-07) */ }}>You&rsquo;ve been added to my new works email list.<span style={{ display: "block" }}>Thank you for supporting my content!</span></p>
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
            style={{ flex: 1, minWidth: 0, fontFamily: "var(--font-body)", fontSize: 18, color: "#111111", background: "#FFFFFF", border: "1px solid #DCDBD7", borderRight: "none", padding: "12px 14px" }}
          />
          <button
            type="submit"
            disabled={status === "sending"}
            onMouseEnter={isMobile ? undefined : () => setHovered(true)}
            onMouseLeave={isMobile ? undefined : () => setHovered(false)}
            style={{
              fontFamily: "var(--font-body)", fontSize: 18, fontWeight: 600, letterSpacing: isMobile ? 0 : ".6px",
              textTransform: "uppercase", whiteSpace: "nowrap", // uppercase like the Purchase buttons
              padding: isMobile ? "12px 16px" : "12px 20px", cursor: status === "sending" ? "default" : "pointer",
              color: hovered ? "#FFFFFF" : "#1254D9", background: hovered ? "#1254D9" : "transparent",
              border: "1.5px solid #1254D9", transition: "background-color .2s ease, color .2s ease",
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
