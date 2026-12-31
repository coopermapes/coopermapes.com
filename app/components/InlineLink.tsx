"use client";

import { useState } from "react";
import Link from "next/link";

// Link inside body text. Always underlined (touch screens have no hover, so color alone can't
// signal a link); turns accent blue on hover/focus per VISUAL_STANDARDS.md ("links on hover").
// Hover is React state to match the site's inline-style approach (a Tailwind arbitrary hover
// class did not compile in dev). Used on About and the work pages.
export function InlineLink({ href, children }: { href: string; children: React.ReactNode }) {
  const [hovered, setHovered] = useState(false);
  return (
    <Link
      href={href}
      {...(href.startsWith("http") && { target: "_blank", rel: "noopener noreferrer" })} // other sites open in a new tab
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
