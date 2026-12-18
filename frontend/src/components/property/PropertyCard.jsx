import Link from "next/link";
import Image from "next/image";
import { MapPin, Maximize2, BedDouble, ArrowRight, Sparkles } from "lucide-react";
import { formatInrPrice, formatArea } from "@/lib/formatters";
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
        style={isList ? { width: "100%", maxWidth: "340px", minHeight: "230px" } : undefined}
      >
        <Image
          src={property.coverImage}
          alt={property.title}
          fill
          sizes={isList ? "(max-width: 768px) 100vw, 340px" : "(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"}
          style={{ objectFit: "cover" }}
        />
        <div className="position-absolute top-0 start-0 p-3 d-flex flex-wrap gap-2">
          <span className="him-badge-category">{property.categoryName}</span>
          {property.isFeatured && (
            <span className="him-badge-featured d-inline-flex align-items-center gap-1">
              <Sparkles size={11} />
              Featured
            </span>
          )}
        </div>
        <div className="position-absolute top-0 end-0 p-3">
          <FavouriteButton propertyId={property.id} compact />
        </div>
      </Link>

      <div className="p-3 p-md-4 d-flex flex-column flex-grow-1 justify-content-between">
        <div>
          <div className="d-flex align-items-center justify-content-between gap-2 mb-1">
            <span className="small fw-semibold" style={{ color: "var(--him-gold-700)" }}>
              {property.subcategory}
            </span>
            <span className="small him-tabular" style={{ color: "var(--him-text-muted)" }}>
              {property.propertyId}
            </span>
          </div>

          <h3 className="h5 him-font-display fw-semibold mb-2">
            <Link
              href={`/properties/${property.slug}`}
              className="text-decoration-none"
              style={{ color: "var(--him-text-primary)" }}
            >
              {property.title}
            </Link>
          </h3>

          <div className="d-flex align-items-center gap-1 small mb-3" style={{ color: "var(--him-text-muted)" }}>
            <MapPin size={14} className="flex-shrink-0" style={{ color: "var(--him-green-700)" }} />
            <span>
              {property.locality}, {property.city}, {property.district}
            </span>
          </div>

          {isList && (
            <p className="small mb-3" style={{ color: "var(--him-text-muted)", lineHeight: 1.6 }}>
              {property.description.slice(0, 155)}...
            </p>
          )}
        </div>

        <div>
          <div
            className="d-flex flex-wrap align-items-center gap-3 py-2 px-3 rounded-2 mb-3 small"
            style={{ backgroundColor: "var(--him-offwhite)", color: "var(--him-text-primary)" }}
          >
            <div className="d-inline-flex align-items-center gap-1 him-tabular">
              <Maximize2 size={14} style={{ color: "var(--him-green-700)" }} />
              <span>{areaDisplay}</span>
            </div>
            {builtUpDisplay && (
              <div className="him-tabular" style={{ color: "var(--him-text-muted)" }}>
                Built-up: {builtUpDisplay}
              </div>
            )}
            {property.bedrooms && (
              <div className="d-inline-flex align-items-center gap-1 him-tabular">
                <BedDouble size={14} style={{ color: "var(--him-green-700)" }} />
                <span>
                  {property.bedrooms} {property.categorySlug === "hotels-resorts" ? "Keys" : "Beds"}
                </span>
              </div>
            )}
          </div>

          <div className="d-flex align-items-center justify-content-between gap-2 pt-1">
            <div>
              <div className="fw-bold fs-5 him-tabular" style={{ color: "var(--him-green-700)" }}>
                {formatInrPrice(property.priceInr)}
              </div>
              <div className="small" style={{ color: "var(--him-text-muted)", fontSize: "0.75rem" }}>
                For Sale · {property.priceNegotiability}
              </div>
            </div>

            <Link
              href={`/properties/${property.slug}`}
              className="him-btn-outline"
              style={{ padding: "0.5rem 0.95rem", fontSize: "0.875rem" }}
            >
              <span>View Details</span>
              <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
