"use client";

import { useEffect, useState } from "react";
import { Save, MessageCircle } from "lucide-react";
import { getClientApiUrl } from "@/lib/api";

export default function AdminSettingsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  const [form, setForm] = useState({
    siteName: "HimEstates",
    tagline: "REAL ESTATE · PROPERTY · INVESTMENTS · INTERIOR",
    whatsappNumber: "",
    whatsappDisplay: "",
    supportEmail: "",
    supportPhone: "",
    officeAddress: "",
    officeHours: "",
    instagram: "",
    facebook: "",
    linkedin: "",
    youtube: "",
    heroTitle: "",
    heroSubtitle: "",
    seoTitle: "",
    seoDescription: "",
    footerCopyright: "",
  });

  useEffect(() => {
    let cancelled = false;
    fetch(getClientApiUrl("/api/admin/settings"), { credentials: "include" })
      .then((r) => r.json())
      .then((json) => {
        if (cancelled || !json?.success || !json.data) return;
        const s = json.data;
        const banner = Array.isArray(s.homepageBannersJson) ? s.homepageBannersJson[0] || {} : {};
        const social = s.socialLinksJson || {};
        const seo = s.seoDefaultsJson || {};
        const footer = s.footerContentJson || {};

        setForm({
          siteName: s.siteName || "HimEstates",
          tagline: s.tagline || "",
          whatsappNumber: s.whatsappNumber || "",
          whatsappDisplay: s.whatsappDisplay || "",
          supportEmail: s.supportEmail || "",
          supportPhone: s.supportPhone || "",
          officeAddress: s.officeAddress || "",
          officeHours: s.officeHours || "",
          instagram: social.instagram || "",
          facebook: social.facebook || "",
          linkedin: social.linkedin || "",
          youtube: social.youtube || "",
          heroTitle: banner.title || "",
          heroSubtitle: banner.subtitle || "",
          seoTitle: seo.title || "",
          seoDescription: seo.description || "",
          footerCopyright: footer.copyright || "",
        });
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    setMsg("");
    setErr("");
    try {
      const payload = {
        siteName: form.siteName.trim(),
        tagline: form.tagline.trim(),
        whatsappNumber: form.whatsappNumber.replace(/[^\d]/g, ""),
        whatsappDisplay: form.whatsappDisplay.trim(),
        supportEmail: form.supportEmail.trim(),
        supportPhone: form.supportPhone.trim(),
        officeAddress: form.officeAddress.trim(),
        officeHours: form.officeHours.trim(),
        socialLinksJson: {
          instagram: form.instagram.trim(),
          facebook: form.facebook.trim(),
          linkedin: form.linkedin.trim(),
          youtube: form.youtube.trim(),
        },
        homepageBannersJson: [
          {
            id: "hero-default",
            title: form.heroTitle.trim(),
            subtitle: form.heroSubtitle.trim(),
            imageUrl: "/images/hero-himalayas.jpg",
            isActive: true,
          },
        ],
        seoDefaultsJson: {
          title: form.seoTitle.trim(),
          description: form.seoDescription.trim(),
        },
        footerContentJson: {
          copyright: form.footerCopyright.trim(),
        },
      };

      const resp = await fetch(getClientApiUrl("/api/admin/settings"), {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await resp.json();
      if (!resp.ok || !json.success) {
        setErr(json.error?.message || "Failed to update settings.");
        return;
      }
      setMsg("Website settings and centralized WhatsApp configuration updated.");
    } catch {
      setErr("Network error while updating settings.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <div className="p-4 rounded-3 border bg-white">Loading website settings...</div>;

  return (
    <form onSubmit={handleSave} className="d-flex flex-column gap-4">
      <div className="p-4 rounded-3 border bg-white" style={{ borderColor: "var(--him-border)" }}>
        <div className="him-eyebrow mb-1">Global Platform Configuration</div>
        <h1 className="h3 him-font-display fw-semibold mb-0">Website & WhatsApp Settings</h1>
      </div>

      {msg && <div className="alert alert-success py-2 small mb-0">{msg}</div>}
      {err && <div className="alert alert-danger py-2 small mb-0">{err}</div>}

      {/* Centralized WhatsApp & Contact */}
      <div className="p-4 rounded-3 border bg-white" style={{ borderColor: "var(--him-border)" }}>
        <h2 className="h5 him-font-display fw-semibold mb-3 d-flex align-items-center gap-2">
          <MessageCircle size={18} style={{ color: "var(--him-green-700)" }} />
          <span>Official WhatsApp & Contact Details</span>
        </h2>
        <div className="row g-3">
          <div className="col-md-6">
            <label className="form-label small fw-semibold">Official Business WhatsApp (digits with country code) *</label>
            <input
              type="text"
              required
              className="form-control him-input him-tabular"
              value={form.whatsappNumber}
              onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
            />
          </div>
          <div className="col-md-6">
            <label className="form-label small fw-semibold">WhatsApp Display Label *</label>
            <input
              type="text"
              required
              className="form-control him-input"
              value={form.whatsappDisplay}
              onChange={(e) => setForm({ ...form, whatsappDisplay: e.target.value })}
            />
          </div>
          <div className="col-md-6">
            <label className="form-label small fw-semibold">Official Support Email *</label>
            <input
              type="email"
              required
              className="form-control him-input"
              value={form.supportEmail}
              onChange={(e) => setForm({ ...form, supportEmail: e.target.value })}
            />
          </div>
          <div className="col-md-6">
            <label className="form-label small fw-semibold">Official Support Phone *</label>
            <input
              type="text"
              required
              className="form-control him-input"
              value={form.supportPhone}
              onChange={(e) => setForm({ ...form, supportPhone: e.target.value })}
            />
          </div>
          <div className="col-md-8">
            <label className="form-label small fw-semibold">Office Address *</label>
            <input
              type="text"
              required
              className="form-control him-input"
              value={form.officeAddress}
              onChange={(e) => setForm({ ...form, officeAddress: e.target.value })}
            />
          </div>
          <div className="col-md-4">
            <label className="form-label small fw-semibold">Advisory Hours</label>
            <input
              type="text"
              className="form-control him-input"
              value={form.officeHours}
              onChange={(e) => setForm({ ...form, officeHours: e.target.value })}
            />
          </div>
        </div>
      </div>

      {/* Banners, Socials, SEO & Footer */}
      <div className="p-4 rounded-3 border bg-white" style={{ borderColor: "var(--him-border)" }}>
        <h2 className="h5 him-font-display fw-semibold mb-3">Homepage Banner, Socials, SEO & Footer</h2>
        <div className="row g-3">
          <div className="col-12">
            <label className="form-label small fw-semibold">Homepage Hero Heading</label>
            <input type="text" className="form-control him-input" value={form.heroTitle} onChange={(e) => setForm({ ...form, heroTitle: e.target.value })} />
          </div>
          <div className="col-12">
            <label className="form-label small fw-semibold">Homepage Hero Subtitle</label>
            <textarea rows={2} className="form-control him-input" value={form.heroSubtitle} onChange={(e) => setForm({ ...form, heroSubtitle: e.target.value })} />
          </div>
          <div className="col-md-6">
            <label className="form-label small fw-semibold">Instagram URL</label>
            <input type="text" className="form-control him-input" value={form.instagram} onChange={(e) => setForm({ ...form, instagram: e.target.value })} />
          </div>
          <div className="col-md-6">
            <label className="form-label small fw-semibold">Facebook URL</label>
            <input type="text" className="form-control him-input" value={form.facebook} onChange={(e) => setForm({ ...form, facebook: e.target.value })} />
          </div>
          <div className="col-md-6">
            <label className="form-label small fw-semibold">LinkedIn URL</label>
            <input type="text" className="form-control him-input" value={form.linkedin} onChange={(e) => setForm({ ...form, linkedin: e.target.value })} />
          </div>
          <div className="col-md-6">
            <label className="form-label small fw-semibold">YouTube URL</label>
            <input type="text" className="form-control him-input" value={form.youtube} onChange={(e) => setForm({ ...form, youtube: e.target.value })} />
          </div>
          <div className="col-md-6">
            <label className="form-label small fw-semibold">SEO Default Title</label>
            <input type="text" className="form-control him-input" value={form.seoTitle} onChange={(e) => setForm({ ...form, seoTitle: e.target.value })} />
          </div>
          <div className="col-md-6">
            <label className="form-label small fw-semibold">Footer Notice</label>
            <input type="text" className="form-control him-input" value={form.footerCopyright} onChange={(e) => setForm({ ...form, footerCopyright: e.target.value })} />
          </div>
          <div className="col-12">
            <label className="form-label small fw-semibold">SEO Default Description</label>
            <textarea rows={2} className="form-control him-input" value={form.seoDescription} onChange={(e) => setForm({ ...form, seoDescription: e.target.value })} />
          </div>
          <div className="col-12 pt-2">
            <button type="submit" disabled={saving} className="him-btn-primary">
              <Save size={16} />
              <span>{saving ? "Saving..." : "Save Website Settings"}</span>
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}
