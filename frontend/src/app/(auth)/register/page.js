"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { UserPlus, CheckCircle2 } from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";
import { getClientApiUrl } from "@/lib/api";
import BrandLogo from "@/components/common/BrandLogo";

const ROLE_OPTIONS = [
  { value: "OWNER", label: "Property Owner (List & Manage Your Property)" },
  { value: "AGENT", label: "Agent / Broker (Represent Multiple Listings)" },
  { value: "BUILDER", label: "Builder / Developer (Submit Projects & Properties)" },
];

export default function RegisterPage() {
  const router = useRouter();
  const { refreshUser } = useAuth();

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    role: "OWNER",
    companyName: "",
    password: "",
    confirmPassword: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [registeredInfo, setRegisteredInfo] = useState(null);

  function updateField(k, v) {
    setForm((prev) => ({ ...prev, [k]: v }));
    setError("");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (form.password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      const resp = await fetch(getClientApiUrl("/api/auth/register"), {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: form.fullName.trim(),
          email: form.email.trim(),
          phone: form.phone.replace(/\D/g, "").slice(-10),
          role: form.role,
          companyName: form.companyName.trim() || undefined,
          password: form.password,
        }),
      });
      const json = await resp.json();
      if (!resp.ok || !json.success) {
        setError(json.error?.message || "Unable to register account.");
        return;
      }

      await refreshUser();
      setRegisteredInfo(json.data);
    } catch {
      setError("Network error during registration. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="py-5 him-section-offwhite min-vh-100 d-flex align-items-center">
      <div className="container" style={{ maxWidth: "560px" }}>
        <div className="p-4 p-md-5 rounded-3 border bg-white shadow-sm" style={{ borderColor: "var(--him-border)" }}>
          <div className="text-center mb-4">
            <BrandLogo height={52} className="mb-3" />
            <div className="him-eyebrow justify-content-center mb-2">Seller & Partner Portal</div>
            <h1 className="h3 him-font-display fw-semibold mb-1">Create Seller Account</h1>
            <p className="small mb-0" style={{ color: "var(--him-text-muted)" }}>
              For Property Owners, Agents/Brokers, and Builders. Buyers can browse and enquire via WhatsApp without signing up.
            </p>
          </div>

          {registeredInfo ? (
            <div className="text-center py-2">
              <div
                className="rounded-circle d-inline-flex align-items-center justify-content-center mb-3"
                style={{
                  width: "56px",
                  height: "56px",
                  backgroundColor: "var(--him-green-50)",
                  color: "var(--him-green-700)",
                }}
              >
                <CheckCircle2 size={28} />
              </div>
              <h2 className="h4 him-font-display fw-semibold mb-2">
                Welcome, {registeredInfo.fullName}
              </h2>
              <p className="small mb-3" style={{ color: "var(--him-text-muted)" }}>
                Your account ({registeredInfo.role}) is active. Please check your inbox to verify{" "}
                <strong>{registeredInfo.email}</strong>.
              </p>

              {registeredInfo.devVerificationToken && (
                <div
                  className="p-3 rounded-2 border small text-start mb-3"
                  style={{ backgroundColor: "var(--him-gold-50)", borderColor: "rgba(192,149,70,0.4)" }}
                >
                  <div className="fw-semibold mb-1">Development Verification Link:</div>
                  <Link
                    href={`/verify-email?token=${registeredInfo.devVerificationToken}`}
                    className="text-decoration-underline"
                    style={{ color: "var(--him-green-800)" }}
                  >
                    Click here to verify your email
                  </Link>
                </div>
              )}

              <button
                type="button"
                onClick={() => router.push("/dashboard")}
                className="him-btn-primary w-100"
              >
                Go to Dashboard
              </button>
            </div>
          ) : (
            <>
              {error && (
                <div className="alert alert-danger py-2 small" role="alert">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="row g-3">
                <div className="col-12">
                  <label className="form-label small fw-semibold">Account Type *</label>
                  <select
                    className="form-select him-select"
                    value={form.role}
                    onChange={(e) => updateField("role", e.target.value)}
                  >
                    {ROLE_OPTIONS.map((r) => (
                      <option key={r.value} value={r.value}>
                        {r.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Full Name *</label>
                  <input
                    type="text"
                    required
                    className="form-control him-input"
                    placeholder="Your full name"
                    value={form.fullName}
                    onChange={(e) => updateField("fullName", e.target.value)}
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Mobile Number (10 digits)</label>
                  <input
                    type="tel"
                    className="form-control him-input"
                    placeholder="98XXXXXXXX"
                    value={form.phone}
                    onChange={(e) => updateField("phone", e.target.value)}
                  />
                </div>

                {(form.role === "AGENT" || form.role === "BUILDER") && (
                  <div className="col-12">
                    <label className="form-label small fw-semibold">
                      {form.role === "AGENT" ? "Agency / Brokerage Name" : "Builder / Developer Company Name"}
                    </label>
                    <input
                      type="text"
                      className="form-control him-input"
                      placeholder="Registered business name"
                      value={form.companyName}
                      onChange={(e) => updateField("companyName", e.target.value)}
                    />
                  </div>
                )}

                <div className="col-12">
                  <label className="form-label small fw-semibold">Email Address *</label>
                  <input
                    type="email"
                    required
                    className="form-control him-input"
                    placeholder="you@example.com"
                    value={form.email}
                    onChange={(e) => updateField("email", e.target.value)}
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Password *</label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    className="form-control him-input"
                    placeholder="Min. 8 characters"
                    value={form.password}
                    onChange={(e) => updateField("password", e.target.value)}
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Confirm Password *</label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    className="form-control him-input"
                    placeholder="Repeat password"
                    value={form.confirmPassword}
                    onChange={(e) => updateField("confirmPassword", e.target.value)}
                  />
                </div>

                <div className="col-12 pt-2">
                  <button type="submit" disabled={submitting} className="him-btn-primary w-100">
                    <UserPlus size={16} />
                    <span>{submitting ? "Creating Account..." : "Create Account"}</span>
                  </button>
                </div>
              </form>

              <div className="mt-4 pt-3 border-top text-center small" style={{ borderColor: "var(--him-border)" }}>
                <span style={{ color: "var(--him-text-muted)" }}>Already have an account? </span>
                <Link href="/login" className="fw-semibold text-decoration-none" style={{ color: "var(--him-green-700)" }}>
                  Sign In
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
