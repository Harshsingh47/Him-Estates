"use client";

import { useState } from "react";
import { Send, CheckCircle2 } from "lucide-react";
import { getClientApiUrl } from "@/lib/api";

const INITIAL = {
  name: "",
  email: "",
  phone: "",
  subject: "Property Acquisition Enquiry",
  message: "",
};

export default function ContactForm() {
  const [form, setForm] = useState(INITIAL);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  function handleChange(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
    setServerError("");
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const copy = { ...prev };
      delete copy[field];
      return copy;
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const next = {};
    if (!form.name.trim()) next.name = "Please enter your name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = "Please enter a valid email address.";
    }
    if (!/^[6-9]\d{9}$/.test(form.phone.replace(/\D/g, "").slice(-10))) {
      next.phone = "Please enter a valid 10-digit phone number.";
    }
    if (form.message.trim().length < 15) {
      next.message = "Please share at least 15 characters about how we can help.";
    }

    if (Object.keys(next).length > 0) {
      setErrors(next);
      return;
    }

    setSubmitting(true);
    setServerError("");
    try {
      const resp = await fetch(getClientApiUrl("/api/contact"), {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          phone: form.phone.replace(/\D/g, "").slice(-10),
        }),
      });
      const json = await resp.json();
      if (!resp.ok || !json.success) {
        setServerError(json.error?.message || "Unable to submit message. Please try again.");
        return;
      }
      setSubmitted(true);
    } catch {
      setServerError("Network error while sending your message. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div className="p-4 p-md-5 rounded-3 border bg-white text-center" style={{ borderColor: "var(--him-border)" }} role="status">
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
        <h2 className="h4 him-font-display fw-semibold mb-2">Message Received</h2>
        <p className="small mb-4" style={{ color: "var(--him-text-muted)" }}>
          Thank you, <strong>{form.name}</strong>. Our HimEstates advisory desk has received your
          message and will respond via email or phone shortly.
        </p>
        <button
          type="button"
          className="him-btn-outline"
          onClick={() => {
            setForm(INITIAL);
            setSubmitted(false);
          }}
        >
          Send Another Message
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="p-4 p-md-5 rounded-3 border bg-white"
      style={{ borderColor: "var(--him-border)" }}
      noValidate
    >
      <h2 className="h4 him-font-display fw-semibold mb-1">Send Us a Message</h2>
      <p className="small mb-4" style={{ color: "var(--him-text-muted)" }}>
        Reach out for curated property recommendations, seller partnerships, or private site visits.
      </p>

      <div className="row g-3">
        <div className="col-md-6">
          <label className="form-label small fw-semibold">Full Name *</label>
          <input
            type="text"
            className="form-control him-input"
            placeholder="Your full name"
            value={form.name}
            onChange={(e) => handleChange("name", e.target.value)}
          />
          {errors.name && <div className="text-danger small mt-1">{errors.name}</div>}
        </div>

        <div className="col-md-6">
          <label className="form-label small fw-semibold">Phone Number *</label>
          <input
            type="tel"
            className="form-control him-input"
            placeholder="10-digit mobile number"
            value={form.phone}
            onChange={(e) => handleChange("phone", e.target.value)}
          />
          {errors.phone && <div className="text-danger small mt-1">{errors.phone}</div>}
        </div>

        <div className="col-md-6">
          <label className="form-label small fw-semibold">Email Address *</label>
          <input
            type="email"
            className="form-control him-input"
            placeholder="you@example.com"
            value={form.email}
            onChange={(e) => handleChange("email", e.target.value)}
          />
          {errors.email && <div className="text-danger small mt-1">{errors.email}</div>}
        </div>

        <div className="col-md-6">
          <label className="form-label small fw-semibold">Subject</label>
          <select
            className="form-select him-select"
            value={form.subject}
            onChange={(e) => handleChange("subject", e.target.value)}
          >
            <option value="Property Acquisition Enquiry">Property Acquisition Enquiry</option>
            <option value="List Property with HimEstates">List Property with HimEstates</option>
            <option value="Hospitality & Investment Advisory">Hospitality & Investment Advisory</option>
            <option value="General Support">General Support</option>
          </select>
        </div>

        <div className="col-12">
          <label className="form-label small fw-semibold">Message *</label>
          <textarea
            rows={4}
            className="form-control him-input"
            placeholder="Share your preferred location, budget, or listing enquiry..."
            value={form.message}
            onChange={(e) => handleChange("message", e.target.value)}
          />
          {errors.message && <div className="text-danger small mt-1">{errors.message}</div>}
        </div>

        {serverError && (
          <div className="col-12">
            <div className="alert alert-danger py-2 small mb-0" role="alert">
              {serverError}
            </div>
          </div>
        )}

        <div className="col-12 pt-2">
          <button type="submit" disabled={submitting} className="him-btn-primary">
            <Send size={16} />
            <span>{submitting ? "Sending..." : "Submit Enquiry"}</span>
          </button>
        </div>
      </div>
    </form>
  );
}
