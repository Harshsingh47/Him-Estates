"use client";

import { useEffect, useState } from "react";
import { getClientApiUrl } from "@/lib/api";

export default function AdminMessagesPage() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    fetch(getClientApiUrl("/api/admin/contact-messages"), { credentials: "include" })
      .then((r) => r.json())
      .then((json) => {
        if (!cancelled) setMessages(Array.isArray(json?.data) ? json.data : []);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function updateStatus(id, status) {
    await fetch(getClientApiUrl(`/api/admin/contact-messages/${id}`), {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, status } : m)));
  }

  return (
    <div className="d-flex flex-column gap-4">
      <div className="p-4 rounded-3 border bg-white" style={{ borderColor: "var(--him-border)" }}>
        <div className="him-eyebrow mb-1">Contact Form Submissions</div>
        <h1 className="h3 him-font-display fw-semibold mb-0">Contact Inbox</h1>
      </div>

      <div className="p-4 rounded-3 border bg-white" style={{ borderColor: "var(--him-border)" }}>
        {loading ? (
          <p className="small mb-0">Loading messages...</p>
        ) : messages.length === 0 ? (
          <p className="small mb-0 text-muted">No contact messages received yet.</p>
        ) : (
          <div className="d-flex flex-column gap-3">
            {messages.map((m) => (
              <div key={m.id} className="p-3 rounded-3 border" style={{ borderColor: "var(--him-border)" }}>
                <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                  <div>
                    <div className="fw-semibold">{m.subject}</div>
                    <div className="small text-muted">
                      {m.name} · {m.email} · {m.phone} · {new Date(m.createdAt).toLocaleString("en-IN")}
                    </div>
                  </div>
                  <select
                    className="form-select form-select-sm him-select"
                    style={{ width: "140px" }}
                    value={m.status}
                    onChange={(e) => updateStatus(m.id, e.target.value)}
                  >
                    <option value="NEW">NEW</option>
                    <option value="READ">READ</option>
                    <option value="REPLIED">REPLIED</option>
                    <option value="ARCHIVED">ARCHIVED</option>
                  </select>
                </div>
                <p className="small mb-0">{m.message}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
