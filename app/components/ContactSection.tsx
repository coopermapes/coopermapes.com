"use client";

import { useState } from "react";
import Image from "next/image";
import { Envelope, ArrowRight } from "@phosphor-icons/react";
import GridPattern from "./GridPattern";
import { useIsMobile, useIsTablet } from "../hooks/useIsMobile";
import { FadeUp } from "./FadeUp";

const FORMSPREE_ENDPOINT = "https://formspree.io/f/xaeoqdzn";

const inputStyle: React.CSSProperties = {
  fontFamily: "var(--font-body)",
  fontSize: 18,
  color: "#111111",
  background: "#FFFFFF",
  border: "1px solid #DBDBDB",
  padding: "12px 14px",
  width: "100%",
};

function FieldLabel({ htmlFor, children }: { htmlFor: string; children: React.ReactNode }) {
  return (
    <label htmlFor={htmlFor} style={{ fontFamily: "var(--font-body)", fontSize: 18, fontWeight: 600, color: "#111111" }}>
      {children}{" "}
      <span style={{ fontWeight: 400, color: "#5A5A5A", fontSize: 16 }}>(required)</span>
    </label>
  );
}

function Field({
  label, id, type = "text", value, onChange,
}: {
  label: string; id: string; type?: string;
  value: string; onChange: (v: string) => void;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <input
        id={id}
        name={id}
        type={type}
        required
        value={value}
        onChange={(e) => onChange(e.target.value)}
        style={inputStyle}
      />
    </div>
  );
}

// Topic dropdown. Work pages link here with ?topic=score|po&work=<title> to preselect a
// topic and start the message (store decisions, status.md 2026-11-29). The home hero's
// Get In Touch button links with ?topic=arranging (2026-12-15).
const TOPICS = [
  { id: "general", label: "General inquiry" },
  { id: "arranging", label: "Arranging or commission" },
  { id: "score", label: "Score inquiry" },
  { id: "po", label: "Purchase order/invoice" },
] as const;

function starterMessage(topic: string | undefined, work: string | undefined) {
  if (!work) return "";
  if (topic === "po") return `Invoice request for ${work}.
School/organization: 
Purchase order number (if any): 
`;
  if (topic === "score") return `I'm interested in ${work}. `;
  return "";
}

