"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ExternalLink, Edit3 } from "lucide-react";
import { getClientApiUrl } from "@/lib/api";
import StatusBadge from "@/components/common/StatusBadge";

export default function ListingStatusPage() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    fetch(getClientApiUrl("/api/properties/mine"), { credentials: "include" })
      .then((r) => r.json())
      .then((j) => {
        if (!cancelled) setListings(Array.isArray(j?.data) ? j.data : []);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="d-flex flex-column gap-4">
      <div className="p-4 rounded-3 border bg-white" style={{ borderColor: "var(--him-border)" }}>
        <div className="him-eyebrow mb-1">Moderation Tracker</div>
        <h1 className="h3 him-font-display fw-semibold mb-1">Listing Approval Status</h1>
        <p className="small mb-0" style={{ color: "var(--him-text-muted)" }}>
          Track review progress across all submitted listings. Approved listings go live automatically; rejected listings can be edited and resubmitted.
        </p>
      </div>

      <div className="p-4 rounded-3 border bg-white" style={{ borderColor: "var(--him-border)" }}>
        {loading ? (
          <p className="small mb-0" style={{ color: "var(--him-text-muted)" }}>Loading status history...</p>
        ) : listings.length === 0 ? (
          <p className="small mb-0" style={{ color: "var(--him-text-muted)" }}>
            You have no submitted listings yet.
          </p>
        ) : (
          <div className="d-flex flex-column gap-3">
            {listings.map((item) => (
              <div key={item.id} className="p-3 rounded-3 border" style={{ borderColor: "var(--him-border)" }}>
                <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
                  <div className="d-flex align-items-center gap-2">
                    <span className="fw-semibold him-tabular small" style={{ color: "var(--him-gold-700)" }}>
                      {item.propertyCode}
                    </span>
                    <span className="fw-semibold">{item.title}</span>
                  </div>
                  <StatusBadge status={item.status} />
                </div>

                {item.status === "PENDING" && (
                  <p className="small mb-0" style={{ color: "var(--him-text-muted)" }}>
                    In moderation queue — our team is reviewing property specifications and photos.
                  </p>
                )}
                {item.status === "APPROVED" && (
                  <div className="d-flex align-items-center justify-content-between small">
                    <span style={{ color: "var(--him-success)" }}>
                      Approved and visible on the public marketplace.
                    </span>
                    <Link href={`/properties/${item.slug}`} className="fw-semibold text-decoration-none d-inline-flex align-items-center gap-1" style={{ color: "var(--him-green-700)" }}>
                      <span>View Live Page</span>
                      <ExternalLink size={13} />
                    </Link>
                  </div>
                )}
                {item.status === "REJECTED" && (
                  <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 small">
                    <span className="text-danger">
                      Reason: {item.rejectionReason || "Please review and update property details."}
                    </span>
                    <Link href={`/dashboard/listings/${item.id}/edit`} className="btn btn-sm btn-outline-danger d-inline-flex align-items-center gap-1">
                      <Edit3 size={13} />
                      <span>Edit & Resubmit</span>
                    </Link>
                  </div>
                )}
                {item.status === "DRAFT" && (
                  <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 small">
                    <span style={{ color: "var(--him-text-muted)" }}>
                      Saved as draft — not yet submitted for review.
                    </span>
                    <Link href={`/dashboard/listings/${item.id}/edit`} className="btn btn-sm btn-outline-primary">
                      Continue Editing
                    </Link>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
