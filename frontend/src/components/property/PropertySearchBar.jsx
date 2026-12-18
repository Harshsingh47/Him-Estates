"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, MapPin, Building2, Tag } from "lucide-react";
import { FEATURED_LOCATIONS, PROPERTY_CATEGORIES } from "@/lib/constants";

export default function PropertySearchBar({
  initialLocation = "",
  initialCategory = "",
  initialQuery = "",
  onSearch,
}) {
  const router = useRouter();
  const [location, setLocation] = useState(initialLocation);
  const [category, setCategory] = useState(initialCategory);
  const [query, setQuery] = useState(initialQuery);

  function handleSubmit(e) {
    e.preventDefault();
    if (onSearch) {
      onSearch({ location, category, q: query });
      return;
    }
    const params = new URLSearchParams();
    if (location.trim()) params.set("location", location.trim());
    if (category) params.set("category", category);
    if (query.trim()) params.set("q", query.trim());
    const qs = params.toString();
    router.push(qs ? `/properties?${qs}` : "/properties");
  }

  return (
    <form onSubmit={handleSubmit} className="him-search-shell" aria-label="Property Search">
      <div className="row g-2 g-md-3 align-items-end">
        <div className="col-lg-4 col-md-6">
          <label htmlFor="hero-location" className="form-label small fw-semibold mb-1 text-dark d-flex align-items-center gap-1">
            <MapPin size={14} style={{ color: "var(--him-green-700)" }} />
            <span>Location</span>
          </label>
          <input
            id="hero-location"
            type="text"
            list="him-location-suggestions"
            className="form-control him-input"
            placeholder="Shimla, Kasauli, Solan..."
            value={location}
            onChange={(e) => setLocation(e.target.value)}
          />
          <datalist id="him-location-suggestions">
            {FEATURED_LOCATIONS.map((loc) => (
              <option key={loc.slug} value={loc.name} />
            ))}
            <option value="Palampur" />
            <option value="Chail" />
            <option value="Mashobra" />
            <option value="Barog" />
          </datalist>
        </div>

        <div className="col-lg-3 col-md-6">
          <label htmlFor="hero-category" className="form-label small fw-semibold mb-1 text-dark d-flex align-items-center gap-1">
            <Building2 size={14} style={{ color: "var(--him-green-700)" }} />
            <span>Property Category</span>
          </label>
          <select
            id="hero-category"
            className="form-select him-select"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="">All Categories</option>
            {PROPERTY_CATEGORIES.map((cat) => (
              <option key={cat.slug} value={cat.slug}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        <div className="col-lg-3 col-md-12">
          <label htmlFor="hero-query" className="form-label small fw-semibold mb-1 text-dark d-flex align-items-center gap-1">
            <Tag size={14} style={{ color: "var(--him-green-700)" }} />
            <span>Keyword / Property ID</span>
          </label>
          <input
            id="hero-query"
            type="text"
            className="form-control him-input"
            placeholder="Villa, resort, HIM-KAS-101..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        <div className="col-lg-2 col-12">
          <button type="submit" className="him-btn-primary w-100" style={{ padding: "0.62rem 1rem" }}>
            <Search size={17} />
            <span>Search</span>
          </button>
        </div>
      </div>
    </form>
  );
}
