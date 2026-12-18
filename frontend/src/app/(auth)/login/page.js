"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { LogIn, Mail, Lock, ArrowRight } from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";
import { getClientApiUrl } from "@/lib/api";
import BrandLogo from "@/components/common/BrandLogo";

function LoginFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextUrl = searchParams.get("next") || "/dashboard";
  const { refreshUser } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const resp = await fetch(getClientApiUrl("/api/auth/login"), {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const json = await resp.json();
      if (!resp.ok || !json.success) {
        setError(json.error?.message || "Invalid email or password.");
        return;
      }

      await refreshUser();
      router.push(nextUrl);
      router.refresh();
    } catch {
      setError("Network error while signing in. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="p-4 p-md-5 rounded-3 border bg-white shadow-sm" style={{ borderColor: "var(--him-border)" }}>
      <div className="text-center mb-4">
        <BrandLogo height={54} className="mb-3" />
        <div className="him-eyebrow justify-content-center mb-2">Seller & Admin Portal</div>
        <h1 className="h3 him-font-display fw-semibold mb-1">Sign In to HimEstates</h1>
        <p className="small mb-0" style={{ color: "var(--him-text-muted)" }}>
          For property owners, agents, builders, and administrators. Buyers can explore listings and enquire on WhatsApp directly without an account.
        </p>
      </div>

      {error && (
        <div className="alert alert-danger py-2 small" role="alert">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="d-flex flex-column gap-3">
        <div>
          <label htmlFor="login-email" className="form-label small fw-semibold">
            Email Address
          </label>
          <div className="input-group">
            <span className="input-group-text bg-white" style={{ borderColor: "var(--him-border-strong)" }}>
              <Mail size={16} style={{ color: "var(--him-text-muted)" }} />
            </span>
            <input
              id="login-email"
              type="email"
              required
              className="form-control him-input border-start-0"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
        </div>

        <div>
          <div className="d-flex justify-content-between align-items-center mb-1">
            <label htmlFor="login-password" className="form-label small fw-semibold mb-0">
              Password
            </label>
            <Link
              href="/forgot-password"
              className="small text-decoration-none"
              style={{ color: "var(--him-green-700)" }}
            >
              Forgot password?
            </Link>
          </div>
          <div className="input-group">
            <span className="input-group-text bg-white" style={{ borderColor: "var(--him-border-strong)" }}>
              <Lock size={16} style={{ color: "var(--him-text-muted)" }} />
            </span>
            <input
              id="login-password"
              type="password"
              required
              className="form-control him-input border-start-0"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
        </div>

        <button type="submit" disabled={submitting} className="him-btn-primary w-100 mt-2">
          <LogIn size={16} />
          <span>{submitting ? "Signing In..." : "Sign In"}</span>
        </button>
      </form>

      <div className="mt-4 pt-3 border-top text-center small" style={{ borderColor: "var(--him-border)" }}>
        <span style={{ color: "var(--him-text-muted)" }}>New to HimEstates? </span>
        <Link href="/register" className="fw-semibold text-decoration-none" style={{ color: "var(--him-green-700)" }}>
          Create an account <ArrowRight size={14} />
        </Link>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <section className="py-5 him-section-offwhite min-vh-100 d-flex align-items-center">
      <div className="container" style={{ maxWidth: "480px" }}>
        <Suspense fallback={<div className="p-5 text-center bg-white rounded-3 border">Loading...</div>}>
          <LoginFormInner />
        </Suspense>
      </div>
    </section>
  );
}
