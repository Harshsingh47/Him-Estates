"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Trash2 } from "lucide-react";
import { getClientApiUrl } from "@/lib/api";
import PropertyCard from "@/components/property/PropertyCard";

export default function FavouritesPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    fetch(getClientApiUrl("/api/favourites"), { credentials: "include" })
      .then((r) => r.json())
      .then((json) => {
        if (!cancelled) setItems(Array.isArray(json?.data) ? json.data : []);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function removeFavourite(propertyId) {
    await fetch(getClientApiUrl(`/api/favourites/${propertyId}`), {
      method: "DELETE",
      credentials: "include",
    });
    setItems((prev) => prev.filter((p) => p.id !== propertyId));
  }

  return (
    <div className="d-flex flex-column gap-4">
      <div className="p-4 rounded-3 border bg-white" style={{ borderColor: "var(--him-border)" }}>
        <div className="him-eyebrow mb-1">Saved Shortlist</div>
        <h1 className="h3 him-font-display fw-semibold mb-1">Saved Favourites</h1>
        <p className="small mb-0" style={{ color: "var(--him-text-muted)" }}>
          Properties you saved for quick comparison and WhatsApp advisory enquiry.
        </p>
      </div>

      {loading ? (
        <div className="p-4 rounded-3 border bg-white small">Loading saved properties...</div>
      ) : items.length === 0 ? (
        <div className="p-5 rounded-3 border bg-white text-center" style={{ borderColor: "var(--him-border)" }}>
          <h2 className="h5 him-font-display fw-semibold mb-2">No Saved Properties Yet</h2>
          <p className="small mb-4" style={{ color: "var(--him-text-muted)" }}>
            Tap the heart icon on any property card or detail page to save it here.
          </p>
          <Link href="/properties" className="him-btn-primary">
            Explore Properties
          </Link>
        </div>
      ) : (
        <div className="row g-4">
          {items.map((property) => (
            <div key={property.id} className="col-md-6">
              <div className="d-flex flex-column gap-2 h-100">
                <PropertyCard property={property} />
                <button
                  type="button"
                  onClick={() => removeFavourite(property.id)}
                  className="btn btn-sm btn-outline-danger d-inline-flex align-items-center justify-content-center gap-1"
                >
                  <Trash2 size={14} />
                  <span>Remove from Favourites</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
