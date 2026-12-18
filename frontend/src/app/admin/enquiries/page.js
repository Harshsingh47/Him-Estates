"use client";

import { useCallback, useEffect, useState } from "react";
import { MessageSquare, Save } from "lucide-react";
import { getClientApiUrl } from "@/lib/api";

const ENQUIRY_STATUSES = [
  "NEW",
  "CONTACTED",
  "FOLLOW_UP",
  "QUALIFIED",
  "CLOSED",
  "NOT_INTERESTED",
];

export default function AdminEnquiriesPage() {
  const [enquiries, setEnquiries] = useState([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [feedback, setFeedback] = useState("");

  const reloadEnquiries = useCallback(async (status = "") => {
    setLoading(true);
    const qs = status ? `?status=${encodeURIComponent(status)}` : "";
    try {
      const resp = await fetch(getClientApiUrl(`/api/admin/enquiries${qs}`), {
        credentials: "include",
      });
      const json = await resp.json();
      setEnquiries(Array.isArray(json?.data) ? json.data : []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch(getClientApiUrl("/api/admin/enquiries"), { credentials: "include" })
      .then((r) => r.json())
      .then((json) => {
        if (!cancelled) setEnquiries(Array.isArray(json?.data) ? json.data : []);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function saveEnquiry(e) {
    e.preventDefault();
    if (!editing) return;
    setFeedback("");
    const resp = await fetch(getClientApiUrl(`/api/admin/enquiries/${editing.id}`), {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status: editing.status,
        adminNotes: editing.adminNotes || null,
        followUpDate: editing.followUpDate
          ? new Date(editing.followUpDate).toISOString()
          : null,
        eventType: editing.eventType || undefined,
      }),
    });
    const json = await resp.json();
    if (resp.ok && json.success) {
      setFeedback(`Updated enquiry ${editing.enquiryRef}.`);
      setEditing(null);
      await reloadEnquiries(statusFilter);
    }
  }

  return (
    <div className="d-flex flex-column gap-4">
      <div className="p-4 rounded-3 border bg-white d-flex flex-wrap justify-content-between align-items-center gap-3" style={{ borderColor: "var(--him-border)" }}>
        <div>
          <div className="him-eyebrow mb-1">Centralized Lead CRM</div>
          <h1 className="h3 him-font-display fw-semibold mb-0">Enquiry Management</h1>
        </div>
        <select
          className="form-select form-select-sm him-select"
          style={{ width: "200px" }}
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            reloadEnquiries(e.target.value);
          }}
        >
          <option value="">All Statuses</option>
          {ENQUIRY_STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      {feedback && <div className="alert alert-success py-2 small mb-0">{feedback}</div>}

      {editing && (
        <form onSubmit={saveEnquiry} className="p-4 rounded-3 border bg-white" style={{ borderColor: "var(--him-green-700)" }}>
          <h2 className="h6 fw-semibold mb-3">
            Manage Lead: {editing.enquiryRef} ({editing.property?.propertyCode})
          </h2>
          <div className="row g-3">
            <div className="col-md-4">
              <label className="form-label small fw-semibold">Enquiry Status</label>
              <select
                className="form-select form-select-sm him-select"
                value={editing.status}
                onChange={(e) => setEditing({ ...editing, status: e.target.value })}
              >
                {ENQUIRY_STATUSES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div className="col-md-4">
              <label className="form-label small fw-semibold">Log Pipeline Event</label>
              <select
                className="form-select form-select-sm him-select"
                value={editing.eventType || ""}
                onChange={(e) => setEditing({ ...editing, eventType: e.target.value })}
              >
                <option value="">No new event</option>
                <option value="LEAD_CONTACTED">LEAD_CONTACTED</option>
                <option value="LEAD_QUALIFIED">LEAD_QUALIFIED</option>
                <option value="DEAL_CLOSED">DEAL_CLOSED</option>
              </select>
            </div>
            <div className="col-md-4">
              <label className="form-label small fw-semibold">Follow-Up Date</label>
              <input
                type="date"
                className="form-control form-control-sm him-input"
                value={editing.followUpDate}
                onChange={(e) => setEditing({ ...editing, followUpDate: e.target.value })}
              />
            </div>
            <div className="col-12">
              <label className="form-label small fw-semibold">Internal Admin Notes</label>
              <textarea
                rows={2}
                className="form-control him-input"
                value={editing.adminNotes}
                onChange={(e) => setEditing({ ...editing, adminNotes: e.target.value })}
              />
            </div>
            <div className="col-12 d-flex gap-2">
              <button type="submit" className="him-btn-primary" style={{ padding: "0.45rem 1rem", fontSize: "0.85rem" }}>
                <Save size={14} />
                <span>Save Lead Update</span>
              </button>
              <button type="button" onClick={() => setEditing(null)} className="btn btn-sm btn-outline-secondary">
                Cancel
              </button>
            </div>
          </div>
        </form>
      )}

      <div className="p-4 rounded-3 border bg-white" style={{ borderColor: "var(--him-border)" }}>
        {loading ? (
          <p className="small mb-0">Loading enquiries...</p>
        ) : enquiries.length === 0 ? (
          <div className="text-center py-4 small text-muted">
            <MessageSquare size={24} className="mb-2" />
            <div>No WhatsApp enquiries recorded yet.</div>
          </div>
        ) : (
          <div className="d-flex flex-column gap-3">
            {enquiries.map((enq) => (
              <div key={enq.id} className="p-3 rounded-3 border" style={{ borderColor: "var(--him-border)" }}>
                <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-2">
                  <div>
                    <div className="d-flex flex-wrap align-items-center gap-2">
                      <span className="fw-bold small him-tabular" style={{ color: "var(--him-gold-700)" }}>
                        {enq.enquiryRef}
                      </span>
                      <span className="badge bg-success-subtle text-success border border-success-subtle">
                        {enq.status}
                      </span>
                      <span className="small text-muted">{enq.source}</span>
                    </div>
                    <div className="fw-semibold small mt-1">
                      {enq.property?.propertyCode} — {enq.property?.title} ({enq.property?.city}, {enq.property?.district})
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setEditing({
                        ...enq,
                        adminNotes: enq.adminNotes || "",
                        followUpDate: enq.followUpDate ? enq.followUpDate.slice(0, 10) : "",
                        eventType: "",
                      })
                    }
                    className="btn btn-sm btn-outline-primary"
                  >
                    Update Lead
                  </button>
                </div>

                <div className="small" style={{ color: "var(--him-text-muted)" }}>
                  Buyer: {enq.buyerName || "Guest Buyer"} · Phone: {enq.buyerPhone || "Via WhatsApp"} ·{" "}
                  Date: {new Date(enq.createdAt).toLocaleString("en-IN")} ·{" "}
                  Target: {enq.whatsappTarget} · WhatsApp Opened: {enq.whatsappOpenedAt ? "Yes" : "Not yet"}
                </div>
                {Array.isArray(enq.events) && enq.events.length > 0 && (
                  <div className="d-flex flex-wrap gap-2 mt-2">
                    {enq.events.map((ev) => (
                      <span
                        key={ev.id}
                        className="badge bg-light text-dark border fw-normal"
                        style={{ fontSize: "0.72rem" }}
                      >
                        {ev.eventType} · {new Date(ev.createdAt).toLocaleTimeString("en-IN")}
                      </span>
                    ))}
                  </div>
                )}
                {enq.adminNotes && (
                  <div className="small mt-1 p-2 rounded-2" style={{ backgroundColor: "var(--him-offwhite)" }}>
                    <strong>Admin Notes:</strong> {enq.adminNotes}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
