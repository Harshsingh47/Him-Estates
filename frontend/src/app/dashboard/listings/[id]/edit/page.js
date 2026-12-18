"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Save, Send, ArrowLeft } from "lucide-react";
import { getClientApiUrl } from "@/lib/api";
import { AREA_UNITS, PROPERTY_CATEGORIES } from "@/lib/constants";
import StatusBadge from "@/components/common/StatusBadge";

export default function EditPropertyPage({ params }) {
  const { id } = use(params);
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [listing, setListing] = useState(null);

  const [form, setForm] = useState({
    title: "",
    categorySlug: "villas-cottages",
    subcategory: "",
    priceInr: "",
    priceNegotiability: "NEGOTIABLE",
    description: "",
    state: "Himachal Pradesh",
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
    floors: "",
    parking: "",
    roadConnectivity: "",
    roadWidth: "",
    waterAvailability: "",
    electricityAvailability: "",
  });

  useEffect(() => {
    let cancelled = false;
    fetch(getClientApiUrl(`/api/properties/mine/${id}`), { credentials: "include" })
      .then((r) => r.json().then((j) => ({ ok: r.ok, json: j })))
      .then(({ ok, json }) => {
        if (cancelled) return;
        if (!ok || !json.success) {
          setError(json.error?.message || "Unable to load property.");
          return;
        }
        const p = json.data;
        setListing(p);
        setForm({
          title: p.title || "",
          categorySlug: p.category?.slug || "villas-cottages",
          subcategory: p.subcategory?.name || "",
          priceInr: String(p.priceInr || ""),
          priceNegotiability: p.priceNegotiability || "NEGOTIABLE",
          description: p.description || "",
          state: p.state || "Himachal Pradesh",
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
          floors: p.floors !== null ? String(p.floors) : "",
          parking: p.parking || "",
          roadConnectivity: p.roadConnectivity || "",
          roadWidth: p.roadWidth || "",
          waterAvailability: p.waterAvailability || "",
          electricityAvailability: p.electricityAvailability || "",
        });
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  async function saveChanges(nextStatus = undefined) {
    setSaving(true);
    setError("");
    setMessage("");
    try {
      const payload = {
        ...form,
        priceInr: Number(form.priceInr),
        landAreaValue: Number(form.landAreaValue),
        builtUpAreaValue: form.builtUpAreaValue ? Number(form.builtUpAreaValue) : null,
        bedrooms: form.bedrooms ? Number(form.bedrooms) : null,
        bathrooms: form.bathrooms ? Number(form.bathrooms) : null,
        floors: form.floors ? Number(form.floors) : null,
        ...(nextStatus ? { status: nextStatus } : {}),
      };

      const resp = await fetch(getClientApiUrl(`/api/properties/${id}`), {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await resp.json();
      if (!resp.ok || !json.success) {
        setError(json.error?.message || "Failed to save changes.");
        return;
      }
      setMessage(`Saved! Current listing status: ${json.data.status}.`);
      setListing((prev) => (prev ? { ...prev, status: json.data.status } : prev));
      router.refresh();
    } catch {
      setError("Network error while saving changes.");
    } finally {
      setSaving(false);
    }
  }

  const UNIT_MAP = {
    Bigha: "BIGHA",
    Biswa: "BISWA",
    Marla: "MARLA",
    Kanal: "KANAL",
    Acre: "ACRE",
    "Sq. Ft.": "SQ_FT",
    "Sq. M.": "SQ_M",
  };

  if (loading) {
    return <div className="p-4 rounded-3 border bg-white">Loading property editor...</div>;
  }

  if (!listing) {
    return (
      <div className="p-4 rounded-3 border bg-white">
        <div className="alert alert-danger small">{error || "Listing not found."}</div>
        <Link href="/dashboard/listings" className="him-btn-outline">Back to My Listings</Link>
      </div>
    );
  }

  const selectedCat =
    PROPERTY_CATEGORIES.find((c) => c.slug === form.categorySlug) || PROPERTY_CATEGORIES[0];

  return (
    <div className="p-4 rounded-3 border bg-white" style={{ borderColor: "var(--him-border)" }}>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4 pb-3 border-bottom" style={{ borderColor: "var(--him-border)" }}>
        <div>
          <Link href="/dashboard/listings" className="small text-decoration-none d-inline-flex align-items-center gap-1 mb-1" style={{ color: "var(--him-green-700)" }}>
            <ArrowLeft size={14} />
            <span>Back to My Listings</span>
          </Link>
          <div className="d-flex align-items-center gap-2">
            <h1 className="h4 him-font-display fw-semibold mb-0">Edit {listing.propertyCode}</h1>
            <StatusBadge status={listing.status} />
          </div>
        </div>
      </div>

      {error && <div className="alert alert-danger py-2 small">{error}</div>}
      {message && <div className="alert alert-success py-2 small">{message}</div>}

      <div className="row g-3">
        <div className="col-12">
          <label className="form-label small fw-semibold">Title</label>
          <input
            type="text"
            className="form-control him-input"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
        </div>

        <div className="col-md-4">
          <label className="form-label small fw-semibold">Category</label>
          <select
            className="form-select him-select"
            value={form.categorySlug}
            onChange={(e) => {
              const c = PROPERTY_CATEGORIES.find((x) => x.slug === e.target.value);
              setForm({
                ...form,
                categorySlug: e.target.value,
                subcategory: c?.subcategories?.[0] || "",
              });
            }}
          >
            {PROPERTY_CATEGORIES.map((c) => (
              <option key={c.slug} value={c.slug}>{c.name}</option>
            ))}
          </select>
        </div>

        <div className="col-md-4">
          <label className="form-label small fw-semibold">Subcategory</label>
          <select
            className="form-select him-select"
            value={form.subcategory}
            onChange={(e) => setForm({ ...form, subcategory: e.target.value })}
          >
            {selectedCat.subcategories.map((sub) => (
              <option key={sub} value={sub}>{sub}</option>
            ))}
          </select>
        </div>

        <div className="col-md-4">
          <label className="form-label small fw-semibold">Sale Price (INR)</label>
          <input
            type="number"
            className="form-control him-input him-tabular"
            value={form.priceInr}
            onChange={(e) => setForm({ ...form, priceInr: e.target.value })}
          />
        </div>

        <div className="col-md-3">
          <label className="form-label small fw-semibold">Land Area</label>
          <input
            type="number"
            step="0.01"
            className="form-control him-input him-tabular"
            value={form.landAreaValue}
            onChange={(e) => setForm({ ...form, landAreaValue: e.target.value })}
          />
        </div>

        <div className="col-md-3">
          <label className="form-label small fw-semibold">Unit</label>
          <select
            className="form-select him-select"
            value={form.landAreaUnit}
            onChange={(e) => setForm({ ...form, landAreaUnit: e.target.value })}
          >
            {AREA_UNITS.map((u) => (
              <option key={u.value} value={UNIT_MAP[u.value] || u.value}>{u.label}</option>
            ))}
          </select>
        </div>

        <div className="col-md-3">
          <label className="form-label small fw-semibold">Built-up Area (Sq.Ft)</label>
          <input
            type="number"
            className="form-control him-input"
            value={form.builtUpAreaValue}
            onChange={(e) => setForm({ ...form, builtUpAreaValue: e.target.value })}
          />
        </div>

        <div className="col-md-3">
          <label className="form-label small fw-semibold">Bedrooms</label>
          <input
            type="number"
            className="form-control him-input"
            value={form.bedrooms}
            onChange={(e) => setForm({ ...form, bedrooms: e.target.value })}
          />
        </div>

        <div className="col-md-4">
          <label className="form-label small fw-semibold">District</label>
          <input
            type="text"
            className="form-control him-input"
            value={form.district}
            onChange={(e) => setForm({ ...form, district: e.target.value })}
          />
        </div>

        <div className="col-md-4">
          <label className="form-label small fw-semibold">City</label>
          <input
            type="text"
            className="form-control him-input"
            value={form.city}
            onChange={(e) => setForm({ ...form, city: e.target.value })}
          />
        </div>

        <div className="col-md-4">
          <label className="form-label small fw-semibold">Locality</label>
          <input
            type="text"
            className="form-control him-input"
            value={form.locality}
            onChange={(e) => setForm({ ...form, locality: e.target.value })}
          />
        </div>

        <div className="col-12">
          <label className="form-label small fw-semibold">Description</label>
          <textarea
            rows={4}
            className="form-control him-input"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </div>

        <div className="col-12 d-flex flex-wrap gap-2 pt-3 border-top" style={{ borderColor: "var(--him-border)" }}>
          <button
            type="button"
            disabled={saving}
            onClick={() => saveChanges()}
            className="him-btn-outline"
          >
            <Save size={16} />
            <span>{saving ? "Saving..." : "Save Changes"}</span>
          </button>

          {(listing.status === "DRAFT" || listing.status === "REJECTED" || listing.status === "INACTIVE") && (
            <button
              type="button"
              disabled={saving}
              onClick={() => saveChanges("PENDING")}
              className="him-btn-primary"
            >
              <Send size={16} />
              <span>{listing.status === "REJECTED" ? "Resubmit for Review" : "Submit for Approval"}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
