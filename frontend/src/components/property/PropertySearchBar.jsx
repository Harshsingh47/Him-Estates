"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, MapPin, Building2, IndianRupee } from "lucide-react";
import {
  FEATURED_LOCATIONS,
  PROPERTY_CATEGORIES,
  PRICE_BRACKETS,
} from "@/lib/constants";

export default function PropertySearchBar({
  initialLocation = "",
  initialCategory = "",
  initialMinPrice = "",
  initialMaxPrice = "",
  onSearch,
}) {
  const router = useRouter();
  const [location, setLocation] = useState(initialLocation);
  const [category, setCategory] = useState(initialCategory);
  const [minPrice, setMinPrice] = useState(initialMinPrice);
  const [maxPrice, setMaxPrice] = useState(initialMaxPrice);

  function handleSubmit(e) {
    e.preventDefault();
    if (onSearch) {
      onSearch({ location, category, minPrice, maxPrice });
      return;
    }
    const params = new URLSearchParams();
    if (location.trim()) params.set("location", location.trim());
    if (category) params.set("category", category);
    if (minPrice) params.set("minPrice", minPrice);
    if (maxPrice) params.set("maxPrice", maxPrice);
    const qs = params.toString();
    router.push(qs ? `/properties?${qs}` : "/properties");
  }

  return (
    <form onSubmit={handleSubmit} className="him-search-shell" aria-label="Property Search">
      <div className="row g-2 g-md-3 align-items-end">
        <div className="col-lg-3 col-md-6">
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

        <div className="col-lg-2 col-6">
          <label htmlFor="hero-min-price" className="form-label small fw-semibold mb-1 text-dark d-flex align-items-center gap-1">
            <IndianRupee size={13} style={{ color: "var(--him-green-700)" }} />
            <span>Min Price</span>
          </label>
          <select
            id="hero-min-price"
            className="form-select him-select"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
          >
            {PRICE_BRACKETS.map((opt) => (
              <option key={`min-${opt.label}`} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="col-lg-2 col-6">
          <label htmlFor="hero-max-price" className="form-label small fw-semibold mb-1 text-dark d-flex align-items-center gap-1">
            <IndianRupee size={13} style={{ color: "var(--him-green-700)" }} />
            <span>Max Price</span>
          </label>
          <select
            id="hero-max-price"
            className="form-select him-select"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
          >
            {PRICE_BRACKETS.map((opt) => (
              <option key={`max-${opt.label}`} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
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
