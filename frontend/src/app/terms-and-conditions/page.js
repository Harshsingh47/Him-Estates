import Breadcrumbs from "@/components/layout/Breadcrumbs";
import { BRAND } from "@/lib/constants";

export const metadata = {
  title: "Terms and Conditions",
  description: "Terms and conditions governing use of the HimEstates sale-only property marketplace.",
};

export default function TermsPage() {
  return (
    <section className="py-4 py-md-5 him-section-offwhite">
      <div className="container" style={{ maxWidth: "900px" }}>
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Terms & Conditions" },
          ]}
        />

        <div className="p-4 p-md-5 rounded-3 border bg-white" style={{ borderColor: "var(--him-border)" }}>
          <div className="him-eyebrow mb-2">Legal</div>
          <h1 className="him-font-display fw-bold mb-3">Terms and Conditions</h1>
          <p className="small mb-4" style={{ color: "var(--him-text-muted)" }}>
            Last updated: December 2026
          </p>

          <div className="d-flex flex-column gap-4" style={{ lineHeight: 1.75 }}>
            <div>
              <h2 className="h5 him-font-display fw-semibold">1. Sale-Only Marketplace Scope</h2>
              <p className="small mb-0" style={{ color: "var(--him-text-muted)" }}>
                {BRAND.name} operates strictly as a real estate marketplace for properties offered
                for outright sale. Rental listings, PG accommodations, room rentals, and lease
                management are not permitted on this platform.
              </p>
            </div>

            <div>
              <h2 className="h5 him-font-display fw-semibold">2. Listing Submission & Moderation</h2>
              <p className="small mb-0" style={{ color: "var(--him-text-muted)" }}>
                Owners, agents, brokers, and builders warrant that all submitted property details,
                pricing, measurements, and media are accurate and authorized for sale. All listings
                initially enter with PENDING status and are published only upon administrative
                approval.
              </p>
            </div>

            <div>
              <h2 className="h5 him-font-display fw-semibold">3. Centralized Enquiries</h2>
              <p className="small mb-0" style={{ color: "var(--him-text-muted)" }}>
                All buyer enquiries initiated through the website are handled centrally via the
                official {BRAND.name} business WhatsApp and advisory channels.
              </p>
            </div>

            <div>
              <h2 className="h5 him-font-display fw-semibold">4. Governing Law</h2>
              <p className="small mb-0" style={{ color: "var(--him-text-muted)" }}>
                These terms are governed by the laws of India, with jurisdiction in Himachal Pradesh.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
