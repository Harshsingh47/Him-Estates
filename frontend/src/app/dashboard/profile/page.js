"use client";

import { useState } from "react";
import { Save } from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";
import { getClientApiUrl } from "@/lib/api";

export default function ProfileSettingsPage() {
  const { user, refreshUser } = useAuth();

  const [form, setForm] = useState({
    fullName: user?.profile?.fullName || "",
    city: user?.profile?.city || "",
    state: user?.profile?.state || "Himachal Pradesh",
    bio: user?.profile?.bio || "",
    whatsappOptIn: user?.profile?.whatsappOptIn ?? true,
    // Agent fields
    agencyName: user?.agentProfile?.agencyName || "",
    reraNumber: user?.agentProfile?.reraNumber || "",
    experienceYears: user?.agentProfile?.experienceYears ?? "",
    officeAddress: user?.agentProfile?.officeAddress || "",
    // Builder fields
    companyName: user?.builderProfile?.companyName || "",
    registrationNumber: user?.builderProfile?.registrationNumber || "",
    websiteUrl: user?.builderProfile?.websiteUrl || "",
    headquartersAddress: user?.builderProfile?.headquartersAddress || "",
  });

  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    setStatusMsg("");
    setErrorMsg("");

    try {
      const profResp = await fetch(getClientApiUrl("/api/users/profile"), {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: form.fullName,
          city: form.city,
          state: form.state,
          bio: form.bio,
          whatsappOptIn: form.whatsappOptIn,
        }),
      });
      const profJson = await profResp.json();
      if (!profResp.ok || !profJson.success) {
        throw new Error(profJson.error?.message || "Failed to update profile.");
      }

      if (user?.role === "AGENT" && form.agencyName.trim()) {
        const agResp = await fetch(getClientApiUrl("/api/agents/me"), {
          method: "PUT",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            agencyName: form.agencyName.trim(),
            reraNumber: form.reraNumber.trim() || null,
            experienceYears: form.experienceYears ? Number(form.experienceYears) : null,
            officeAddress: form.officeAddress.trim() || null,
          }),
        });
        if (!agResp.ok) throw new Error("Failed to save agent profile.");
      }

      if (user?.role === "BUILDER" && form.companyName.trim()) {
        const bResp = await fetch(getClientApiUrl("/api/builders/me"), {
          method: "PUT",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            companyName: form.companyName.trim(),
            registrationNumber: form.registrationNumber.trim() || null,
            websiteUrl: form.websiteUrl.trim() || null,
            headquartersAddress: form.headquartersAddress.trim() || null,
          }),
        });
        if (!bResp.ok) throw new Error("Failed to save builder profile.");
      }

      await refreshUser();
      setStatusMsg("Profile settings saved successfully.");
    } catch (err) {
      setErrorMsg(err?.message || "Unable to save profile.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="p-4 rounded-3 border bg-white" style={{ borderColor: "var(--him-border)" }}>
      <div className="him-eyebrow mb-1">Personal & Business Profile</div>
      <h1 className="h3 him-font-display fw-semibold mb-4">Profile Settings</h1>

      {statusMsg && <div className="alert alert-success py-2 small">{statusMsg}</div>}
      {errorMsg && <div className="alert alert-danger py-2 small">{errorMsg}</div>}

      <form onSubmit={handleSave} className="row g-3">
        <div className="col-md-6">
          <label className="form-label small fw-semibold">Full Name</label>
          <input
            type="text"
            required
            className="form-control him-input"
            value={form.fullName}
            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
          />
        </div>

        <div className="col-md-3">
          <label className="form-label small fw-semibold">City</label>
          <input
            type="text"
            className="form-control him-input"
            value={form.city}
            onChange={(e) => setForm({ ...form, city: e.target.value })}
          />
        </div>

        <div className="col-md-3">
          <label className="form-label small fw-semibold">State</label>
          <input
            type="text"
            className="form-control him-input"
            value={form.state}
            onChange={(e) => setForm({ ...form, state: e.target.value })}
          />
        </div>

        <div className="col-12">
          <label className="form-label small fw-semibold">Bio / Advisory Overview</label>
          <textarea
            rows={3}
            className="form-control him-input"
            value={form.bio}
            onChange={(e) => setForm({ ...form, bio: e.target.value })}
          />
        </div>

        {user?.role === "AGENT" && (
          <>
            <div className="col-12 pt-3 border-top" style={{ borderColor: "var(--him-border)" }}>
              <h2 className="h6 fw-semibold mb-0" style={{ color: "var(--him-green-700)" }}>
                Agent / Broker Profile
              </h2>
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold">Agency Name</label>
              <input
                type="text"
                className="form-control him-input"
                value={form.agencyName}
                onChange={(e) => setForm({ ...form, agencyName: e.target.value })}
              />
            </div>
            <div className="col-md-3">
              <label className="form-label small fw-semibold">RERA Number</label>
              <input
                type="text"
                className="form-control him-input"
                value={form.reraNumber}
                onChange={(e) => setForm({ ...form, reraNumber: e.target.value })}
              />
            </div>
            <div className="col-md-3">
              <label className="form-label small fw-semibold">Experience (Years)</label>
              <input
                type="number"
                className="form-control him-input"
                value={form.experienceYears}
                onChange={(e) => setForm({ ...form, experienceYears: e.target.value })}
              />
            </div>
            <div className="col-12">
              <label className="form-label small fw-semibold">Office Address</label>
              <input
                type="text"
                className="form-control him-input"
                value={form.officeAddress}
                onChange={(e) => setForm({ ...form, officeAddress: e.target.value })}
              />
            </div>
          </>
        )}

        {user?.role === "BUILDER" && (
          <>
            <div className="col-12 pt-3 border-top" style={{ borderColor: "var(--him-border)" }}>
              <h2 className="h6 fw-semibold mb-0" style={{ color: "var(--him-green-700)" }}>
                Builder / Developer Business Profile
              </h2>
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold">Company Name</label>
              <input
                type="text"
                className="form-control him-input"
                value={form.companyName}
                onChange={(e) => setForm({ ...form, companyName: e.target.value })}
              />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold">Registration / CIN</label>
              <input
                type="text"
                className="form-control him-input"
                value={form.registrationNumber}
                onChange={(e) => setForm({ ...form, registrationNumber: e.target.value })}
              />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold">Website URL</label>
              <input
                type="url"
                className="form-control him-input"
                value={form.websiteUrl}
                onChange={(e) => setForm({ ...form, websiteUrl: e.target.value })}
              />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold">Headquarters Address</label>
              <input
                type="text"
                className="form-control him-input"
                value={form.headquartersAddress}
                onChange={(e) => setForm({ ...form, headquartersAddress: e.target.value })}
              />
            </div>
          </>
        )}

        <div className="col-12 pt-2">
          <button type="submit" disabled={saving} className="him-btn-primary">
            <Save size={16} />
            <span>{saving ? "Saving..." : "Save Profile Settings"}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
