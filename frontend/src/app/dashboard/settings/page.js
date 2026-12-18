"use client";

import { useState } from "react";
import Link from "next/link";
import { ShieldCheck, Mail, Smartphone, KeyRound } from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";
import { getClientApiUrl } from "@/lib/api";

export default function AccountSettingsPage() {
  const { user, refreshUser } = useAuth();

  // Email verification resend
  const [emailMsg, setEmailMsg] = useState("");
  const [devVerifyToken, setDevVerifyToken] = useState("");

  // Mobile OTP
  const [phone, setPhone] = useState(user?.phone || "");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [devOtpCode, setDevOtpCode] = useState("");
  const [otpMsg, setOtpMsg] = useState("");
  const [otpErr, setOtpErr] = useState("");

  // Password change
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [pwdMsg, setPwdMsg] = useState("");
  const [pwdErr, setPwdErr] = useState("");

  async function handleResendEmail() {
    setEmailMsg("");
    const resp = await fetch(getClientApiUrl("/api/auth/resend-verification"), {
      method: "POST",
      credentials: "include",
    });
    const json = await resp.json();
    if (resp.ok && json.success) {
      setEmailMsg(json.data?.message || "Verification email sent.");
      if (json.data?.devVerificationToken) setDevVerifyToken(json.data.devVerificationToken);
    }
  }

  async function handleSendOtp(e) {
    e.preventDefault();
    setOtpMsg("");
    setOtpErr("");
    const resp = await fetch(getClientApiUrl("/api/auth/otp/send"), {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone: phone.replace(/\D/g, "").slice(-10) }),
    });
    const json = await resp.json();
    if (!resp.ok || !json.success) {
      setOtpErr(json.error?.message || "Unable to send OTP.");
      return;
    }
    setOtpSent(true);
    setOtpMsg(`OTP dispatched to ${json.data.phone}.`);
    if (json.data?.devOtpPreview) setDevOtpCode(json.data.devOtpPreview);
  }

  async function handleVerifyOtp(e) {
    e.preventDefault();
    setOtpMsg("");
    setOtpErr("");
    const resp = await fetch(getClientApiUrl("/api/auth/otp/verify"), {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        phone: phone.replace(/\D/g, "").slice(-10),
        otp: otp.trim(),
      }),
    });
    const json = await resp.json();
    if (!resp.ok || !json.success) {
      setOtpErr(json.error?.message || "OTP verification failed.");
      return;
    }
    setOtpSent(false);
    setDevOtpCode("");
    setOtpMsg("Mobile number verified successfully.");
    await refreshUser();
  }

  async function handleChangePassword(e) {
    e.preventDefault();
    setPwdMsg("");
    setPwdErr("");
    const resp = await fetch(getClientApiUrl("/api/users/password"), {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    const json = await resp.json();
    if (!resp.ok || !json.success) {
      setPwdErr(json.error?.message || "Unable to update password.");
      return;
    }
    setCurrentPassword("");
    setNewPassword("");
    setPwdMsg("Password changed successfully.");
  }

  return (
    <div className="d-flex flex-column gap-4">
      {/* Email Verification */}
      <div className="p-4 rounded-3 border bg-white" style={{ borderColor: "var(--him-border)" }}>
        <div className="d-flex align-items-center justify-content-between gap-2 mb-2">
          <h2 className="h5 him-font-display fw-semibold mb-0 d-flex align-items-center gap-2">
            <Mail size={18} style={{ color: "var(--him-green-700)" }} />
            <span>Email Verification</span>
          </h2>
          {user?.emailVerifiedAt ? (
            <span className="badge bg-success-subtle text-success border border-success-subtle">
              <ShieldCheck size={13} className="me-1" />
              Verified
            </span>
          ) : (
            <span className="badge bg-warning-subtle text-dark border border-warning-subtle">
              Unverified
            </span>
          )}
        </div>
        <p className="small mb-3" style={{ color: "var(--him-text-muted)" }}>
          Registered email: <strong className="text-dark">{user?.email}</strong>
        </p>

        {!user?.emailVerifiedAt && (
          <button type="button" onClick={handleResendEmail} className="him-btn-outline">
            Resend Verification Email
          </button>
        )}
        {emailMsg && <div className="alert alert-info py-2 small mt-3 mb-0">{emailMsg}</div>}
        {devVerifyToken && (
          <div className="mt-2 small">
            Dev Link:{" "}
            <Link href={`/verify-email?token=${devVerifyToken}`} className="text-decoration-underline">
              Verify Email Now
            </Link>
          </div>
        )}
      </div>

      {/* Mobile OTP Verification */}
      <div className="p-4 rounded-3 border bg-white" style={{ borderColor: "var(--him-border)" }}>
        <div className="d-flex align-items-center justify-content-between gap-2 mb-2">
          <h2 className="h5 him-font-display fw-semibold mb-0 d-flex align-items-center gap-2">
            <Smartphone size={18} style={{ color: "var(--him-green-700)" }} />
            <span>Mobile OTP Verification</span>
          </h2>
          {user?.phoneVerifiedAt ? (
            <span className="badge bg-success-subtle text-success border border-success-subtle">
              <ShieldCheck size={13} className="me-1" />
              Verified ({user.phone})
            </span>
          ) : (
            <span className="badge bg-warning-subtle text-dark border border-warning-subtle">
              Unverified
            </span>
          )}
        </div>

        {otpMsg && <div className="alert alert-success py-2 small">{otpMsg}</div>}
        {otpErr && <div className="alert alert-danger py-2 small">{otpErr}</div>}

        <form onSubmit={handleSendOtp} className="row g-2 align-items-end mb-3">
          <div className="col-sm-6">
            <label className="form-label small fw-semibold">10-Digit Mobile Number</label>
            <input
              type="tel"
              className="form-control him-input him-tabular"
              placeholder="98XXXXXXXX"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>
          <div className="col-sm-auto">
            <button type="submit" className="him-btn-outline">
              {otpSent ? "Resend OTP" : "Send OTP"}
            </button>
          </div>
        </form>

        {otpSent && (
          <form onSubmit={handleVerifyOtp} className="row g-2 align-items-end">
            <div className="col-sm-6">
              <label className="form-label small fw-semibold">Enter 6-Digit OTP</label>
              <input
                type="text"
                maxLength={6}
                className="form-control him-input him-tabular"
                placeholder="123456"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
              />
            </div>
            <div className="col-sm-auto">
              <button type="submit" className="him-btn-primary">Verify OTP</button>
            </div>
            {devOtpCode && (
              <div className="col-12 small mt-2" style={{ color: "var(--him-gold-700)" }}>
                Dev Mode OTP Preview: <strong className="him-tabular">{devOtpCode}</strong>
              </div>
            )}
          </form>
        )}
      </div>

      {/* Change Password */}
      <div className="p-4 rounded-3 border bg-white" style={{ borderColor: "var(--him-border)" }}>
        <h2 className="h5 him-font-display fw-semibold mb-3 d-flex align-items-center gap-2">
          <KeyRound size={18} style={{ color: "var(--him-green-700)" }} />
          <span>Change Password</span>
        </h2>

        {pwdMsg && <div className="alert alert-success py-2 small">{pwdMsg}</div>}
        {pwdErr && <div className="alert alert-danger py-2 small">{pwdErr}</div>}

        <form onSubmit={handleChangePassword} className="row g-3">
          <div className="col-md-6">
            <label className="form-label small fw-semibold">Current Password</label>
            <input
              type="password"
              required
              className="form-control him-input"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
            />
          </div>
          <div className="col-md-6">
            <label className="form-label small fw-semibold">New Password (min. 8 chars)</label>
            <input
              type="password"
              required
              minLength={8}
              className="form-control him-input"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
          </div>
          <div className="col-12">
            <button type="submit" className="him-btn-primary">
              Update Password
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
