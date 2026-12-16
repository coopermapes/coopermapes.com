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
  // No top padding here: ContactSection pads itself, so its background grid starts at the top of
  // the window like every other page's.
  return (
    // The plain form is the static HTML; the query-string version takes over on load.
    <Suspense fallback={<ContactSection />}>
      <ContactFromLink />
    </Suspense>
  );
}
