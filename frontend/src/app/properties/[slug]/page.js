import { notFound } from "next/navigation";
import Link from "next/link";
import {
  MapPin,
  Maximize2,
  Building,
  BedDouble,
  Bath,
  Car,
  Droplets,
  Zap,
  Route,
  CheckCircle2,
  Shield,
  ArrowLeft,
} from "lucide-react";
import Breadcrumbs from "@/components/layout/Breadcrumbs";
import PropertyGallery from "@/components/property/PropertyGallery";
import WhatsAppEnquiryButton from "@/components/property/WhatsAppEnquiryButton";
import FavouriteButton from "@/components/property/FavouriteButton";
import PropertyCard from "@/components/property/PropertyCard";
import { fetchPublicPropertyBySlug, fetchWebsiteSettings } from "@/lib/api";
import { formatInrPrice, formatArea } from "@/lib/formatters";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const result = await fetchPublicPropertyBySlug(slug);
  if (!result?.property) {
    return { title: "Property Not Found" };
  }
  const { property } = result;
  return {
    title: `${property.title} (${property.propertyId})`,
    description: `${property.categoryName} for sale in ${property.locality}, ${property.city}, ${property.district} — ${formatInrPrice(property.priceInr)}.`,
  };
}

export default async function PropertyDetailPage({ params }) {
  const { slug } = await params;
  const [result, settings] = await Promise.all([
    fetchPublicPropertyBySlug(slug),
    fetchWebsiteSettings(),
  ]);

  if (!result?.property) {
    notFound();
  }

  const { property, similarProperties } = result;

  const specRows = [
    { label: "Property ID", value: property.propertyId },
    { label: "Category", value: `${property.categoryName} · ${property.subcategory}` },
    { label: "Land Area", value: formatArea(property.landAreaValue, property.landAreaUnit) },
    property.builtUpAreaValue && {
      label: "Built-up Area",
      value: formatArea(property.builtUpAreaValue, property.builtUpAreaUnit),
    },
    property.bedrooms && {
      label: property.categorySlug === "hotels-resorts" ? "Rooms / Keys" : "Bedrooms",
      value: String(property.bedrooms),
    },
    property.bathrooms && { label: "Bathrooms", value: String(property.bathrooms) },
    property.floors && { label: "Floors", value: String(property.floors) },
    property.furnishing && { label: "Furnishing", value: property.furnishing },
    property.constructionStatus && { label: "Status", value: property.constructionStatus },
    property.parking && { label: "Parking", value: property.parking },
    property.roadConnectivity && { label: "Road Connectivity", value: property.roadConnectivity },
    property.roadWidth && { label: "Road Width", value: property.roadWidth },
    property.waterAvailability && { label: "Water Availability", value: property.waterAvailability },
    property.electricityAvailability && {
      label: "Electricity Availability",
      value: property.electricityAvailability,
    },
  ].filter(Boolean);

  const categoryExtraEntries = property.categorySpecs
    ? Object.entries(property.categorySpecs)
    : [];

  return (
    <section className="py-4 py-md-5 him-section-offwhite">
      <div className="container">
        <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
          <Breadcrumbs
            items={[
              { label: "Home", href: "/" },
              { label: "Properties", href: "/properties" },
              {
                label: property.categoryName,
                href: `/properties?category=${property.categorySlug}`,
              },
              { label: property.propertyId },
            ]}
          />
          <Link href="/properties" className="small text-decoration-none d-inline-flex align-items-center gap-1 fw-medium" style={{ color: "var(--him-green-700)" }}>
            <ArrowLeft size={14} />
            <span>Back to All Listings</span>
          </Link>
        </div>

        {/* Title & Key Header */}
        <div
          className="p-4 rounded-3 border bg-white mb-4"
          style={{ borderColor: "var(--him-border)" }}
        >
          <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
            <span className="him-badge-category">{property.categoryName}</span>
            <span className="him-badge-featured">{property.subcategory}</span>
            <span className="small fw-semibold him-tabular ms-md-auto" style={{ color: "var(--him-text-muted)" }}>
              Property ID: <strong className="text-dark">{property.propertyId}</strong>
            </span>
          </div>

          <div className="row g-3 align-items-end">
            <div className="col-lg-8">
              <h1 className="him-font-display fw-bold mb-2" style={{ fontSize: "clamp(1.65rem, 2.8vw, 2.4rem)" }}>
                {property.title}
              </h1>
              <div className="d-flex align-items-start gap-2 small" style={{ color: "var(--him-text-muted)" }}>
                <MapPin size={16} className="flex-shrink-0 mt-1" style={{ color: "var(--him-green-700)" }} />
                <span>{property.address}</span>
              </div>
            </div>

            <div className="col-lg-4 text-lg-end">
              <div className="fw-bold fs-2 him-tabular" style={{ color: "var(--him-green-700)" }}>
                {formatInrPrice(property.priceInr)}
              </div>
              <div className="small" style={{ color: "var(--him-text-muted)" }}>
                For Outright Sale · {property.priceNegotiability} Price
              </div>
            </div>
          </div>
        </div>

        {/* Gallery + Sticky Advisory Enquiry Sidebar */}
        <div className="row g-4">
          <div className="col-lg-8">
            <div
              className="p-3 p-md-4 rounded-3 border bg-white mb-4"
              style={{ borderColor: "var(--him-border)" }}
            >
              <PropertyGallery
                images={property.images}
                video={property.video}
                title={property.title}
              />
            </div>

            {/* Key Highlights Strip */}
            <div className="row g-3 mb-4">
              <div className="col-6 col-md-3">
                <div className="p-3 rounded-3 border bg-white h-100" style={{ borderColor: "var(--him-border)" }}>
                  <div className="small mb-1" style={{ color: "var(--him-text-muted)" }}>Land Area</div>
                  <div className="fw-semibold d-flex align-items-center gap-2 him-tabular">
                    <Maximize2 size={16} style={{ color: "var(--him-green-700)" }} />
                    <span>{formatArea(property.landAreaValue, property.landAreaUnit)}</span>
                  </div>
                </div>
              </div>

              <div className="col-6 col-md-3">
                <div className="p-3 rounded-3 border bg-white h-100" style={{ borderColor: "var(--him-border)" }}>
                  <div className="small mb-1" style={{ color: "var(--him-text-muted)" }}>Built-Up Area</div>
                  <div className="fw-semibold d-flex align-items-center gap-2 him-tabular">
                    <Building size={16} style={{ color: "var(--him-green-700)" }} />
                    <span>
                      {property.builtUpAreaValue
                        ? formatArea(property.builtUpAreaValue, property.builtUpAreaUnit)
                        : "Open Land"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="col-6 col-md-3">
                <div className="p-3 rounded-3 border bg-white h-100" style={{ borderColor: "var(--him-border)" }}>
                  <div className="small mb-1" style={{ color: "var(--him-text-muted)" }}>
                    {property.categorySlug === "hotels-resorts" ? "Keys / Rooms" : "Bedrooms"}
                  </div>
                  <div className="fw-semibold d-flex align-items-center gap-2 him-tabular">
                    <BedDouble size={16} style={{ color: "var(--him-green-700)" }} />
                    <span>{property.bedrooms || "N/A"}</span>
                  </div>
                </div>
              </div>

              <div className="col-6 col-md-3">
                <div className="p-3 rounded-3 border bg-white h-100" style={{ borderColor: "var(--him-border)" }}>
                  <div className="small mb-1" style={{ color: "var(--him-text-muted)" }}>Bathrooms</div>
                  <div className="fw-semibold d-flex align-items-center gap-2 him-tabular">
                    <Bath size={16} style={{ color: "var(--him-green-700)" }} />
                    <span>{property.bathrooms || "N/A"}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Description */}
            <div
              className="p-4 rounded-3 border bg-white mb-4"
              style={{ borderColor: "var(--him-border)" }}
            >
              <h2 className="h4 him-font-display fw-semibold mb-3">Property Overview</h2>
              <p className="mb-0" style={{ color: "var(--him-text-primary)", lineHeight: 1.75 }}>
                {property.description}
              </p>
            </div>

            {/* Specifications Table */}
            <div
              className="p-4 rounded-3 border bg-white mb-4"
              style={{ borderColor: "var(--him-border)" }}
            >
              <h2 className="h4 him-font-display fw-semibold mb-3">Property Specifications</h2>
              <div className="row g-3">
                {specRows.map((row) => (
                  <div key={row.label} className="col-md-6">
                    <div
                      className="d-flex justify-content-between gap-2 py-2 border-bottom small"
                      style={{ borderColor: "var(--him-border)" }}
                    >
                      <span style={{ color: "var(--him-text-muted)" }}>{row.label}</span>
                      <span className="fw-semibold text-end him-tabular">{row.value}</span>
                    </div>
                  </div>
                ))}
              </div>

              {categoryExtraEntries.length > 0 && (
                <div className="mt-4 pt-3 border-top" style={{ borderColor: "var(--him-border)" }}>
                  <h3 className="h6 fw-semibold mb-3" style={{ color: "var(--him-green-700)" }}>
                    Category-Specific Details
                  </h3>
                  <div className="row g-3">
                    {categoryExtraEntries.map(([key, val]) => (
                      <div key={key} className="col-md-6">
                        <div className="p-3 rounded-2" style={{ backgroundColor: "var(--him-offwhite)" }}>
                          <div className="small text-capitalize mb-1" style={{ color: "var(--him-text-muted)" }}>
                            {key.replace(/([A-Z])/g, " $1")}
                          </div>
                          <div className="small fw-semibold">{val}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Infrastructure & Utilities */}
            <div
              className="p-4 rounded-3 border bg-white mb-4"
              style={{ borderColor: "var(--him-border)" }}
            >
              <h2 className="h4 him-font-display fw-semibold mb-3">Utilities & Connectivity</h2>
              <div className="row g-3">
                <div className="col-md-4">
                  <div className="d-flex align-items-start gap-2">
                    <Route size={18} className="flex-shrink-0 mt-1" style={{ color: "var(--him-green-700)" }} />
                    <div className="small">
                      <div className="fw-semibold">Road Access</div>
                      <div style={{ color: "var(--him-text-muted)" }}>
                        {property.roadConnectivity} ({property.roadWidth})
                      </div>
                    </div>
                  </div>
                </div>
                <div className="col-md-4">
                  <div className="d-flex align-items-start gap-2">
                    <Droplets size={18} className="flex-shrink-0 mt-1" style={{ color: "var(--him-green-700)" }} />
                    <div className="small">
                      <div className="fw-semibold">Water Supply</div>
                      <div style={{ color: "var(--him-text-muted)" }}>{property.waterAvailability}</div>
                    </div>
                  </div>
                </div>
                <div className="col-md-4">
                  <div className="d-flex align-items-start gap-2">
                    <Zap size={18} className="flex-shrink-0 mt-1" style={{ color: "var(--him-green-700)" }} />
                    <div className="small">
                      <div className="fw-semibold">Electricity</div>
                      <div style={{ color: "var(--him-text-muted)" }}>{property.electricityAvailability}</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Amenities */}
            {property.amenities?.length > 0 && (
              <div
                className="p-4 rounded-3 border bg-white"
                style={{ borderColor: "var(--him-border)" }}
              >
                <h2 className="h4 him-font-display fw-semibold mb-3">Amenities & Features</h2>
                <div className="row g-2">
                  {property.amenities.map((amenity) => (
                    <div key={amenity} className="col-sm-6 col-md-4">
                      <div className="d-flex align-items-center gap-2 small py-1">
                        <CheckCircle2 size={16} className="flex-shrink-0" style={{ color: "var(--him-green-700)" }} />
                        <span>{amenity}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sticky Right Enquiry Card */}
          <aside className="col-lg-4">
            <div
              className="p-4 rounded-3 border bg-white sticky-top"
              style={{ borderColor: "var(--him-border)", top: "92px" }}
            >
              <div className="him-eyebrow mb-2">Direct Advisory Desk</div>
              <h2 className="h4 him-font-display fw-semibold mb-2">
                Interested in {property.propertyId}?
              </h2>
              <p className="small mb-4" style={{ color: "var(--him-text-muted)", lineHeight: 1.65 }}>
                Speak directly with our HimEstates property specialist on WhatsApp for site visit
                scheduling, revenue record inspection, and floor plans.
              </p>

              <WhatsAppEnquiryButton
                property={property}
                whatsappNumber={settings.whatsappNumber}
                whatsappDisplay={settings.whatsappDisplay}
                className="mb-3"
              />

              <div className="mb-4">
                <FavouriteButton propertyId={property.id} />
              </div>

              <div
                className="p-3 rounded-2 border small"
                style={{
                  backgroundColor: "var(--him-offwhite)",
                  borderColor: "var(--him-border)",
                }}
              >
                <div className="d-flex align-items-start gap-2 mb-2">
                  <Shield size={16} className="flex-shrink-0 mt-1" style={{ color: "var(--him-gold-700)" }} />
                  <span className="fw-semibold">Buyer Privacy & Centralized Desk</span>
                </div>
                <p className="mb-0" style={{ color: "var(--him-text-muted)", lineHeight: 1.55 }}>
                  HimEstates coordinates all enquiries centrally. Your interest is never broadcast
                  to third-party telemarketers, and seller private numbers remain protected.
                </p>
              </div>

              <div className="mt-4 pt-3 border-top d-flex align-items-center justify-content-between small" style={{ borderColor: "var(--him-border)" }}>
                <span style={{ color: "var(--him-text-muted)" }}>Parking</span>
                <span className="fw-semibold d-inline-flex align-items-center gap-1">
                  <Car size={14} style={{ color: "var(--him-green-700)" }} />
                  {property.parking || "Available"}
                </span>
              </div>
            </div>
          </aside>
        </div>

        {/* Similar Properties */}
        {similarProperties.length > 0 && (
          <div className="mt-5 pt-4 border-top" style={{ borderColor: "var(--him-border)" }}>
            <h2 className="h3 him-font-display fw-semibold mb-4">Similar Properties for Sale</h2>
            <div className="row g-4">
              {similarProperties.map((item) => (
                <div key={item.id} className="col-md-6 col-lg-4">
                  <PropertyCard property={item} />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
