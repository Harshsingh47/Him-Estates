"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Save, CheckCircle2, XCircle, FileText, Film } from "lucide-react";
import { getClientApiUrl } from "@/lib/api";
import { PROPERTY_CATEGORIES } from "@/lib/constants";
import StatusBadge from "@/components/common/StatusBadge";

export default function AdminPropertyInspectPage({ params }) {
  const { id } = use(params);
  const router = useRouter();
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [rejectReason, setRejectReason] = useState("");

  const [form, setForm] = useState({
    title: "",
    categorySlug: "",
    subcategory: "",
    priceInr: "",
    district: "",
    city: "",
    locality: "",
    fullAddress: "",
    pinCode: "",
    landAreaValue: "",
    landAreaUnit: "BIGHA",
    builtUpAreaValue: "",
    bedrooms: "",
    bathrooms: "",
    description: "",
  });

  useEffect(() => {
    let cancelled = false;
    fetch(getClientApiUrl(`/api/admin/properties/${id}`), { credentials: "include" })
      .then((r) => r.json())
      .then((json) => {
        if (cancelled) return;
        if (json?.success && json.data) {
          const p = json.data;
          setProperty(p);
          setRejectReason(p.rejectionReason || "");
          setForm({
            title: p.title || "",
            categorySlug: p.category?.slug || "",
            subcategory: p.subcategory?.name || "",
            priceInr: String(p.priceInr || ""),
            district: p.district || "",
            city: p.city || "",
            locality: p.locality || "",
            fullAddress: p.fullAddress || "",
            pinCode: p.pinCode || "",
            landAreaValue: String(p.landAreaValue || ""),
            landAreaUnit: p.landAreaUnit || "BIGHA",
            builtUpAreaValue: p.builtUpAreaValue ? String(p.builtUpAreaValue) : "",
            bedrooms: p.bedrooms !== null ? String(p.bedrooms) : "",
            bathrooms: p.bathrooms !== null ? String(p.bathrooms) : "",
            description: p.description || "",
          });
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  async function handleSaveEdit(e) {
    e.preventDefault();
    setSaving(true);
    setMsg("");
    setErr("");
    try {
      const resp = await fetch(getClientApiUrl(`/api/admin/properties/${id}`), {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          priceInr: Number(form.priceInr),
          landAreaValue: Number(form.landAreaValue),
          builtUpAreaValue: form.builtUpAreaValue ? Number(form.builtUpAreaValue) : null,
          bedrooms: form.bedrooms ? Number(form.bedrooms) : null,
          bathrooms: form.bathrooms ? Number(form.bathrooms) : null,
        }),
      });
      const json = await resp.json();
      if (!resp.ok || !json.success) {
        setErr(json.error?.message || "Failed to save edits.");
        return;
      }
      setMsg("Property details updated.");
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  async function handleApprove() {
    const resp = await fetch(getClientApiUrl(`/api/admin/properties/${id}/approve`), {
      method: "PATCH",
      credentials: "include",
    });
    if (resp.ok) {
      setProperty((prev) => (prev ? { ...prev, status: "APPROVED", isPublished: true } : prev));
      setMsg("Property approved and published.");
    }
  }

  async function handleReject() {
    if (rejectReason.trim().length < 5) {
      setErr("Enter at least 5 characters for the rejection reason.");
      return;
    }
    const resp = await fetch(getClientApiUrl(`/api/admin/properties/${id}/reject`), {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rejectionReason: rejectReason.trim() }),
    });
    if (resp.ok) {
      setProperty((prev) => (prev ? { ...prev, status: "REJECTED", isPublished: false } : prev));
      setMsg("Property rejected with feedback.");
    }
  }

  if (loading) return <div className="p-4 rounded-3 border bg-white">Loading property details...</div>;
  if (!property) return <div className="p-4 rounded-3 border bg-white">Property not found.</div>;

  return (
    <div className="d-flex flex-column gap-4">
      <div className="p-4 rounded-3 border bg-white" style={{ borderColor: "var(--him-border)" }}>
        <Link href="/admin/properties" className="small text-decoration-none d-inline-flex align-items-center gap-1 mb-2" style={{ color: "var(--him-green-700)" }}>
          <ArrowLeft size={14} />
          <span>Back to Property Moderation</span>
        </Link>
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
          <div className="d-flex align-items-center gap-2">
            <h1 className="h4 him-font-display fw-semibold mb-0">{property.propertyCode} — {property.title}</h1>
            <StatusBadge status={property.status} />
          </div>
          <button type="button" onClick={handleApprove} className="btn btn-sm btn-success d-inline-flex align-items-center gap-1">
            <CheckCircle2 size={14} />
            <span>Approve Listing</span>
          </button>
        </div>
      </div>

      {msg && <div className="alert alert-success py-2 small mb-0">{msg}</div>}
      {err && <div className="alert alert-danger py-2 small mb-0">{err}</div>}

      {/* Seller Private Info & Media/Docs Review */}
      <div className="row g-4">
        <div className="col-md-6">
          <div className="p-4 rounded-3 border bg-white h-100" style={{ borderColor: "var(--him-border)" }}>
            <h2 className="h6 fw-semibold mb-3" style={{ color: "var(--him-green-700)" }}>
              Private Seller Information (Admin Only)
            </h2>
            <div className="small d-flex flex-column gap-1">
              <div><strong>Name:</strong> {property.sellerContactName || property.seller?.profile?.fullName || "—"}</div>
              <div><strong>Role / Type:</strong> {property.sellerType} ({property.seller?.role})</div>
              <div><strong>Phone:</strong> {property.sellerContactPhone || property.seller?.phone || "—"}</div>
              <div><strong>Email:</strong> {property.sellerContactEmail || property.seller?.email || "—"}</div>
              {property.sellerCompanyName && <div><strong>Company:</strong> {property.sellerCompanyName}</div>}
            </div>
          </div>
        </div>

        <div className="col-md-6">
          <div className="p-4 rounded-3 border bg-white h-100" style={{ borderColor: "var(--him-border)" }}>
            <h2 className="h6 fw-semibold mb-3" style={{ color: "var(--him-green-700)" }}>
              Submitted Media & Documents
            </h2>
            <div className="d-flex flex-wrap gap-2 mb-3">
              {(property.images || []).map((img) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={img.id}
                  src={img.url}
                  alt={img.altText || property.title}
                  style={{ width: "86px", height: "60px", objectFit: "cover", borderRadius: "6px", border: "1px solid var(--him-border)" }}
                />
              ))}
            </div>
            <div className="small d-flex flex-column gap-1">
              <div className="d-flex align-items-center gap-1">
                <Film size={14} />
                <span>Videos: {property.videos?.length || 0}</span>
              </div>
              <div className="d-flex align-items-center gap-1">
                <FileText size={14} />
                <span>Documents: {property.documents?.length || 0}</span>
              </div>
              {(property.documents || []).map((doc) => (
                <a key={doc.id} href={doc.url} target="_blank" rel="noopener noreferrer" className="text-decoration-underline">
                  {doc.title} ({doc.documentType})
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Admin Edit Form */}
      <form onSubmit={handleSaveEdit} className="p-4 rounded-3 border bg-white" style={{ borderColor: "var(--him-border)" }}>
        <h2 className="h5 him-font-display fw-semibold mb-3">Edit Property Details</h2>
        <div className="row g-3">
          <div className="col-12">
            <label className="form-label small fw-semibold">Title</label>
            <input type="text" className="form-control him-input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </div>
          <div className="col-md-4">
            <label className="form-label small fw-semibold">Category</label>
            <select className="form-select him-select" value={form.categorySlug} onChange={(e) => setForm({ ...form, categorySlug: e.target.value })}>
              {PROPERTY_CATEGORIES.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
            </select>
          </div>
          <div className="col-md-4">
            <label className="form-label small fw-semibold">Price (INR)</label>
            <input type="number" className="form-control him-input him-tabular" value={form.priceInr} onChange={(e) => setForm({ ...form, priceInr: e.target.value })} />
          </div>
          <div className="col-md-4">
            <label className="form-label small fw-semibold">District</label>
            <input type="text" className="form-control him-input" value={form.district} onChange={(e) => setForm({ ...form, district: e.target.value })} />
          </div>
          <div className="col-md-4">
            <label className="form-label small fw-semibold">City</label>
            <input type="text" className="form-control him-input" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
          </div>
          <div className="col-md-4">
            <label className="form-label small fw-semibold">Locality</label>
            <input type="text" className="form-control him-input" value={form.locality} onChange={(e) => setForm({ ...form, locality: e.target.value })} />
          </div>
          <div className="col-md-4">
            <label className="form-label small fw-semibold">PIN Code</label>
            <input type="text" className="form-control him-input" value={form.pinCode} onChange={(e) => setForm({ ...form, pinCode: e.target.value })} />
          </div>
          <div className="col-12">
            <label className="form-label small fw-semibold">Description</label>
            <textarea rows={3} className="form-control him-input" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div className="col-12">
            <button type="submit" disabled={saving} className="him-btn-primary">
              <Save size={16} />
              <span>{saving ? "Saving..." : "Save Admin Edits"}</span>
            </button>
          </div>
        </div>
      </form>

      {/* Rejection Panel */}
      <div className="p-4 rounded-3 border bg-white" style={{ borderColor: "var(--him-border)" }}>
        <h2 className="h6 fw-semibold text-danger mb-2">Reject Listing with Feedback</h2>
        <textarea
          rows={2}
          className="form-control him-input mb-2"
          placeholder="Reason for rejection (sent to seller notification)..."
          value={rejectReason}
          onChange={(e) => setRejectReason(e.target.value)}
        />
        <button type="button" onClick={handleReject} className="btn btn-sm btn-outline-danger d-inline-flex align-items-center gap-1">
          <XCircle size={14} />
          <span>Reject Listing</span>
        </button>
      </div>
    </div>
  );
}
