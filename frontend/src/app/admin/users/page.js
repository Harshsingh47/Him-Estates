"use client";

import { useCallback, useEffect, useState } from "react";
import { ShieldCheck, UserCheck, UserX, Eye } from "lucide-react";
import { getClientApiUrl } from "@/lib/api";

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [roleFilter, setRoleFilter] = useState("");
  const [selectedUser, setSelectedUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState("");

  const reloadUsers = useCallback(async (role = "") => {
    setLoading(true);
    const qs = role ? `?role=${encodeURIComponent(role)}` : "";
    try {
      const resp = await fetch(getClientApiUrl(`/api/admin/users${qs}`), {
        credentials: "include",
      });
      const json = await resp.json();
      setUsers(Array.isArray(json?.data) ? json.data : []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch(getClientApiUrl("/api/admin/users"), { credentials: "include" })
      .then((r) => r.json())
      .then((json) => {
        if (!cancelled) setUsers(Array.isArray(json?.data) ? json.data : []);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function inspectUser(id) {
    const resp = await fetch(getClientApiUrl(`/api/admin/users/${id}`), {
      credentials: "include",
    });
    const json = await resp.json();
    if (resp.ok && json.success) {
      setSelectedUser(json.data);
    }
  }

  async function updateUser(id, payload, note) {
    setFeedback("");
    const resp = await fetch(getClientApiUrl(`/api/admin/users/${id}`), {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const json = await resp.json();
    if (resp.ok && json.success) {
      setFeedback(note);
      await reloadUsers(roleFilter);
    } else {
      setFeedback(json.error?.message || "Update failed.");
    }
  }

  return (
    <div className="d-flex flex-column gap-4">
      <div className="p-4 rounded-3 border bg-white d-flex flex-wrap justify-content-between align-items-center gap-3" style={{ borderColor: "var(--him-border)" }}>
        <div>
          <div className="him-eyebrow mb-1">Accounts & Partners</div>
          <h1 className="h3 him-font-display fw-semibold mb-0">User Management</h1>
        </div>
        <select
          className="form-select form-select-sm him-select"
          style={{ width: "200px" }}
          value={roleFilter}
          onChange={(e) => {
            setRoleFilter(e.target.value);
            reloadUsers(e.target.value);
          }}
        >
          <option value="">All Roles</option>
          <option value="OWNER">Owners</option>
          <option value="AGENT">Agents / Brokers</option>
          <option value="BUILDER">Builders</option>
          <option value="SUPER_ADMIN">Super Admins</option>
        </select>
      </div>

      {feedback && <div className="alert alert-info py-2 small mb-0">{feedback}</div>}

      {selectedUser && (
        <div className="p-4 rounded-3 border bg-white" style={{ borderColor: "var(--him-green-700)" }}>
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h2 className="h5 him-font-display fw-semibold mb-0">
              {selectedUser.profile?.fullName || selectedUser.email} ({selectedUser.role})
            </h2>
            <button type="button" onClick={() => setSelectedUser(null)} className="btn btn-sm btn-outline-secondary">
              Close
            </button>
          </div>
          <div className="small mb-3" style={{ color: "var(--him-text-muted)" }}>
            Email: {selectedUser.email} · Phone: {selectedUser.phone || "—"} · Status: {selectedUser.status}
          </div>
          <h3 className="h6 fw-semibold mb-2">Submitted Properties ({selectedUser.properties?.length || 0})</h3>
          {selectedUser.properties?.length === 0 ? (
            <p className="small mb-0 text-muted">No properties submitted.</p>
          ) : (
            <ul className="list-unstyled small mb-0 d-flex flex-column gap-1">
              {selectedUser.properties.map((pr) => (
                <li key={pr.id}>
                  <strong>{pr.propertyCode}</strong> — {pr.title} ({pr.status}) · {pr.city}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <div className="p-4 rounded-3 border bg-white" style={{ borderColor: "var(--him-border)" }}>
        {loading ? (
          <p className="small mb-0">Loading users...</p>
        ) : (
          <div className="table-responsive">
            <table className="table table-sm align-middle mb-0">
              <thead>
                <tr className="small" style={{ color: "var(--him-text-muted)" }}>
                  <th>Name / Contact</th>
                  <th>Role & Partner Info</th>
                  <th>Listings</th>
                  <th>Status</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} className="small">
                    <td>
                      <div className="fw-semibold">{u.profile?.fullName || "—"}</div>
                      <div style={{ color: "var(--him-text-muted)" }}>{u.email} · {u.phone || "No phone"}</div>
                    </td>
                    <td>
                      <span className="badge bg-light text-dark border me-1">{u.role}</span>
                      {u.agentProfile && (
                        <span className="text-muted d-block mt-1">
                          {u.agentProfile.agencyName} {u.agentProfile.isVerified ? "✓ Verified" : "(Unverified)"}
                        </span>
                      )}
                      {u.builderProfile && (
                        <span className="text-muted d-block mt-1">
                          {u.builderProfile.companyName} {u.builderProfile.isVerified ? "✓ Verified" : "(Unverified)"}
                        </span>
                      )}
                    </td>
                    <td className="him-tabular">{u._count?.properties || 0}</td>
                    <td>
                      <span className={`badge ${u.status === "ACTIVE" ? "bg-success-subtle text-success" : "bg-secondary-subtle text-dark"}`}>
                        {u.status}
                      </span>
                    </td>
                    <td className="text-end">
                      <div className="d-inline-flex flex-wrap gap-1 justify-content-end">
                        <button type="button" onClick={() => inspectUser(u.id)} className="btn btn-sm btn-outline-secondary" title="View details & properties">
                          <Eye size={13} />
                        </button>
                        {u.agentProfile && (
                          <button
                            type="button"
                            onClick={() =>
                              updateUser(
                                u.id,
                                { agentVerified: !u.agentProfile.isVerified },
                                `Updated agent verification for ${u.email}.`
                              )
                            }
                            className="btn btn-sm btn-outline-success"
                            title="Toggle agent verified badge"
                          >
                            <ShieldCheck size={13} />
                          </button>
                        )}
                        {u.builderProfile && (
                          <button
                            type="button"
                            onClick={() =>
                              updateUser(
                                u.id,
                                { builderVerified: !u.builderProfile.isVerified },
                                `Updated builder verification for ${u.email}.`
                              )
                            }
                            className="btn btn-sm btn-outline-success"
                            title="Toggle builder verified badge"
                          >
                            <ShieldCheck size={13} />
                          </button>
                        )}
                        {u.role !== "SUPER_ADMIN" &&
                          (u.status === "ACTIVE" ? (
                            <button
                              type="button"
                              onClick={() =>
                                updateUser(u.id, { status: "DEACTIVATED" }, `Deactivated ${u.email}.`)
                              }
                              className="btn btn-sm btn-outline-danger"
                              title="Deactivate user"
                            >
                              <UserX size={13} />
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() =>
                                updateUser(u.id, { status: "ACTIVE" }, `Activated ${u.email}.`)
                              }
                              className="btn btn-sm btn-outline-success"
                              title="Activate user"
                            >
                              <UserCheck size={13} />
                            </button>
                          ))}
                      </div>
                    </td>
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
