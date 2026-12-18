"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { PlusCircle, Edit3, Send, Trash2, EyeOff, CheckSquare } from "lucide-react";
import { getClientApiUrl } from "@/lib/api";
import StatusBadge from "@/components/common/StatusBadge";
import { formatInrPrice } from "@/lib/formatters";

const STATUS_TABS = ["ALL", "PENDING", "APPROVED", "REJECTED", "DRAFT", "INACTIVE", "SOLD"];

export default function MyListingsPage() {
  const [listings, setListings] = useState([]);
  const [filter, setFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [actionMessage, setActionMessage] = useState("");

  const loadListings = useCallback(async () => {
    setLoading(true);
    try {
      const resp = await fetch(getClientApiUrl("/api/properties/mine"), {
        credentials: "include",
      });
      const json = await resp.json();
      setListings(Array.isArray(json?.data) ? json.data : []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch(getClientApiUrl("/api/properties/mine"), { credentials: "include" })
      .then((r) => r.json())
      .then((json) => {
        if (!cancelled) setListings(Array.isArray(json?.data) ? json.data : []);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function updateListingStatus(id, nextStatus) {
    setActionMessage("");
    const resp = await fetch(getClientApiUrl(`/api/properties/${id}`), {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    const json = await resp.json();
    if (resp.ok && json.success) {
      setActionMessage(`Updated listing ${json.data.propertyCode} to ${json.data.status}.`);
      await loadListings();
    } else {
      setActionMessage(json.error?.message || "Unable to update listing.");
    }
  }

  async function removeOrDeactivate(id, currentStatus) {
    setActionMessage("");
    const resp = await fetch(getClientApiUrl(`/api/properties/${id}`), {
      method: "DELETE",
      credentials: "include",
    });
    if (resp.ok) {
      setActionMessage(
        currentStatus === "DRAFT" ? "Draft deleted." : "Listing deactivated."
      );
      await loadListings();
    }
  }

  const visible =
    filter === "ALL" ? listings : listings.filter((l) => l.status === filter);

  return (
    <div className="d-flex flex-column gap-4">
      <div className="p-4 rounded-3 border bg-white d-flex flex-wrap justify-content-between align-items-center gap-3" style={{ borderColor: "var(--him-border)" }}>
        <div>
          <div className="him-eyebrow mb-1">Seller Portfolio</div>
          <h1 className="h3 him-font-display fw-semibold mb-0">My Listings</h1>
        </div>
        <Link href="/dashboard/listings/new" className="him-btn-primary">
          <PlusCircle size={16} />
          <span>Add Property</span>
        </Link>
      </div>

      {actionMessage && (
        <div className="alert alert-info py-2 small mb-0" role="status">
          {actionMessage}
        </div>
      )}

      <div className="p-4 rounded-3 border bg-white" style={{ borderColor: "var(--him-border)" }}>
        <div className="d-flex flex-wrap gap-2 mb-4 pb-3 border-bottom" style={{ borderColor: "var(--him-border)" }}>
          {STATUS_TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className="btn btn-sm rounded-pill fw-semibold"
              style={
                filter === tab
                  ? { backgroundColor: "var(--him-green-700)", color: "#FFF" }
                  : { backgroundColor: "var(--him-offwhite)", color: "var(--him-text-primary)" }
              }
            >
              {tab}
            </button>
          ))}
        </div>

        {loading ? (
          <p className="small mb-0" style={{ color: "var(--him-text-muted)" }}>Loading your listings...</p>
        ) : visible.length === 0 ? (
          <div className="text-center py-4">
            <p className="small mb-3" style={{ color: "var(--him-text-muted)" }}>
              No listings found under {filter}.
            </p>
            <Link href="/dashboard/listings/new" className="him-btn-outline">
              Add a Property
            </Link>
          </div>
        ) : (
          <div className="d-flex flex-column gap-3">
            {visible.map((item) => (
              <div
                key={item.id}
                className="p-3 rounded-3 border d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3"
                style={{ borderColor: "var(--him-border)" }}
              >
                <div>
                  <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
                    <span className="small fw-semibold him-tabular" style={{ color: "var(--him-gold-700)" }}>
                      {item.propertyCode}
                    </span>
                    <StatusBadge status={item.status} />
                    <span className="small" style={{ color: "var(--him-text-muted)" }}>
                      {item.categoryName}
                    </span>
                  </div>
                  <div className="fw-semibold">{item.title}</div>
                  <div className="small" style={{ color: "var(--him-text-muted)" }}>
                    {item.locality}, {item.city}, {item.district} ·{" "}
                    <strong className="text-dark him-tabular">{formatInrPrice(item.priceInr)}</strong>
                  </div>
                  {item.status === "REJECTED" && item.rejectionReason && (
                    <div className="small text-danger mt-1">
                      Review Note: {item.rejectionReason}
                    </div>
                  )}
                </div>

                <div className="d-flex flex-wrap gap-2 flex-shrink-0">
                  <Link
                    href={`/dashboard/listings/${item.id}/edit`}
                    className="btn btn-sm btn-outline-secondary d-inline-flex align-items-center gap-1"
                  >
                    <Edit3 size={14} />
                    <span>Edit</span>
                  </Link>

                  {(item.status === "DRAFT" || item.status === "REJECTED" || item.status === "INACTIVE") && (
                    <button
                      type="button"
                      onClick={() => updateListingStatus(item.id, "PENDING")}
                      className="btn btn-sm btn-outline-success d-inline-flex align-items-center gap-1"
                    >
                      <Send size={14} />
                      <span>{item.status === "REJECTED" ? "Resubmit" : "Submit for Review"}</span>
                    </button>
                  )}

                  {item.status === "APPROVED" && (
                    <>
                      <button
                        type="button"
                        onClick={() => updateListingStatus(item.id, "SOLD")}
                        className="btn btn-sm btn-outline-primary d-inline-flex align-items-center gap-1"
                      >
                        <CheckSquare size={14} />
                        <span>Mark Sold</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => removeOrDeactivate(item.id, item.status)}
                        className="btn btn-sm btn-outline-secondary d-inline-flex align-items-center gap-1"
                      >
                        <EyeOff size={14} />
                        <span>Deactivate</span>
                      </button>
                    </>
                  )}

                  {item.status === "DRAFT" && (
                    <button
                      type="button"
                      onClick={() => removeOrDeactivate(item.id, item.status)}
                      className="btn btn-sm btn-outline-danger d-inline-flex align-items-center gap-1"
                    >
                      <Trash2 size={14} />
                      <span>Delete</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
