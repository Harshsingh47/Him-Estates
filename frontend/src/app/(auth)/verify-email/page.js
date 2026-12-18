"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, AlertCircle } from "lucide-react";
import { getClientApiUrl } from "@/lib/api";
import { useAuth } from "@/components/auth/AuthProvider";
import BrandLogo from "@/components/common/BrandLogo";

function VerifyEmailInner() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";
  const { refreshUser } = useAuth();
  const [status, setStatus] = useState(token ? "verifying" : "error");
  const [message, setMessage] = useState(
    token ? "Verifying your email address..." : "Verification token is missing."
  );

  useEffect(() => {
    if (!token) {
      return;
    }

    let cancelled = false;
    fetch(getClientApiUrl("/api/auth/verify-email"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    })
      .then((r) => r.json().then((j) => ({ ok: r.ok, json: j })))
      .then(({ ok, json }) => {
        if (cancelled) return;
        if (ok && json.success) {
          setStatus("success");
          setMessage(json.data?.message || "Email verified successfully.");
          refreshUser();
        } else {
          setStatus("error");
          setMessage(json.error?.message || "Invalid or expired verification link.");
        }
      })
      .catch(() => {
        if (!cancelled) {
          setStatus("error");
          setMessage("Network error while verifying your email.");
        }
      });

    return () => {
      cancelled = true;
    };
  }, [token, refreshUser]);

  return (
    <div className="p-4 p-md-5 rounded-3 border bg-white shadow-sm text-center" style={{ borderColor: "var(--him-border)" }}>
      <BrandLogo height={50} className="mb-3" />
      <h1 className="h3 him-font-display fw-semibold mb-3">Email Verification</h1>

      {status === "verifying" && (
        <p className="small mb-0" style={{ color: "var(--him-text-muted)" }}>{message}</p>
      )}
      {status === "success" && (
        <>
          <CheckCircle2 size={36} className="mb-3" style={{ color: "var(--him-green-700)" }} />
          <p className="small mb-4" style={{ color: "var(--him-text-primary)" }}>{message}</p>
          <Link href="/dashboard" className="him-btn-primary w-100">
            Continue to Dashboard
          </Link>
        </>
      )}
      {status === "error" && (
        <>
          <AlertCircle size={36} className="mb-3 text-danger" />
          <p className="small mb-4 text-danger">{message}</p>
          <Link href="/login" className="him-btn-outline w-100">
            Go to Sign In
          </Link>
        </>
      )}
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <section className="py-5 him-section-offwhite min-vh-100 d-flex align-items-center">
      <div className="container" style={{ maxWidth: "480px" }}>
        <Suspense fallback={<div className="p-5 text-center bg-white rounded-3 border">Loading...</div>}>
          <VerifyEmailInner />
        </Suspense>
      </div>
    </section>
  );
}
