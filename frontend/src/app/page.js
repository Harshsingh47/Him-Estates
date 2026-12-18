import Image from "next/image";
import Link from "next/link";
import {
  Mountain,
  Home,
  Trees,
  Building2,
  Briefcase,
  TrendingUp,
  MapPin,
  ShieldCheck,
  Compass,
  MessageSquareCheck,
  ArrowRight,
  PlusCircle,
  Quote,
} from "lucide-react";
import PropertySearchBar from "@/components/property/PropertySearchBar";
import PropertyCard from "@/components/property/PropertyCard";
import SectionHeader from "@/components/common/SectionHeader";
import { FEATURED_LOCATIONS } from "@/lib/constants";
import { SAMPLE_TESTIMONIALS } from "@/lib/sample-data";
import { fetchPublicProperties } from "@/lib/api";

export const dynamic = "force-dynamic";

const HOMEPAGE_CATEGORIES = [
  {
    title: "Land & Plots",
    description: "Freehold residential parcels, orchard lands, and scenic mountain plots.",
    href: "/properties?category=land-plots",
    icon: Mountain,
  },
  {
    title: "Villas",
    description: "Private stone-and-timber ridge villas with panoramic valley decks.",
    href: "/properties?category=villas-cottages&q=villa",
    icon: Trees,
  },
  {
    title: "Cottages",
    description: "Heritage cedar cottages and serene mountain holiday homes.",
    href: "/properties?category=villas-cottages&q=cottage",
    icon: Home,
  },
  {
    title: "Residential",
    description: "Independent family homes, farmhouses, and modern hill apartments.",
    href: "/properties?category=residential",
    icon: Home,
  },
  {
    title: "Hotels & Resorts",
    description: "Turnkey boutique hotels, resorts, and guesthouses across Himachal.",
    href: "/properties?category=hotels-resorts",
    icon: Building2,
  },
  {
    title: "Commercial",
    description: "Highway-facing complexes, high-street shops, and office floors.",
    href: "/properties?category=commercial",
    icon: Briefcase,
  },
];

const WHY_CHOOSE_ITEMS = [
  {
    title: "Curated Property Listings",
    description:
      "Every property submitted to HimEstates is reviewed before publication to maintain clear titles, accurate specifications, and genuine sale-only inventory.",
    icon: ShieldCheck,
  },
  {
    title: "Assisted Property Discovery",
    description:
      "From local Bigha and Biswa measurements to hillside approach checks, our regional team helps buyers evaluate properties with confidence.",
    icon: Compass,
  },
  {
    title: "Dedicated Enquiry Handling",
    description:
      "All WhatsApp enquiries go straight to the official HimEstates advisory desk—protecting buyer privacy and eliminating uncoordinated broker calls.",
    icon: MessageSquareCheck,
  },
  {
    title: "Investment Opportunities",
    description:
      "Access off-market orchards, boutique hospitality assets, and strategic appreciation corridors in Himachal Pradesh and emerging Indian markets.",
    icon: TrendingUp,
  },
];

