"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Search,
  CheckCircle2,
  XCircle,
  Star,
  Eye,
  Trash2,
  Award,
  EyeOff,
} from "lucide-react";
import { getClientApiUrl } from "@/lib/api";
import { PROPERTY_CATEGORIES, HIMACHAL_DISTRICTS } from "@/lib/constants";
import { formatInrPrice, formatArea } from "@/lib/formatters";
import StatusBadge from "@/components/common/StatusBadge";

const STATUS_OPTS = ["", "PENDING", "APPROVED", "REJECTED", "DRAFT", "INACTIVE", "SOLD"];

export default function AdminPropertiesPage() {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [locationFilter, setLocationFilter] = useState("");
  const [q, setQ] = useState("");
  const [feedback, setFeedback] = useState("");
  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectReason, setRejectReason] = useState("");

  const loadProperties = useCallback(async (params = {}) => {
    setLoading(true);
    const qs = new URLSearchParams();
    if (params.status) qs.set("status", params.status);
    if (params.category) qs.set("category", params.category);
    if (params.location) qs.set("location", params.location);
    if (params.q) qs.set("q", params.q);
    try {
      const resp = await fetch(getClientApiUrl(`/api/admin/properties?${qs.toString()}`), {
        credentials: "include",
      });
      const json = await resp.json();
      setProperties(Array.isArray(json?.data) ? json.data : []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch(getClientApiUrl("/api/admin/properties"), { credentials: "include" })
      .then((r) => r.json())
      .then((json) => {
        if (!cancelled) setProperties(Array.isArray(json?.data) ? json.data : []);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleFilterSubmit(e) {
    e.preventDefault();
    await loadProperties({
      status: statusFilter,
      category: categoryFilter,
      location: locationFilter,
      q,
    });
  }

  async function approveListing(id) {
    setFeedback("");
    const resp = await fetch(getClientApiUrl(`/api/admin/properties/${id}/approve`), {
      method: "PATCH",
      credentials: "include",
    });
    const json = await resp.json();
    if (resp.ok && json.success) {
      setFeedback(`Approved ${json.data.propertyCode} — now published live.`);
      await loadProperties({ status: statusFilter, category: categoryFilter, location: locationFilter, q });
    }
  }

  async function confirmReject(e) {
    e.preventDefault();
    if (!rejectTarget || rejectReason.trim().length < 5) return;
    const resp = await fetch(getClientApiUrl(`/api/admin/properties/${rejectTarget.id}/reject`), {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rejectionReason: rejectReason.trim() }),
    });
    const json = await resp.json();
    if (resp.ok && json.success) {
      setFeedback(`Rejected ${json.data.propertyCode}.`);
      setRejectTarget(null);
      setRejectReason("");
      await loadProperties({ status: statusFilter, category: categoryFilter, location: locationFilter, q });
    }
  }

  async function updateStatus(id, body, label) {
    setFeedback("");
    const resp = await fetch(getClientApiUrl(`/api/admin/properties/${id}/status`), {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (resp.ok) {
      setFeedback(label);
      await loadProperties({ status: statusFilter, category: categoryFilter, location: locationFilter, q });
    }
  }

  async function deleteListing(id, code) {
    setFeedback("");
    const resp = await fetch(getClientApiUrl(`/api/admin/properties/${id}`), {
      method: "DELETE",
      credentials: "include",
    });
    if (resp.ok) {
      setFeedback(`Deleted property ${code}.`);
      await loadProperties({ status: statusFilter, category: categoryFilter, location: locationFilter, q });
    }
  }

  return (
    <div className="d-flex flex-column gap-4">
      <div className="p-4 rounded-3 border bg-white" style={{ borderColor: "var(--him-border)" }}>
        <div className="him-eyebrow mb-1">Moderation & Inventory</div>
        <h1 className="h3 him-font-display fw-semibold mb-3">Property Management</h1>

        <form onSubmit={handleFilterSubmit} className="row g-2 align-items-end">
          <div className="col-md-3">
            <label className="form-label small fw-semibold mb-1">Search</label>
            <input
              type="text"
              className="form-control form-control-sm him-input"
              placeholder="Title, ID, city..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>
          <div className="col-md-2">
            <label className="form-label small fw-semibold mb-1">Status</label>
            <select
              className="form-select form-select-sm him-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              {STATUS_OPTS.map((s) => (
                <option key={s || "ALL"} value={s}>{s || "All Statuses"}</option>
              ))}
            </select>
          </div>
          <div className="col-md-3">
            <label className="form-label small fw-semibold mb-1">Category</label>
            <select
              className="form-select form-select-sm him-select"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="">All Categories</option>
              {PROPERTY_CATEGORIES.map((c) => (
                <option key={c.slug} value={c.slug}>{c.name}</option>
              ))}
            </select>
          </div>
          <div className="col-md-2">
            <label className="form-label small fw-semibold mb-1">District</label>
            <select
              className="form-select form-select-sm him-select"
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value)}
            >
              <option value="">All Districts</option>
              {HIMACHAL_DISTRICTS.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>
          <div className="col-md-2">
            <button type="submit" className="him-btn-primary w-100" style={{ padding: "0.42rem 0.75rem", fontSize: "0.85rem" }}>
              <Search size={14} />
              <span>Filter</span>
            </button>
          </div>
        </form>
      </div>

      {feedback && (
        <div className="alert alert-success py-2 small mb-0" role="status">
          {feedback}
        </div>
      )}

      {rejectTarget && (
        <form onSubmit={confirmReject} className="p-4 rounded-3 border bg-white" style={{ borderColor: "var(--him-danger)" }}>
          <h2 className="h6 fw-semibold text-danger mb-2">
            Reject {rejectTarget.propertyCode} — {rejectTarget.title}
          </h2>
          <textarea
            rows={2}
            required
            minLength={5}
            className="form-control him-input mb-2"
            placeholder="Provide clear feedback explaining why the listing is rejected..."
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
          />
          <div className="d-flex gap-2">
            <button type="submit" className="btn btn-sm btn-danger">Confirm Rejection</button>
            <button type="button" onClick={() => setRejectTarget(null)} className="btn btn-sm btn-outline-secondary">
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="p-4 rounded-3 border bg-white" style={{ borderColor: "var(--him-border)" }}>
        {loading ? (
          <p className="small mb-0" style={{ color: "var(--him-text-muted)" }}>Loading listings...</p>
        ) : properties.length === 0 ? (
          <p className="small mb-0" style={{ color: "var(--him-text-muted)" }}>No properties match your filters.</p>
        ) : (
          <div className="d-flex flex-column gap-3">
            {properties.map((p) => (
              <div key={p.id} className="p-3 rounded-3 border" style={{ borderColor: "var(--him-border)" }}>
                <div className="d-flex flex-column flex-lg-row justify-content-between gap-3">
                  <div>
                    <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
                      <span className="small fw-bold him-tabular" style={{ color: "var(--him-gold-700)" }}>
                        {p.propertyCode}
                      </span>
                      <StatusBadge status={p.status} />
                      {p.isFeatured && (
                        <span className="him-badge-featured">Featured</span>
                      )}
                      <span className="small" style={{ color: "var(--him-text-muted)" }}>
                        {p.category?.name}
                      </span>
                    </div>

                    <div className="fw-semibold mb-1">{p.title}</div>
                    <div className="small mb-1" style={{ color: "var(--him-text-muted)" }}>
                      {p.locality}, {p.city}, {p.district} ·{" "}
                      <strong className="text-dark him-tabular">{formatInrPrice(p.priceInr)}</strong> ·{" "}
                      {formatArea(p.landAreaValue, p.landAreaUnit)}
                    </div>
                    <div className="small" style={{ color: "var(--him-text-muted)" }}>
                      Seller: <strong className="text-dark">{p.sellerContactName || p.seller?.profile?.fullName || p.seller?.email}</strong>{" "}
                      ({p.sellerType}) · {p.sellerContactPhone || p.seller?.phone || "No phone"} · {p.sellerContactEmail || p.seller?.email}
                    </div>
                  </div>

                  <div className="d-flex flex-wrap align-items-start gap-2 flex-shrink-0">
                    <Link
                      href={`/admin/properties/${p.id}`}
                      className="btn btn-sm btn-outline-secondary d-inline-flex align-items-center gap-1"
                    >
                      <Eye size={14} />
                      <span>Inspect & Edit</span>
                    </Link>

                    {p.status !== "APPROVED" && (
                      <button
                        type="button"
                        onClick={() => approveListing(p.id)}
                        className="btn btn-sm btn-success d-inline-flex align-items-center gap-1"
                      >
                        <CheckCircle2 size={14} />
                        <span>Approve</span>
                      </button>
                    )}

                    {p.status !== "REJECTED" && (
                      <button
                        type="button"
                        onClick={() => {
                          setRejectTarget(p);
                          setRejectReason(p.rejectionReason || "");
                        }}
                        className="btn btn-sm btn-outline-danger d-inline-flex align-items-center gap-1"
                      >
                        <XCircle size={14} />
                        <span>Reject</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() =>
                        updateStatus(
                          p.id,
                          { isFeatured: !p.isFeatured },
                          `${p.propertyCode} ${!p.isFeatured ? "marked as Featured" : "removed from Featured"}.`
                        )
                      }
                      className="btn btn-sm btn-outline-warning text-dark d-inline-flex align-items-center gap-1"
                    >
                      <Star size={14} fill={p.isFeatured ? "#C09546" : "none"} />
                      <span>{p.isFeatured ? "Unfeature" : "Feature"}</span>
                    </button>

                    {p.status === "APPROVED" && (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            updateStatus(p.id, { status: "SOLD" }, `${p.propertyCode} marked as SOLD.`)
                          }
                          className="btn btn-sm btn-outline-dark d-inline-flex align-items-center gap-1"
                        >
                          <Award size={14} />
                          <span>Sold</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            updateStatus(p.id, { status: "INACTIVE" }, `${p.propertyCode} deactivated.`)
                          }
                          className="btn btn-sm btn-outline-secondary d-inline-flex align-items-center gap-1"
                        >
                          <EyeOff size={14} />
                          <span>Deactivate</span>
                        </button>
                      </>
                    )}

                    <button
                      type="button"
                      onClick={() => deleteListing(p.id, p.propertyCode)}
                      className="btn btn-sm btn-outline-danger d-inline-flex align-items-center gap-1"
                      title="Delete listing"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
