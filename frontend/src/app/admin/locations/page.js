"use client";

import { useCallback, useEffect, useState } from "react";
import { PlusCircle, Star } from "lucide-react";
import { getClientApiUrl } from "@/lib/api";

export default function AdminLocationsPage() {
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [level, setLevel] = useState("CITY");
  const [parentId, setParentId] = useState("");
  const [elevation, setElevation] = useState("");
  const [msg, setMsg] = useState("");

  const reload = useCallback(async () => {
    const resp = await fetch(getClientApiUrl("/api/admin/locations"), { credentials: "include" });
    const json = await resp.json();
    setLocations(Array.isArray(json?.data) ? json.data : []);
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch(getClientApiUrl("/api/admin/locations"), { credentials: "include" })
      .then((r) => r.json())
      .then((json) => {
        if (!cancelled) setLocations(Array.isArray(json?.data) ? json.data : []);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleAdd(e) {
    e.preventDefault();
    if (!name.trim()) return;
    const resp = await fetch(getClientApiUrl("/api/admin/locations"), {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: name.trim(),
        level,
        parentId: parentId || null,
        elevation: elevation.trim() || null,
      }),
    });
    if (resp.ok) {
      setName("");
      setElevation("");
      setMsg("Location added.");
      await reload();
    }
  }

  async function toggleFeatured(loc) {
    await fetch(getClientApiUrl(`/api/admin/locations/${loc.id}`), {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isFeatured: !loc.isFeatured }),
    });
    await reload();
  }

  return (
    <div className="d-flex flex-column gap-4">
      <div className="p-4 rounded-3 border bg-white" style={{ borderColor: "var(--him-border)" }}>
        <div className="him-eyebrow mb-1">Geographic Hierarchy</div>
        <h1 className="h3 him-font-display fw-semibold mb-0">Locations Management</h1>
      </div>

      {msg && <div className="alert alert-success py-2 small mb-0">{msg}</div>}

      <form onSubmit={handleAdd} className="p-4 rounded-3 border bg-white" style={{ borderColor: "var(--him-border)" }}>
        <h2 className="h6 fw-semibold mb-3">Add Location Node</h2>
        <div className="row g-2 align-items-end">
          <div className="col-md-3">
            <label className="form-label small fw-semibold mb-1">Name</label>
            <input type="text" required className="form-control form-control-sm him-input" placeholder="e.g. Kasauli" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="col-md-2">
            <label className="form-label small fw-semibold mb-1">Level</label>
            <select className="form-select form-select-sm him-select" value={level} onChange={(e) => setLevel(e.target.value)}>
              <option value="STATE">STATE</option>
              <option value="DISTRICT">DISTRICT</option>
              <option value="CITY">CITY</option>
              <option value="LOCALITY">LOCALITY</option>
            </select>
          </div>
          <div className="col-md-3">
            <label className="form-label small fw-semibold mb-1">Parent Node</label>
            <select className="form-select form-select-sm him-select" value={parentId} onChange={(e) => setParentId(e.target.value)}>
              <option value="">None (Root)</option>
              {locations.filter((l) => l.level !== "LOCALITY").map((l) => (
                <option key={l.id} value={l.id}>{l.level}: {l.name}</option>
              ))}
            </select>
          </div>
          <div className="col-md-2">
            <label className="form-label small fw-semibold mb-1">Elevation</label>
            <input type="text" className="form-control form-control-sm him-input" placeholder="e.g. 1,927m" value={elevation} onChange={(e) => setElevation(e.target.value)} />
          </div>
          <div className="col-md-2">
            <button type="submit" className="him-btn-primary w-100" style={{ padding: "0.42rem 0.75rem", fontSize: "0.85rem" }}>
              <PlusCircle size={14} />
              <span>Add</span>
            </button>
          </div>
        </div>
      </form>

      <div className="p-4 rounded-3 border bg-white" style={{ borderColor: "var(--him-border)" }}>
        {loading ? (
          <p className="small mb-0">Loading locations...</p>
        ) : (
          <div className="table-responsive">
            <table className="table table-sm align-middle mb-0">
              <thead>
                <tr className="small" style={{ color: "var(--him-text-muted)" }}>
                  <th>Level</th>
                  <th>Name</th>
                  <th>Parent</th>
                  <th>Elevation</th>
                  <th className="text-end">Featured</th>
                </tr>
              </thead>
              <tbody>
                {locations.map((loc) => (
                  <tr key={loc.id} className="small">
                    <td><span className="badge bg-light text-dark border">{loc.level}</span></td>
                    <td className="fw-semibold">{loc.name}</td>
                    <td className="text-muted">{loc.parent ? `${loc.parent.name} (${loc.parent.level})` : "—"}</td>
                    <td>{loc.elevation || "—"}</td>
                    <td className="text-end">
                      <button
                        type="button"
                        onClick={() => toggleFeatured(loc)}
                        className="btn btn-sm btn-outline-warning text-dark d-inline-flex align-items-center gap-1"
                      >
                        <Star size={13} fill={loc.isFeatured ? "#C09546" : "none"} />
                        <span>{loc.isFeatured ? "Featured" : "Standard"}</span>
                      </button>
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