export default async function HomePage() {
  const featuredProperties = await fetchPublicProperties({
    featured: "true",
    limit: 6,
  });

  return (
    <>
      {/* 1. Hero Section + Prominent Search */}
      <section className="him-hero py-5">
        <Image
          src="/images/hero-himalayas.jpg"
          alt="Luxury Himalayan mountain villa estate surrounded by pines"
          fill
          priority
          sizes="100vw"
          style={{ objectFit: "cover", objectPosition: "center" }}
        />
        <div className="him-hero-overlay" />

        <div className="container him-hero-content py-4 py-md-5">
          <div className="row">
            <div className="col-lg-10 col-xl-9">
              <div
                className="d-inline-flex align-items-center gap-2 px-3 py-1 rounded-pill mb-3 small fw-semibold"
                style={{
                  backgroundColor: "rgba(255, 255, 255, 0.14)",
                  color: "#FFFFFF",
                  border: "1px solid rgba(192, 149, 70, 0.65)",
                  backdropFilter: "blur(4px)",
                }}
              >
                <span>Himachal Pradesh · Sale-Only Real Estate Marketplace</span>
              </div>

              <h1
                className="him-font-display fw-bold text-white mb-3"
                style={{
                  fontSize: "clamp(2.2rem, 4.2vw, 3.55rem)",
                  lineHeight: 1.12,
                  letterSpacing: "-0.02em",
                }}
              >
                Discover Exceptional Properties in the Himalayas
              </h1>

              <p
                className="mb-4 mb-md-5"
                style={{
                  color: "rgba(255, 255, 255, 0.9)",
                  fontSize: "clamp(1rem, 1.3vw, 1.15rem)",
                  maxWidth: "690px",
                  lineHeight: 1.65,
                }}
              >
                HimEstates connects discerning buyers and investors with curated land parcels,
                luxury villas, mountain cottages, residential estates, commercial assets, and
                turnkey hospitality properties available for outright sale.
              </p>
            </div>
          </div>

          <div className="mt-2">
            <PropertySearchBar />
          </div>
        </div>
      </section>

      {/* 2. Featured Properties */}
      <section className="him-section">
        <div className="container">
          <SectionHeader
            eyebrow="Curated Portfolio"
            title="Featured Properties for Sale"
            subtitle="Handpicked villas, cottages, orchard lands, and hospitality investments across Himachal Pradesh."
            actionLabel="Explore All Properties"
            actionHref="/properties"
          />

          <div className="row g-4">
            {featuredProperties.map((property) => (
              <div key={property.id} className="col-md-6 col-lg-4">
                <PropertyCard property={property} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Explore Property Categories */}
      <section className="him-section him-section-offwhite">
        <div className="container">
          <SectionHeader
            eyebrow="Asset Classes"
            title="Explore Property Categories"
            subtitle="Browse verified acquisition opportunities tailored for private ownership, hospitality, and long-term capital growth."
            actionLabel="View Investment Assets"
            actionHref="/properties?category=investment"
          />

          <div className="row g-4">
            {HOMEPAGE_CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              return (
                <div key={cat.title} className="col-sm-6 col-lg-4">
                  <Link href={cat.href} className="him-tile">
                    <div className="d-flex align-items-start gap-3">
                      <div className="him-icon-box">
                        <Icon size={22} strokeWidth={1.65} />
                      </div>
                      <div>
                        <h3 className="h5 him-font-display fw-semibold mb-1">{cat.title}</h3>
                        <p className="small mb-2" style={{ color: "var(--him-text-muted)", lineHeight: 1.55 }}>
                          {cat.description}
                        </p>
                        <span
                          className="small fw-semibold d-inline-flex align-items-center gap-1"
                          style={{ color: "var(--him-green-700)" }}
                        >
                          <span>Browse Listings</span>
                          <ArrowRight size={14} />
                        </span>
                      </div>
                    </div>
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Explore Locations */}
      <section className="him-section">
        <div className="container">
          <SectionHeader
            eyebrow="Prime Himalayan Belts"
            title="Explore Locations"
            subtitle="Focused across Himachal Pradesh’s most sought-after hill destinations, with expanding coverage across India."
            actionLabel="Other Himachal Destinations"
            actionHref="/properties"
          />

          <div className="row g-3 g-md-4">
            {FEATURED_LOCATIONS.map((loc) => (
              <div key={loc.slug} className="col-sm-6 col-lg-4">
                <Link
                  href={`/properties?location=${encodeURIComponent(loc.name)}`}
                  className="him-tile"
                >
                  <div className="d-flex align-items-center justify-content-between mb-2">
                    <div className="d-flex align-items-center gap-2">
                      <MapPin size={18} style={{ color: "var(--him-green-700)" }} />
                      <h3 className="h5 him-font-display fw-semibold mb-0">{loc.name}</h3>
                    </div>
                    <span
                      className="small px-2 py-1 rounded-pill him-tabular"
                      style={{
                        backgroundColor: "var(--him-offwhite)",
                        color: "var(--him-text-muted)",
                        fontSize: "0.75rem",
                      }}
                    >
                      Elev. {loc.elevation}
                    </span>
                  </div>
                  <p className="small mb-2" style={{ color: "var(--him-text-muted)", lineHeight: 1.55 }}>
                    {loc.subtitle}
                  </p>
                  <div className="small fw-semibold" style={{ color: "var(--him-gold-700)" }}>
                    {loc.countLabel}
                  </div>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Why Choose HimEstates */}
      <section className="him-section him-section-offwhite">
        <div className="container">
          <SectionHeader
            eyebrow="The HimEstates Standard"
            title="Why Choose HimEstates"
            subtitle="Designed around high-trust property discovery, transparent guidance, and centralized enquiry management."
            align="center"
          />

          <div className="row g-4">
            {WHY_CHOOSE_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="col-md-6 col-lg-3">
                  <div
                    className="h-100 p-4 rounded-3 border bg-white"
                    style={{ borderColor: "var(--him-border)" }}
                  >
                    <div className="him-icon-box mb-3">
                      <Icon size={22} strokeWidth={1.65} />
                    </div>
                    <h3 className="h6 fw-semibold mb-2" style={{ color: "var(--him-text-primary)" }}>
                      {item.title}
                    </h3>
                    <p className="small mb-0" style={{ color: "var(--him-text-muted)", lineHeight: 1.65 }}>
                      {item.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. List Your Property CTA */}
      <section className="him-section">
        <div className="container">
          <div
            className="rounded-3 p-4 p-md-5 border"
            style={{
              backgroundColor: "var(--him-green-900)",
              borderColor: "var(--him-green-800)",
              color: "var(--him-white)",
            }}
          >
            <div className="row align-items-center g-4">
              <div className="col-lg-8">
                <div className="him-eyebrow mb-2" style={{ color: "var(--him-gold-500)" }}>
                  For Owners, Agents, Brokers & Builders
                </div>
                <h2 className="him-font-display fw-semibold text-white mb-2" style={{ fontSize: "clamp(1.65rem, 2.5vw, 2.2rem)" }}>
                  Have a Premium Mountain Property or Land Parcel to Sell?
                </h2>
                <p className="mb-0" style={{ color: "rgba(255,255,255,0.82)", maxWidth: "660px", lineHeight: 1.65 }}>
                  Submit your property in minutes. Our team reviews every listing for quality,
                  coordinates qualified buyer enquiries privately through HimEstates, and protects
                  your personal contact details from public scraping.
                </p>
              </div>
              <div className="col-lg-4 text-lg-end">
                <Link
                  href="/list-property"
                  className="btn btn-lg fw-semibold d-inline-flex align-items-center gap-2"
                  style={{
                    backgroundColor: "var(--him-gold-500)",
                    color: "var(--him-ink-black)",
                    borderRadius: "var(--him-radius-sm)",
                    padding: "0.85rem 1.6rem",
                  }}
                >
                  <PlusCircle size={18} />
                  <span>List Your Property</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. About HimEstates Section */}
      <section className="him-section him-section-offwhite">
        <div className="container">
          <div className="row align-items-center g-4 g-lg-5">
            <div className="col-lg-6">
              <div
                className="position-relative rounded-3 overflow-hidden border shadow-sm"
                style={{ aspectRatio: "4 / 3", borderColor: "var(--him-border)" }}
              >
                <Image
                  src="/images/properties/interior-living.jpg"
                  alt="Warm luxury Himalayan villa interior curated by HimEstates"
                  fill
                  sizes="(max-width: 992px) 100vw, 50vw"
                  style={{ objectFit: "cover" }}
                />
              </div>
            </div>
            <div className="col-lg-6">
              <div className="him-eyebrow mb-2">About HimEstates</div>
              <h2 className="him-font-display fw-semibold mb-3" style={{ fontSize: "clamp(1.7rem, 2.4vw, 2.25rem)" }}>
                Real Estate · Property · Investments · Interior
              </h2>
              <div className="him-divider-gold mb-3" />
              <p style={{ color: "var(--him-text-muted)", lineHeight: 1.7 }}>
                HimEstates was built to bring institutional clarity and architectural taste to hill
                and destination real estate across Himachal Pradesh. Whether you are acquiring a
                private cedar cottage in Mashobra, an orchard holding near Solan, or a hospitality
                asset in Manali, our platform replaces fragmented listings with structured curation.
              </p>
              <p style={{ color: "var(--him-text-muted)", lineHeight: 1.7 }}>
                Every property enquiry flows exclusively through the HimEstates advisory desk so
                buyers receive attentive guidance while owners and developers enjoy complete
                discretion.
              </p>
              <div className="d-flex flex-wrap gap-3 mt-4">
                <Link href="/about" className="him-btn-primary">
                  <span>Our Vision & Approach</span>
                  <ArrowRight size={16} />
                </Link>
                <Link href="/contact" className="him-btn-outline">
                  <span>Speak With Advisory</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8. Testimonials Section (Clearly Identified Sample Content) */}
      <section className="him-section">
        <div className="container">
          <SectionHeader
            eyebrow="Client Perspectives"
            title="Trusted by Buyers & Property Owners"
            subtitle="Illustrative sample testimonials displayed during platform preview until verified client reviews are published."
            align="center"
          />

          <div className="row g-4">
            {SAMPLE_TESTIMONIALS.map((item) => (
              <div key={item.id} className="col-md-4">
                <div
                  className="h-100 p-4 rounded-3 border bg-white d-flex flex-column justify-content-between"
                  style={{ borderColor: "var(--him-border)" }}
                >
                  <div>
                    <div className="d-flex align-items-center justify-content-between mb-3">
                      <Quote size={24} style={{ color: "var(--him-gold-500)" }} />
                      <span
                        className="badge border fw-medium"
                        style={{
                          backgroundColor: "var(--him-offwhite)",
                          color: "var(--him-text-muted)",
                          borderColor: "var(--him-border)",
                          fontSize: "0.7rem",
                        }}
                      >
                        Sample Content
                      </span>
                    </div>
                    <p className="mb-4" style={{ color: "var(--him-text-primary)", lineHeight: 1.7 }}>
                      “{item.quote}”
                    </p>
                  </div>
                  <div className="pt-3 border-top" style={{ borderColor: "var(--him-border)" }}>
                    <div className="fw-semibold small">{item.name}</div>
                    <div className="small" style={{ color: "var(--him-text-muted)" }}>
                      {item.role}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
