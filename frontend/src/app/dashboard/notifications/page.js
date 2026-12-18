"use client";

import { useCallback, useEffect, useState } from "react";
import { Bell, CheckCheck } from "lucide-react";
import { getClientApiUrl } from "@/lib/api";

export default function NotificationsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadNotifications = useCallback(async () => {
    setLoading(true);
    try {
      const resp = await fetch(getClientApiUrl("/api/users/notifications"), {
        credentials: "include",
      });
      const json = await resp.json();
      setItems(Array.isArray(json?.data) ? json.data : []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch(getClientApiUrl("/api/users/notifications"), { credentials: "include" })
      .then((r) => r.json())
      .then((json) => {
        if (!cancelled) setItems(Array.isArray(json?.data) ? json.data : []);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function markRead(id = null) {
    await fetch(getClientApiUrl("/api/users/notifications"), {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(id ? { id } : {}),
    });
    await loadNotifications();
  }

  return (
    <div className="d-flex flex-column gap-4">
      <div className="p-4 rounded-3 border bg-white d-flex flex-wrap justify-content-between align-items-center gap-2" style={{ borderColor: "var(--him-border)" }}>
        <div>
          <div className="him-eyebrow mb-1">Activity Feed</div>
          <h1 className="h3 him-font-display fw-semibold mb-0">Notifications</h1>
        </div>
        <button
          type="button"
          onClick={() => markRead(null)}
          className="btn btn-sm btn-outline-secondary d-inline-flex align-items-center gap-1"
        >
          <CheckCheck size={15} />
          <span>Mark All Read</span>
        </button>
      </div>

      <div className="p-4 rounded-3 border bg-white" style={{ borderColor: "var(--him-border)" }}>
        {loading ? (
          <p className="small mb-0" style={{ color: "var(--him-text-muted)" }}>Loading notifications...</p>
        ) : items.length === 0 ? (
          <p className="small mb-0" style={{ color: "var(--him-text-muted)" }}>
            You have no notifications right now.
          </p>
        ) : (
          <div className="d-flex flex-column gap-3">
            {items.map((n) => (
              <div
                key={n.id}
                className="p-3 rounded-3 border d-flex justify-content-between align-items-start gap-3"
                style={{
                  borderColor: n.isRead ? "var(--him-border)" : "var(--him-green-700)",
                  backgroundColor: n.isRead ? "#FFFFFF" : "var(--him-green-50)",
                }}
              >
                <div className="d-flex align-items-start gap-2">
                  <Bell size={16} className="mt-1 flex-shrink-0" style={{ color: "var(--him-green-700)" }} />
                  <div>
                    <div className="fw-semibold small">{n.title}</div>
                    <div className="small" style={{ color: "var(--him-text-muted)" }}>{n.message}</div>
                    <div className="small mt-1" style={{ fontSize: "0.75rem", color: "var(--him-text-muted)" }}>
                      {new Date(n.createdAt).toLocaleString("en-IN")}
                    </div>
                  </div>
                </div>
                {!n.isRead && (
                  <button
                    type="button"
                    onClick={() => markRead(n.id)}
                    className="btn btn-sm btn-outline-success flex-shrink-0"
                  >
                    Mark Read
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
