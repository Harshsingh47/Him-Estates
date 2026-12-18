import Breadcrumbs from "@/components/layout/Breadcrumbs";
import { BRAND, OFFICIAL_SETTINGS } from "@/lib/constants";

export const metadata = {
  title: "Privacy Policy",
  description: "HimEstates Privacy Policy governing buyer enquiries, seller submissions, and data protection.",
};

export default function PrivacyPolicyPage() {
  return (
    <section className="py-4 py-md-5 him-section-offwhite">
      <div className="container" style={{ maxWidth: "900px" }}>
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Privacy Policy" },
          ]}
        />

        <div className="p-4 p-md-5 rounded-3 border bg-white" style={{ borderColor: "var(--him-border)" }}>
          <div className="him-eyebrow mb-2">Legal</div>
          <h1 className="him-font-display fw-bold mb-3">Privacy Policy</h1>
          <p className="small mb-4" style={{ color: "var(--him-text-muted)" }}>
            Last updated: December 2026
          </p>

          <div className="d-flex flex-column gap-4" style={{ color: "var(--him-text-primary)", lineHeight: 1.75 }}>
            <div>
              <h2 className="h5 him-font-display fw-semibold">1. Information We Collect</h2>
              <p className="small mb-0" style={{ color: "var(--him-text-muted)" }}>
                {BRAND.name} collects information voluntarily provided when you submit a property
                listing, create an account, send a contact enquiry, or initiate a WhatsApp property
                enquiry through our official business channel.
              </p>
            </div>

            <div>
              <h2 className="h5 him-font-display fw-semibold">2. Seller Contact Protection</h2>
              <p className="small mb-0" style={{ color: "var(--him-text-muted)" }}>
                We never publish seller phone numbers, personal email addresses, or private revenue
                documents on public property pages. All buyer enquiries are routed centrally to the
                official {BRAND.name} advisory desk.
              </p>
            </div>

            <div>
              <h2 className="h5 him-font-display fw-semibold">3. How We Use Your Data</h2>
              <p className="small mb-0" style={{ color: "var(--him-text-muted)" }}>
                Information is used solely to review submitted listings, coordinate verified buyer
                enquiries, prevent spam or fraudulent submissions, and comply with applicable Indian
                real estate and data protection norms.
              </p>
            </div>

            <div>
              <h2 className="h5 him-font-display fw-semibold">4. Contact Regarding Privacy</h2>
              <p className="small mb-0" style={{ color: "var(--him-text-muted)" }}>
                For data access or deletion requests, write to {OFFICIAL_SETTINGS.supportEmail}.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
