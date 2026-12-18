import Breadcrumbs from "@/components/layout/Breadcrumbs";
import { BRAND } from "@/lib/constants";

export const metadata = {
  title: "Disclaimer",
  description: "Important real estate, legal, and measurement unit disclaimers for HimEstates.",
};

export default function DisclaimerPage() {
  return (
    <section className="py-4 py-md-5 him-section-offwhite">
      <div className="container" style={{ maxWidth: "900px" }}>
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Disclaimer" },
          ]}
        />

        <div className="p-4 p-md-5 rounded-3 border bg-white" style={{ borderColor: "var(--him-border)" }}>
          <div className="him-eyebrow mb-2">Notice</div>
          <h1 className="him-font-display fw-bold mb-3">Platform Disclaimer</h1>
          <p className="small mb-4" style={{ color: "var(--him-text-muted)" }}>
            Important guidance for buyers, sellers, and investors
          </p>

          <div className="d-flex flex-column gap-4" style={{ lineHeight: 1.75 }}>
            <div>
              <h2 className="h5 him-font-display fw-semibold">1. Independent Due Diligence</h2>
              <p className="small mb-0" style={{ color: "var(--him-text-muted)" }}>
                While {BRAND.name} reviews property submissions before publication, buyers are
                advised to conduct independent legal title verification, revenue record (Jamabandi /
                Tatima) inspection, and regulatory checks (including Section 118 Himachal Pradesh
                Tenancy and Land Reforms Act applicability where relevant) prior to completing any
                transaction.
              </p>
            </div>

            <div>
              <h2 className="h5 him-font-display fw-semibold">2. Local Measurement Units</h2>
              <p className="small mb-0" style={{ color: "var(--him-text-muted)" }}>
                Land measurements such as Bigha, Biswa, Marla, and Kanal vary across tehsils and
                districts in Himachal Pradesh. {BRAND.name} displays measurements in the unit
                submitted by the seller without assuming a single statewide conversion factor.
              </p>
            </div>

            <div>
              <h2 className="h5 him-font-display fw-semibold">3. Listing Verification &amp; Availability</h2>
              <p className="small mb-0" style={{ color: "var(--him-text-muted)" }}>
                Any property marked as a Demo Listing is published for demonstration purposes only,
                and live property details remain subject to seller verification and title review
                prior to formal agreement of sale.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
