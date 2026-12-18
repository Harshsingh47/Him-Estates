"use client";

import { useCallback, useEffect, useState } from "react";
import { PlusCircle } from "lucide-react";
import { getClientApiUrl } from "@/lib/api";

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [catName, setCatName] = useState("");
  const [subName, setSubName] = useState("");
  const [targetCatId, setTargetCatId] = useState("");
  const [msg, setMsg] = useState("");

  const reload = useCallback(async () => {
    const resp = await fetch(getClientApiUrl("/api/admin/categories"), { credentials: "include" });
    const json = await resp.json();
    const list = Array.isArray(json?.data) ? json.data : [];
    setCategories(list);
    if (list[0] && !targetCatId) setTargetCatId(list[0].id);
  }, [targetCatId]);

  useEffect(() => {
    let cancelled = false;
    fetch(getClientApiUrl("/api/admin/categories"), { credentials: "include" })
      .then((r) => r.json())
      .then((json) => {
        if (cancelled) return;
        const list = Array.isArray(json?.data) ? json.data : [];
        setCategories(list);
        if (list[0]) setTargetCatId(list[0].id);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function addCategory(e) {
    e.preventDefault();
    if (!catName.trim()) return;
    const resp = await fetch(getClientApiUrl("/api/admin/categories"), {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: catName.trim() }),
    });
    if (resp.ok) {
      setCatName("");
      setMsg("Category added.");
      await reload();
    }
  }

  async function addSubcategory(e) {
    e.preventDefault();
    if (!subName.trim() || !targetCatId) return;
    const resp = await fetch(getClientApiUrl("/api/admin/subcategories"), {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ categoryId: targetCatId, name: subName.trim() }),
    });
    if (resp.ok) {
      setSubName("");
      setMsg("Subcategory added.");
      await reload();
    }
  }

  async function toggleActive(cat) {
    await fetch(getClientApiUrl(`/api/admin/categories/${cat.id}`), {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !cat.isActive }),
    });
    await reload();
  }

  return (
    <div className="d-flex flex-column gap-4">
      <div className="p-4 rounded-3 border bg-white" style={{ borderColor: "var(--him-border)" }}>
        <div className="him-eyebrow mb-1">Taxonomy Management</div>
        <h1 className="h3 him-font-display fw-semibold mb-0">Property Categories & Subcategories</h1>
      </div>

      {msg && <div className="alert alert-success py-2 small mb-0">{msg}</div>}

      <div className="row g-4">
        <div className="col-md-6">
          <form onSubmit={addCategory} className="p-4 rounded-3 border bg-white h-100" style={{ borderColor: "var(--him-border)" }}>
            <h2 className="h6 fw-semibold mb-3">Add Category</h2>
            <div className="d-flex gap-2">
              <input type="text" className="form-control him-input" placeholder="Category name" value={catName} onChange={(e) => setCatName(e.target.value)} />
              <button type="submit" className="him-btn-primary flex-shrink-0"><PlusCircle size={15} /><span>Add</span></button>
            </div>
          </form>
        </div>

        <div className="col-md-6">
          <form onSubmit={addSubcategory} className="p-4 rounded-3 border bg-white h-100" style={{ borderColor: "var(--him-border)" }}>
            <h2 className="h6 fw-semibold mb-3">Add Subcategory</h2>
            <div className="d-flex flex-column gap-2">
              <select className="form-select him-select" value={targetCatId} onChange={(e) => setTargetCatId(e.target.value)}>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
              <div className="d-flex gap-2">
                <input type="text" className="form-control him-input" placeholder="Subcategory name" value={subName} onChange={(e) => setSubName(e.target.value)} />
                <button type="submit" className="him-btn-primary flex-shrink-0"><PlusCircle size={15} /><span>Add</span></button>
              </div>
            </div>
          </form>
        </div>
      </div>

      <div className="p-4 rounded-3 border bg-white" style={{ borderColor: "var(--him-border)" }}>
        {loading ? (
          <p className="small mb-0">Loading categories...</p>
        ) : (
          <div className="d-flex flex-column gap-3">
            {categories.map((c) => (
              <div key={c.id} className="p-3 rounded-3 border" style={{ borderColor: "var(--him-border)" }}>
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <div>
                    <span className="fw-semibold">{c.name}</span>{" "}
                    <span className="small text-muted">({c._count?.properties || 0} listings)</span>
                  </div>
                  <button type="button" onClick={() => toggleActive(c)} className={`btn btn-sm ${c.isActive ? "btn-outline-success" : "btn-outline-secondary"}`}>
                    {c.isActive ? "Active" : "Inactive"}
                  </button>
                </div>
                <div className="d-flex flex-wrap gap-2">
                  {(c.subcategories || []).map((sub) => (
                    <span key={sub.id} className="badge bg-light text-dark border fw-normal">{sub.name}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
