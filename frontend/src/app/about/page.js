import Image from "next/image";
import Link from "next/link";
import { Compass, Target, Award, ShieldCheck, ArrowRight } from "lucide-react";
import Breadcrumbs from "@/components/layout/Breadcrumbs";
import { BRAND, OFFICIAL_SETTINGS } from "@/lib/constants";

export const metadata = {
  title: "About Us",
  description:
    "Learn about HimEstates — our vision, mission, curated property discovery approach, and real estate advisory across Himachal Pradesh.",
};

const SERVICES = [
  {
    title: "Curated Residential & Villa Acquisitions",
    description:
      "Handpicked mountain cottages, luxury villas, and independent residences in Kasauli, Shimla, Mashobra, Dharamshala, and Palampur.",
    icon: Award,
  },
  {
    title: "Land, Plots & Orchard Advisory",
    description:
      "Structured representation of agricultural, orchard, residential, and investment parcels recorded faithfully in local Himachal units.",
    icon: Compass,
  },
  {
    title: "Hospitality & Commercial Assets",
    description:
      "Discrete representation for operational boutique hotels, resorts, guesthouses, and high-street commercial properties.",
    icon: Target,
  },
  {
    title: "Centralized Enquiry Coordination",
    description:
      "One official advisory desk handling buyer WhatsApp enquiries, protecting owner privacy and streamlining inspection scheduling.",
    icon: ShieldCheck,
  },
];

export default function AboutPage() {
  return (
    <>
      <section className="py-4 py-md-5 him-section-offwhite">
        <div className="container">
          <Breadcrumbs
            items={[
              { label: "Home", href: "/" },
              { label: "About Us" },
            ]}
          />

          <div className="row align-items-center g-4 g-lg-5">
            <div className="col-lg-6">
              <div className="him-eyebrow mb-2">About {BRAND.name}</div>
              <h1 className="him-font-display fw-bold mb-3" style={{ fontSize: "clamp(1.9rem, 3vw, 2.75rem)" }}>
                Elevated Real Estate Discovery in the Himalayas
              </h1>
              <div className="him-divider-gold mb-3" />
              <p style={{ color: "var(--him-text-muted)", lineHeight: 1.75 }}>
                {BRAND.name} ({BRAND.tagline}) is a dedicated, sale-only real estate marketplace
                headquartered in Himachal Pradesh. We serve property owners, builders, brokers,
                and serious buyers seeking land parcels, mountain homes, luxury cottages,
                commercial buildings, and hospitality investments.
              </p>
              <p className="mb-4" style={{ color: "var(--him-text-muted)", lineHeight: 1.75 }}>
                Unlike crowded classifieds filled with unverified rentals and duplicate listings,
                HimEstates curates every submission through administrative review and routes all
                buyer communication exclusively through our central advisory team.
              </p>
              <div className="d-flex flex-wrap gap-3">
                <Link href="/properties" className="him-btn-primary">
                  <span>Browse Properties</span>
                  <ArrowRight size={16} />
                </Link>
                <Link href="/list-property" className="him-btn-outline">
                  <span>List Your Property</span>
                </Link>
              </div>
            </div>

            <div className="col-lg-6">
              <div
                className="position-relative rounded-3 overflow-hidden border shadow-sm"
                style={{ aspectRatio: "4 / 3", borderColor: "var(--him-border)" }}
              >
                <Image
                  src="/images/properties/kasauli-villa.jpg"
                  alt="Luxury mountain villa in Kasauli curated by HimEstates"
                  fill
                  sizes="(max-width: 992px) 100vw, 50vw"
                  style={{ objectFit: "cover" }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Vision & Mission */}
      <section className="him-section">
        <div className="container">
          <div className="row g-4 mb-5">
            <div className="col-md-6">
              <div className="p-4 p-md-5 rounded-3 border h-100" style={{ borderColor: "var(--him-border)" }}>
                <div className="him-eyebrow mb-2">Our Vision</div>
                <h2 className="h3 him-font-display fw-semibold mb-3">
                  The Most Trusted Property Marketplace in the Himalayas & Beyond
                </h2>
                <p className="mb-0" style={{ color: "var(--him-text-muted)", lineHeight: 1.7 }}>
                  To set the benchmark for transparency, discretion, and architectural curation in
                  destination real estate—starting across Himachal Pradesh and expanding thoughtfully
                  across India.
                </p>
              </div>
            </div>

            <div className="col-md-6">
              <div className="p-4 p-md-5 rounded-3 border h-100" style={{ borderColor: "var(--him-border)" }}>
                <div className="him-eyebrow mb-2">Our Mission</div>
                <h2 className="h3 him-font-display fw-semibold mb-3">
                  Structured Discovery & High-Trust Representation
                </h2>
                <p className="mb-0" style={{ color: "var(--him-text-muted)", lineHeight: 1.7 }}>
                  To empower property owners, agents, and developers with dignified presentation
                  while guiding buyers from initial discovery to informed site visits through one
                  accountable advisory channel.
                </p>
              </div>
            </div>
          </div>

          {/* Services & Discovery Approach */}
          <div className="mb-4">
            <div className="him-eyebrow mb-2">Services & Discovery Approach</div>
            <h2 className="h3 him-font-display fw-semibold">How HimEstates Works for You</h2>
          </div>

          <div className="row g-4">
            {SERVICES.map((srv) => {
              const Icon = srv.icon;
              return (
                <div key={srv.title} className="col-md-6">
                  <div className="p-4 rounded-3 border h-100 bg-white" style={{ borderColor: "var(--him-border)" }}>
                    <div className="d-flex align-items-start gap-3">
                      <div className="him-icon-box">
                        <Icon size={20} />
                      </div>
                      <div>
                        <h3 className="h5 him-font-display fw-semibold mb-2">{srv.title}</h3>
                        <p className="small mb-0" style={{ color: "var(--him-text-muted)", lineHeight: 1.65 }}>
                          {srv.description}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Contact Summary Strip */}
          <div
            className="mt-5 p-4 rounded-3 border d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3"
            style={{ backgroundColor: "var(--him-offwhite)", borderColor: "var(--him-border)" }}
          >
            <div>
              <h3 className="h5 him-font-display fw-semibold mb-1">HimEstates Advisory Office</h3>
              <p className="small mb-0" style={{ color: "var(--him-text-muted)" }}>
                {OFFICIAL_SETTINGS.officeAddress} · {OFFICIAL_SETTINGS.supportEmail} · {OFFICIAL_SETTINGS.supportPhone}
              </p>
            </div>
            <Link href="/contact" className="him-btn-primary flex-shrink-0">
              <span>Contact Our Team</span>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
