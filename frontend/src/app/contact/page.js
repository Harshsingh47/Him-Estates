import { MapPin, Phone, Mail, MessageCircle, Clock, Navigation } from "lucide-react";
import Breadcrumbs from "@/components/layout/Breadcrumbs";
import ContactForm from "@/components/forms/ContactForm";
import { buildGeneralWhatsAppUrl } from "@/lib/whatsapp";
import { fetchWebsiteSettings } from "@/lib/api";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Contact Us",
  description:
    "Connect with the HimEstates advisory desk via WhatsApp, email, phone, or visit our Solan, Himachal Pradesh office.",
};

export default async function ContactPage() {
  const settings = await fetchWebsiteSettings();
  const whatsappUrl = buildGeneralWhatsAppUrl(undefined, settings.whatsappNumber);

  return (
    <section className="py-4 py-md-5 him-section-offwhite">
      <div className="container">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Contact Us" },
          ]}
        />

        <div className="mb-4 mb-md-5">
          <div className="him-eyebrow mb-2">Get in Touch</div>
          <h1 className="him-font-display fw-bold mb-2" style={{ fontSize: "clamp(1.9rem, 3vw, 2.75rem)" }}>
            Contact HimEstates Advisory
          </h1>
          <p className="mb-0" style={{ color: "var(--him-text-muted)", maxWidth: "660px" }}>
            Connect directly with our official business desk for property shortlisting, site visits,
            and seller onboarding across Himachal Pradesh.
          </p>
        </div>

        <div className="row g-4">
          <div className="col-lg-5">
            <div className="p-4 rounded-3 border bg-white h-100 d-flex flex-column justify-content-between" style={{ borderColor: "var(--him-border)" }}>
              <div>
                <h2 className="h4 him-font-display fw-semibold mb-4">Official Business Channels</h2>

                <div className="d-flex flex-column gap-4 mb-4">
                  <div className="d-flex align-items-start gap-3">
                    <div className="him-icon-box">
                      <MessageCircle size={20} />
                    </div>
                    <div>
                      <div className="fw-semibold small">Business WhatsApp</div>
                      <div className="small mb-2" style={{ color: "var(--him-text-muted)" }}>
                        {settings.whatsappDisplay}
                      </div>
                      <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="him-btn-primary"
                        style={{ padding: "0.45rem 0.95rem", fontSize: "0.84rem" }}
                      >
                        <MessageCircle size={15} />
                        <span>Chat on WhatsApp</span>
                      </a>
                    </div>
                  </div>

                  <div className="d-flex align-items-start gap-3">
                    <div className="him-icon-box">
                      <Mail size={20} />
                    </div>
                    <div>
                      <div className="fw-semibold small">Email</div>
                      <a
                        href={`mailto:${settings.supportEmail}`}
                        className="small text-decoration-none"
                        style={{ color: "var(--him-green-700)" }}
                      >
                        {settings.supportEmail}
                      </a>
                    </div>
                  </div>

                  <div className="d-flex align-items-start gap-3">
                    <div className="him-icon-box">
                      <Phone size={20} />
                    </div>
                    <div>
                      <div className="fw-semibold small">Phone</div>
                      <a
                        href={`tel:${settings.supportPhone.replace(/\s+/g, "")}`}
                        className="small text-decoration-none"
                        style={{ color: "var(--him-text-primary)" }}
                      >
                        {settings.supportPhone}
                      </a>
                    </div>
                  </div>

                  <div className="d-flex align-items-start gap-3">
                    <div className="him-icon-box">
                      <MapPin size={20} />
                    </div>
                    <div>
                      <div className="fw-semibold small">Office Address</div>
                      <div className="small" style={{ color: "var(--him-text-muted)" }}>
                        {settings.officeAddress}
                      </div>
                    </div>
                  </div>

                  <div className="d-flex align-items-start gap-3">
                    <div className="him-icon-box">
                      <Clock size={20} />
                    </div>
                    <div>
                      <div className="fw-semibold small">Advisory Hours</div>
                      <div className="small" style={{ color: "var(--him-text-muted)" }}>
                        {settings.officeHours}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Office Map Preview */}
              <div
                className="p-3 rounded-3 border text-center"
                style={{
                  backgroundColor: "var(--him-offwhite)",
                  borderColor: "var(--him-border)",
                }}
              >
                <div className="small fw-semibold mb-1">Solan, Himachal Pradesh (30.9084° N, 77.0999° E)</div>
                <a
                  href="https://www.google.com/maps/search/?api=1&query=30.9084,77.0999"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="small text-decoration-none d-inline-flex align-items-center gap-1 fw-medium"
                  style={{ color: "var(--him-green-700)" }}
                >
                  <Navigation size={14} />
                  <span>Open Office Location in Maps</span>
                </a>
              </div>
            </div>
          </div>

          <div className="col-lg-7">
            <ContactForm />
          </div>
        </div>
      </div>
    </section>
  );
}
