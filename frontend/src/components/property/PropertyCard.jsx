import Link from "next/link";
import Image from "next/image";
import { MapPin, Maximize2, BedDouble, ArrowRight, Sparkles } from "lucide-react";
import { formatArea } from "@/lib/formatters";
import FavouriteButton from "@/components/property/FavouriteButton";

export default function PropertyCard({ property, variant = "grid" }) {
  const isList = variant === "list";
  const areaDisplay = formatArea(property.landAreaValue, property.landAreaUnit);
  const builtUpDisplay = property.builtUpAreaValue
    ? formatArea(property.builtUpAreaValue, property.builtUpAreaUnit)
    : null;

  return (
    <article className={`him-card h-100 ${isList ? "d-md-flex flex-md-row" : "d-flex flex-column"}`}>
      <Link
        href={`/properties/${property.slug}`}
        className={`him-card-img-wrap d-block text-decoration-none ${isList ? "flex-shrink-0" : ""}`}
        style={isList ? { width: "100%", maxWidth: "280px", height: "auto", minHeight: "195px" } : undefined}
      >
        <Image
          src={property.coverImage}
          alt={property.title}
          fill
          sizes={isList ? "(max-width: 768px) 100vw, 280px" : "(max-width: 576px) 100vw, (max-width: 992px) 50vw, 25vw"}
          style={{ objectFit: "cover" }}
        />
        <div className="position-absolute top-0 start-0 p-2 d-flex flex-wrap gap-1">
          <span className="him-badge-category" style={{ fontSize: "0.68rem", padding: "0.22rem 0.55rem" }}>
            {property.categoryName}
          </span>
          {property.isFeatured && (
            <span className="him-badge-featured d-inline-flex align-items-center gap-1" style={{ fontSize: "0.68rem", padding: "0.22rem 0.5rem" }}>
              <Sparkles size={10} />
              Featured
            </span>
          )}
        </div>
        <div className="position-absolute top-0 end-0 p-2">
          <FavouriteButton propertyId={property.id} compact />
        </div>
      </Link>

      <div className="p-3 d-flex flex-column flex-grow-1 justify-content-between">
        <div>
          <div className="d-flex align-items-center justify-content-between gap-2 mb-1">
            <span className="fw-semibold" style={{ color: "var(--him-gold-700)", fontSize: "0.75rem" }}>
              {property.subcategory}
            </span>
            <span className="him-tabular" style={{ color: "var(--him-text-muted)", fontSize: "0.73rem" }}>
              {property.propertyId}
            </span>
          </div>

          <h3 className="h6 him-font-display fw-semibold mb-1" style={{ fontSize: "1rem", lineHeight: 1.35 }}>
            <Link
              href={`/properties/${property.slug}`}
              className="text-decoration-none"
              style={{ color: "var(--him-text-primary)" }}
            >
              {property.title}
            </Link>
          </h3>

          <div className="d-flex align-items-center gap-1 mb-2" style={{ color: "var(--him-text-muted)", fontSize: "0.8rem" }}>
            <MapPin size={13} className="flex-shrink-0" style={{ color: "var(--him-green-700)" }} />
            <span className="text-truncate">
              {property.locality}, {property.city}, {property.district}
            </span>
          </div>

          {isList && (
            <p className="small mb-2" style={{ color: "var(--him-text-muted)", lineHeight: 1.55 }}>
              {property.description.slice(0, 140)}...
            </p>
          )}
        </div>

        <div>
          <div
            className="d-flex flex-wrap align-items-center gap-2 py-1 px-2 rounded-2 mb-2"
            style={{ backgroundColor: "var(--him-offwhite)", color: "var(--him-text-primary)", fontSize: "0.78rem" }}
          >
            <div className="d-inline-flex align-items-center gap-1 him-tabular">
              <Maximize2 size={12} style={{ color: "var(--him-green-700)" }} />
              <span>{areaDisplay}</span>
            </div>
            {builtUpDisplay && (
              <div className="him-tabular" style={{ color: "var(--him-text-muted)" }}>
                · {builtUpDisplay}
              </div>
            )}
            {property.bedrooms && (
              <div className="d-inline-flex align-items-center gap-1 him-tabular">
                <BedDouble size={12} style={{ color: "var(--him-green-700)" }} />
                <span>
                  {property.bedrooms} {property.categorySlug === "hotels-resorts" ? "Keys" : "Beds"}
                </span>
              </div>
            )}
          </div>

          <div className="d-flex align-items-center justify-content-between gap-2 pt-1">
            <div>
              <div className="fw-semibold" style={{ color: "var(--him-green-700)", fontSize: "0.88rem" }}>
                Price on Enquiry
              </div>
              <div style={{ color: "var(--him-text-muted)", fontSize: "0.7rem" }}>
                Shared via WhatsApp
              </div>
            </div>

            <Link
              href={`/properties/${property.slug}`}
              className="him-btn-outline"
              style={{ padding: "0.4rem 0.75rem", fontSize: "0.8rem" }}
            >
              <span>View Details</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
