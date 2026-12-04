import { Suspense } from "react";
import ContactSection from "../components/ContactSection";
import ContactFromLink from "../components/ContactFromLink";

export const metadata = {
  title: "Contact: Get in Touch",
  description:
    "Get in touch with Cooper Mapes about arranging, part editing, or any other project inquiry.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <div style={{ paddingTop: 98 }}>
      {/* The plain form is the static HTML; the query-string version takes over on load. */}
      <Suspense fallback={<ContactSection />}>
        <ContactFromLink />
      </Suspense>
    </div>
  );
}
