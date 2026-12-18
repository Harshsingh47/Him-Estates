"use client";

import { useState } from "react";
import Link from "next/link";
import { Mail, ArrowLeft } from "lucide-react";
import { getClientApiUrl } from "@/lib/api";
import BrandLogo from "@/components/common/BrandLogo";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const resp = await fetch(getClientApiUrl("/api/auth/forgot-password"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const json = await resp.json();
      if (!resp.ok || !json.success) {
        setError(json.error?.message || "Unable to process request.");
        return;
      }
      setResult(json.data);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="py-5 him-section-offwhite min-vh-100 d-flex align-items-center">
      <div className="container" style={{ maxWidth: "480px" }}>
        <div className="p-4 p-md-5 rounded-3 border bg-white shadow-sm" style={{ borderColor: "var(--him-border)" }}>
          <div className="text-center mb-4">
            <BrandLogo height={50} className="mb-3" />
            <h1 className="h3 him-font-display fw-semibold mb-1">Forgot Password</h1>
            <p className="small mb-0" style={{ color: "var(--him-text-muted)" }}>
              Enter your registered email address to receive a password reset link.
            </p>
          </div>

          {error && <div className="alert alert-danger py-2 small">{error}</div>}

          {result ? (
            <div className="text-center">
              <div className="alert alert-success small text-start">{result.message}</div>
              {result.devResetToken && (
                <div
                  className="p-3 rounded-2 border small text-start mb-3"
                  style={{ backgroundColor: "var(--him-gold-50)", borderColor: "rgba(192,149,70,0.4)" }}
                >
                  <div className="fw-semibold mb-1">Development Reset Link:</div>
                  <Link
                    href={`/reset-password?token=${result.devResetToken}`}
                    className="text-decoration-underline"
                    style={{ color: "var(--him-green-800)" }}
                  >
                    Open Reset Password Form
                  </Link>
                </div>
              )}
              <Link href="/login" className="him-btn-outline w-100">
                <ArrowLeft size={16} />
                <span>Back to Sign In</span>
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="d-flex flex-column gap-3">
              <div>
                <label className="form-label small fw-semibold">Email Address</label>
                <input
                  type="email"
                  required
                  className="form-control him-input"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <button type="submit" disabled={submitting} className="him-btn-primary w-100">
                <Mail size={16} />
                <span>{submitting ? "Sending Link..." : "Send Reset Link"}</span>
              </button>

              <div className="text-center mt-2">
                <Link href="/login" className="small text-decoration-none" style={{ color: "var(--him-text-muted)" }}>
                  Back to Sign In
                </Link>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
