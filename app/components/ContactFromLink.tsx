"use client";

import { useSearchParams } from "next/navigation";
import ContactSection from "./ContactSection";

// Reads ?topic=&work= (sent by the /works pages) and hands them to the form.
// useSearchParams needs a <Suspense> boundary on a statically built page; see app/contact/page.tsx.
export default function ContactFromLink() {
  const params = useSearchParams();
  return <ContactSection initialTopic={params.get("topic") ?? undefined} initialWork={params.get("work") ?? undefined} />;
}
