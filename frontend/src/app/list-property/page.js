import { ShieldCheck, FileCheck2, MessageSquareLock, Sparkles } from "lucide-react";
import Breadcrumbs from "@/components/layout/Breadcrumbs";
import MultiStepListingForm from "@/components/forms/MultiStepListingForm";

export const metadata = {
  title: "List Your Property for Sale",
  description:
    "Submit your land, villa, cottage, residential home, hotel, resort, or commercial property for sale on HimEstates.",
};

const BENEFITS = [
  {
    title: "Seller Privacy Protected",
    text: "Your phone number and email are never published publicly or sold to third-party telemarketers.",
    icon: MessageSquareLock,
  },
  {
    title: "Curated Editorial Presentation",
    text: "Every approved listing is presented in a refined architectural layout tailored for high-intent buyers.",
    icon: Sparkles,
  },
  {
    title: "Centralized Qualified Leads",
    text: "Our advisory desk screens buyer enquiries on WhatsApp before coordinating private viewings.",
    icon: ShieldCheck,
  },
  {
    title: "Local HP Units Supported",
    text: "List land accurately in Bigha, Biswa, Marla, Kanal, Acre, or Sq. Ft. with zero forced distortions.",
    icon: FileCheck2,
  },
];

export default function ListPropertyPage() {
  return (
    <section className="py-4 py-md-5 him-section-offwhite">
      <div className="container">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "List Your Property" },
          ]}
        />

        {/* Intro Banner */}
        <div className="row g-4 align-items-center mb-5">
          <div className="col-lg-7">
            <div className="him-eyebrow mb-2">Seller & Developer Portal</div>
            <h1 className="him-font-display fw-bold mb-3" style={{ fontSize: "clamp(1.9rem, 3vw, 2.75rem)" }}>
              List Your Property on HimEstates
            </h1>
            <p className="mb-0" style={{ color: "var(--him-text-muted)", fontSize: "1.05rem", lineHeight: 1.7 }}>
              Partner with Himachal Pradesh’s curated sale-only real estate platform. Whether you
              are a property owner, licensed broker, or hospitality developer, submit your asset
              below for admin review and qualified buyer outreach.
            </p>
          </div>

          <div className="col-lg-5">
            <div className="p-4 rounded-3 border bg-white" style={{ borderColor: "var(--him-border)" }}>
              <h2 className="h6 fw-semibold mb-3" style={{ color: "var(--him-green-700)" }}>
                3-Step Listing Process
              </h2>
              <ol className="small mb-0 ps-3 d-flex flex-column gap-2" style={{ color: "var(--him-text-muted)" }}>
                <li><strong className="text-dark">Submit Details:</strong> Complete the 6-step form with accurate pricing, area unit, and photos.</li>
                <li><strong className="text-dark">Editorial Review:</strong> Listings start in <em>PENDING</em> status while our team verifies details.</li>
                <li><strong className="text-dark">Go Live & Connect:</strong> Approved listings receive curated exposure with enquiries managed via HimEstates.</li>
              </ol>
            </div>
          </div>
        </div>

        {/* Benefits Grid */}
        <div className="row g-3 mb-5">
          {BENEFITS.map((b) => {
            const Icon = b.icon;
            return (
              <div key={b.title} className="col-sm-6 col-lg-3">
                <div className="p-3 rounded-3 border bg-white h-100" style={{ borderColor: "var(--him-border)" }}>
                  <div className="him-icon-box mb-2" style={{ width: "38px", height: "38px" }}>
                    <Icon size={18} />
                  </div>
                  <h3 className="h6 fw-semibold mb-1">{b.title}</h3>
                  <p className="small mb-0" style={{ color: "var(--him-text-muted)", lineHeight: 1.55 }}>
                    {b.text}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Multi-Step Form */}
        <MultiStepListingForm />
      </div>
    </section>
  );
}
