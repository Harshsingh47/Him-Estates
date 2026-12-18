import Link from "next/link";
import Breadcrumbs from "@/components/layout/Breadcrumbs";
import FaqAccordion from "@/components/forms/FaqAccordion";
import { FAQ_ITEMS } from "@/lib/sample-data";

export const metadata = {
  title: "Frequently Asked Questions",
  description:
    "Answers to common questions about buying and listing sale-only properties on HimEstates across Himachal Pradesh.",
};

export default function FaqPage() {
  return (
    <section className="py-4 py-md-5 him-section-offwhite">
      <div className="container" style={{ maxWidth: "900px" }}>
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Frequently Asked Questions" },
          ]}
        />

        <div className="mb-4">
          <div className="him-eyebrow mb-2">Help & Guidance</div>
          <h1 className="him-font-display fw-bold mb-2" style={{ fontSize: "clamp(1.85rem, 2.8vw, 2.5rem)" }}>
            Frequently Asked Questions
          </h1>
          <p className="mb-0" style={{ color: "var(--him-text-muted)" }}>
            Everything you need to know about property discovery, WhatsApp enquiries, local area
            measurements, and listing with HimEstates.
          </p>
        </div>

        <FaqAccordion items={FAQ_ITEMS} />

        <div
          className="mt-5 p-4 rounded-3 border bg-white d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3"
          style={{ borderColor: "var(--him-border)" }}
        >
          <div>
            <h2 className="h6 fw-semibold mb-1">Still have a question?</h2>
            <p className="small mb-0" style={{ color: "var(--him-text-muted)" }}>
              Reach our advisory desk directly for personalized property assistance.
            </p>
          </div>
          <Link href="/contact" className="him-btn-primary flex-shrink-0">
            Contact Us
          </Link>
        </div>
      </div>
    </section>
  );
}