export default function ContactSection({ initialTopic, initialWork }: { initialTopic?: string; initialWork?: string } = {}) {
  const isMobile = useIsMobile();
  const isTablet = useIsTablet();
  const [topic, setTopic] = useState<string>(TOPICS.some((t) => t.id === initialTopic) ? initialTopic! : "general");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState(() => starterMessage(initialTopic, initialWork));
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState(false);
  const [btnHover, setBtnHover] = useState(false);

  const isValid = firstName.trim() !== "" && lastName.trim() !== "" && email.trim() !== "" && message.trim() !== "";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!isValid || submitting) return;
    setSubmitting(true);
    setError(false);
    try {
      const res = await fetch(FORMSPREE_ENDPOINT, {
        method: "POST",
        headers: { Accept: "application/json", "Content-Type": "application/json" },
        body: JSON.stringify({ "First Name": firstName, "Last Name": lastName, Email: email, Topic: TOPICS.find((t) => t.id === topic)?.label, Message: message }),
      });
      if (!res.ok) throw new Error("Submission failed");
      setSubmitted(true);
    } catch {
      setError(true);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    // Starts at the top of the window, behind the nav, with the nav's 96px as top padding (same as
    // Home and Portfolio), so the background grid lines up with every other page.
    // Tablet: page + footer fill one screen together, and the tighter padding below lets the form fit a 13in iPad
    // held upright without scrolling. 100vh left ~270px empty under the form there.
    <section style={{ position: "relative", overflow: "hidden", background: "#FFFFFF", paddingTop: 96, boxSizing: "border-box", minHeight: isTablet ? "calc(100svh - var(--footer-h, 0px) + 2px)" : "100vh" }}>
      {!isMobile && <GridPattern interactive={false} />}

      <div style={{
        position: "relative",
        zIndex: 1,
        maxWidth: 560,
        margin: "0 auto",
        padding: isMobile
          ? "clamp(48px,12vw,64px) clamp(20px,5vw,40px)"
          : isTablet
          ? "56px clamp(24px,5vw,64px) 48px"
          : "clamp(72px,9vw,112px) clamp(24px,5vw,64px)",
      }}>
        <FadeUp delay={150}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", gap: 12 }}>
          <h1 style={{ fontFamily: "var(--font-display)", fontWeight: 400, fontSize: isMobile ? "min(clamp(40px,10vw,60px), calc((100vw - 2 * clamp(20px,5vw,40px)) / 8.129))" : "min(clamp(44px,6.5vw,80px), calc((100vw - 2 * clamp(24px,5vw,64px)) / 8.129))", lineHeight: ".92", letterSpacing: "0", textTransform: "uppercase", color: "#111111", margin: 0, width: "max-content" }}>
            {/* Wordmark image sized in em off the h1's font-size (same method as the other
                page-title logos): caps are 607/632 of the image height → 0.81em tall, and
                the 0.0143em top / 0.0957em bottom margins match the text heading's 0.92
                line box. At 8.129em wide it is wider than the 432px form column, so it is
                allowed to overflow it symmetrically (max-width none, h1 width max-content);
                the font-size above is capped so it still fits the viewport on small phones. */}
            <Image
              src="/contact-logo.png"
              alt="Get In Touch"
              width={6342}
              height={632}
              priority
              sizes="(max-width: 768px) 100vw, 660px"
              style={{ display: "block", height: "0.81em", width: "auto", maxWidth: "none", margin: "0.0143em 0 0.0957em" }}
            />
          </h1>
          <p style={{ fontFamily: "var(--font-body)", fontSize: isMobile ? 20 : 22, color: "#5A5A5A", maxWidth: 520, lineHeight: 1.8, margin: 0 }}>
            For any questions, inquiries, or music services, get in direct contact with me by filling out the form below.
          </p>
        </div>
        </FadeUp>

        <FadeUp delay={350}>
        {submitted ? (
          <div style={{ marginTop: 40, border: "1px solid #DBDBDB", background: "#FFFFFF", padding: "40px 32px", textAlign: "center" }}>
            <div style={{ width: 48, height: 48, margin: "0 auto 16px", display: "grid", placeItems: "center", background: "#1254D9", color: "#FFFFFF" }}>
              <Envelope size={22} weight="regular" />
            </div>
            <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 400, fontSize: isMobile ? "clamp(26px,7vw,40px)" : "clamp(30px,3.6vw,46px)", lineHeight: 1.02, textTransform: "uppercase", letterSpacing: "0", color: "#111111", margin: 0 }}>
              Sent!
            </h2>
            <p style={{ fontFamily: "var(--font-body)", fontSize: 20, lineHeight: 1.8, color: "#5A5A5A", marginTop: 12 }}>
              Expect to hear back from me soon.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} style={{ marginTop: 40, display: "flex", flexDirection: "column", gap: 20, border: "1px solid #DBDBDB", background: "#FFFFFF", padding: isMobile ? 24 : 32 }}>
            <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr", gap: 20 }}>
              <Field label="First Name" id="contact-first-name" value={firstName} onChange={setFirstName} />
              <Field label="Last Name" id="contact-last-name" value={lastName} onChange={setLastName} />
            </div>

            <Field label="Email" id="contact-email" type="email" value={email} onChange={setEmail} />

            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <label htmlFor="contact-topic" style={{ fontFamily: "var(--font-body)", fontSize: 18, fontWeight: 600, color: "#111111" }}>Topic</label>
              <select
                id="contact-topic"
                name="topic"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                style={{ ...inputStyle, borderRadius: 0, cursor: "pointer" }}
              >
                {TOPICS.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
              </select>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <FieldLabel htmlFor="contact-message">How can I help?</FieldLabel>
              <textarea
                id="contact-message"
                name="message"
                required
                rows={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                style={{ ...inputStyle, resize: "vertical", fontFamily: "var(--font-body)" }}
              />
            </div>

            <button
              type="submit"
              disabled={!isValid || submitting}
              onMouseEnter={isMobile ? undefined : () => setBtnHover(true)}
              onMouseLeave={isMobile ? undefined : () => setBtnHover(false)}
              style={{
                display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                fontFamily: "var(--font-body)", fontSize: isMobile ? 18 : 16, fontWeight: 600, letterSpacing: "0.05em", textTransform: "uppercase",
                color: "#FFFFFF",
                background: !isValid || submitting ? "#1254D9" : btnHover ? "#0E45B5" : "#1254D9",
                border: "1.5px solid #1254D9",
                padding: "15px 24px",
                cursor: !isValid || submitting ? "default" : "pointer",
                opacity: !isValid || submitting ? 0.55 : 1,
                transition: "background-color .2s ease, opacity .2s ease",
              }}
            >
              {submitting ? "Sending…" : "Send Message"}
              {!submitting && <ArrowRight size={16} />}
            </button>

            {error && (
              <p style={{ fontFamily: "var(--font-body)", fontSize: 16, color: "#CC3333", margin: 0 }}>
                Something went wrong sending your message. Please try again or email directly.
              </p>
            )}
          </form>
        )}
        </FadeUp>
      </div>
    </section>
  );
}
