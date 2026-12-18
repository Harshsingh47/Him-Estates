"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { KeyRound, CheckCircle2 } from "lucide-react";
import { getClientApiUrl } from "@/lib/api";
import BrandLogo from "@/components/common/BrandLogo";

function ResetPasswordInner() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!token) {
      setError("Reset token is missing from the URL.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      const resp = await fetch(getClientApiUrl("/api/auth/reset-password"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const json = await resp.json();
      if (!resp.ok || !json.success) {
        setError(json.error?.message || "Unable to reset password.");
        return;
      }
      setDone(true);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="p-4 p-md-5 rounded-3 border bg-white shadow-sm" style={{ borderColor: "var(--him-border)" }}>
      <div className="text-center mb-4">
        <BrandLogo height={50} className="mb-3" />
        <h1 className="h3 him-font-display fw-semibold mb-1">Set New Password</h1>
      </div>

      {done ? (
        <div className="text-center">
          <CheckCircle2 size={36} className="mb-3" style={{ color: "var(--him-green-700)" }} />
          <p className="small mb-4" style={{ color: "var(--him-text-muted)" }}>
            Your password has been updated successfully. Please sign in with your new credentials.
          </p>
          <Link href="/login" className="him-btn-primary w-100">
            Proceed to Sign In
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="d-flex flex-column gap-3">
          {error && <div className="alert alert-danger py-2 small">{error}</div>}
          <div>
            <label className="form-label small fw-semibold">New Password</label>
            <input
              type="password"
              required
              minLength={8}
              className="form-control him-input"
              placeholder="Min. 8 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <div>
            <label className="form-label small fw-semibold">Confirm New Password</label>
            <input
              type="password"
              required
              minLength={8}
              className="form-control him-input"
              placeholder="Repeat new password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
            />
          </div>
          <button type="submit" disabled={submitting} className="him-btn-primary w-100 mt-1">
            <KeyRound size={16} />
            <span>{submitting ? "Updating..." : "Update Password"}</span>
          </button>
        </form>
      )}
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <section className="py-5 him-section-offwhite min-vh-100 d-flex align-items-center">
      <div className="container" style={{ maxWidth: "480px" }}>
        <Suspense fallback={<div className="p-5 text-center bg-white rounded-3 border">Loading...</div>}>
          <ResetPasswordInner />
        </Suspense>
      </div>
    </section>
  );
}
