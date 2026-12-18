"use client";

import { useEffect, useState } from "react";
import { getClientApiUrl } from "@/lib/api";

export default function AdminAuditLogsPage() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    fetch(getClientApiUrl("/api/admin/audit-logs"), { credentials: "include" })
      .then((r) => r.json())
      .then((json) => {
        if (!cancelled) setLogs(Array.isArray(json?.data) ? json.data : []);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="d-flex flex-column gap-4">
      <div className="p-4 rounded-3 border bg-white" style={{ borderColor: "var(--him-border)" }}>
        <div className="him-eyebrow mb-1">Security & Compliance</div>
        <h1 className="h3 him-font-display fw-semibold mb-0">Audit Logs</h1>
      </div>

      <div className="p-4 rounded-3 border bg-white" style={{ borderColor: "var(--him-border)" }}>
        {loading ? (
          <p className="small mb-0">Loading audit logs...</p>
        ) : logs.length === 0 ? (
          <p className="small mb-0 text-muted">No audit logs recorded yet.</p>
        ) : (
          <div className="table-responsive">
            <table className="table table-sm align-middle mb-0">
              <thead>
                <tr className="small" style={{ color: "var(--him-text-muted)" }}>
                  <th>Timestamp</th>
                  <th>Action</th>
                  <th>Entity</th>
                  <th>Actor</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => (
                  <tr key={log.id} className="small">
                    <td className="him-tabular text-muted">
                      {new Date(log.createdAt).toLocaleString("en-IN")}
                    </td>
                    <td className="fw-semibold">{log.action}</td>
                    <td>{log.entityType} {log.entityId ? `(${log.entityId.slice(0, 8)}...)` : ""}</td>
                    <td>{log.actor?.email || "System / Guest"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
