"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Search,
  LayoutGrid,
  List,
  SlidersHorizontal,
  X,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import PropertyCard from "@/components/property/PropertyCard";
import {
  PROPERTY_CATEGORIES,
  INDIA_STATES,
  HIMACHAL_DISTRICTS,
  PRICE_BRACKETS,
  FURNISHING_OPTIONS,
  ROAD_CONNECTIVITY_OPTIONS,
  PROPERTY_STATUS_OPTIONS,
} from "@/lib/constants";

const ITEMS_PER_PAGE = 6;

const DEFAULT_FILTERS = {
  q: "",
  state: "",
  district: "",
  location: "",
  category: "",
  minPrice: "",
  maxPrice: "",
  minLandArea: "",
  minBuiltUpArea: "",
  bedrooms: "",
  bathrooms: "",
  furnishing: "",
  roadConnectivity: "",
  propertyStatus: "",
  sort: "featured",
};

export default function PropertyDiscoveryClient({ properties = [] }) {
  const searchParams = useSearchParams();
  const queryKey = searchParams.toString();
  const initialParams = useMemo(
    () => ({
      q: searchParams.get("q") || "",
      state: searchParams.get("state") || "",
      district: searchParams.get("district") || "",
      location: searchParams.get("location") || "",
      category: searchParams.get("category") || "",
      minPrice: searchParams.get("minPrice") || "",
      maxPrice: searchParams.get("maxPrice") || "",
      sort: searchParams.get("sort") || "featured",
    }),
    [searchParams]
  );

  return (
    <PropertyDiscoveryInner
      key={queryKey}
      properties={properties}
      initialParams={initialParams}
    />
  );
}

function PropertyDiscoveryInner({ properties = [], initialParams = {} }) {
  const [filters, setFilters] = useState(() => ({
    ...DEFAULT_FILTERS,
    q: initialParams.q || "",
    state: initialParams.state || "",
    district: initialParams.district || "",
    location: initialParams.location || "",
    category: initialParams.category || "",
    minPrice: initialParams.minPrice || "",
    maxPrice: initialParams.maxPrice || "",
    sort: initialParams.sort || "featured",
  }));

  const [viewMode, setViewMode] = useState("grid");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  function updateFilter(key, value) {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setCurrentPage(1);
  }

  function resetAllFilters() {
    setFilters(DEFAULT_FILTERS);
    setCurrentPage(1);
  }

  const filteredProperties = useMemo(() => {
    const query = filters.q.trim().toLowerCase();
    const locQuery = filters.location.trim().toLowerCase();

    const matched = properties.filter((p) => {
      if (query) {
        const hay = `${p.title} ${p.propertyId} ${p.city} ${p.locality} ${p.district} ${p.subcategory} ${p.description}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      if (filters.state && p.state !== filters.state) return false;
      if (filters.district && p.district !== filters.district) return false;
      if (locQuery) {
        const locHay = `${p.city} ${p.locality} ${p.district} ${p.state}`.toLowerCase();
        if (!locHay.includes(locQuery)) return false;
      }
      if (filters.category && p.categorySlug !== filters.category) return false;
      if (filters.minPrice && p.priceInr < Number(filters.minPrice)) return false;
      if (filters.maxPrice && p.priceInr > Number(filters.maxPrice)) return false;
      if (filters.minLandArea && (!p.landAreaValue || Number(p.landAreaValue) < Number(filters.minLandArea))) {
        return false;
      }
      if (
        filters.minBuiltUpArea &&
        (!p.builtUpAreaValue || Number(p.builtUpAreaValue) < Number(filters.minBuiltUpArea))
      ) {
        return false;
      }
      if (filters.bedrooms && (!p.bedrooms || p.bedrooms < Number(filters.bedrooms))) return false;
      if (filters.bathrooms && (!p.bathrooms || p.bathrooms < Number(filters.bathrooms))) return false;
      if (filters.furnishing && p.furnishing !== filters.furnishing) return false;
      if (filters.roadConnectivity && p.roadConnectivity !== filters.roadConnectivity) return false;
      if (filters.propertyStatus && p.constructionStatus !== filters.propertyStatus) return false;
      return true;
    });

    const sorted = [...matched];
    if (filters.sort === "price_asc") {
      sorted.sort((a, b) => a.priceInr - b.priceInr);
    } else if (filters.sort === "price_desc") {
      sorted.sort((a, b) => b.priceInr - a.priceInr);
    } else if (filters.sort === "newest") {
      sorted.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    } else {
      sorted.sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));
    }

    return sorted;
  }, [properties, filters]);

  const totalPages = Math.max(1, Math.ceil(filteredProperties.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedProperties = filteredProperties.slice(
    (safePage - 1) * ITEMS_PER_PAGE,
    safePage * ITEMS_PER_PAGE
  );

  const filterSidebarContent = (
    <div className="d-flex flex-column gap-3">
      <div className="d-flex align-items-center justify-content-between pb-2 border-bottom" style={{ borderColor: "var(--him-border)" }}>
        <h2 className="h6 fw-semibold mb-0">Filter Properties</h2>
        <button
          type="button"
          onClick={resetAllFilters}
          className="btn btn-link btn-sm p-0 text-decoration-none d-inline-flex align-items-center gap-1"
          style={{ color: "var(--him-green-700)" }}
        >
          <RotateCcw size={13} />
          <span>Reset</span>
        </button>
      </div>

      <div>
        <label className="form-label small fw-semibold mb-1">State</label>
        <select
          className="form-select form-select-sm him-select"
          value={filters.state}
          onChange={(e) => updateFilter("state", e.target.value)}
        >
          <option value="">All States</option>
          {INDIA_STATES.map((st) => (
            <option key={st} value={st}>{st}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="form-label small fw-semibold mb-1">District</label>
        <select
          className="form-select form-select-sm him-select"
          value={filters.district}
          onChange={(e) => updateFilter("district", e.target.value)}
        >
          <option value="">All Districts</option>
          {HIMACHAL_DISTRICTS.map((dist) => (
            <option key={dist} value={dist}>{dist}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="form-label small fw-semibold mb-1">City / Locality</label>
        <input
          type="text"
          className="form-control form-control-sm him-input"
          placeholder="e.g. Kasauli, Mashobra..."
          value={filters.location}
          onChange={(e) => updateFilter("location", e.target.value)}
        />
      </div>

      <div>
        <label className="form-label small fw-semibold mb-1">Property Category</label>
        <select
          className="form-select form-select-sm him-select"
          value={filters.category}
          onChange={(e) => updateFilter("category", e.target.value)}
        >
          <option value="">All Categories</option>
          {PROPERTY_CATEGORIES.map((cat) => (
            <option key={cat.slug} value={cat.slug}>{cat.name}</option>
          ))}
        </select>
      </div>

      <div className="row g-2">
        <div className="col-6">
          <label className="form-label small fw-semibold mb-1">Min Price</label>
          <select
            className="form-select form-select-sm him-select"
            value={filters.minPrice}
            onChange={(e) => updateFilter("minPrice", e.target.value)}
          >
            {PRICE_BRACKETS.map((opt) => (
              <option key={`fmin-${opt.label}`} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>
        <div className="col-6">
          <label className="form-label small fw-semibold mb-1">Max Price</label>
          <select
            className="form-select form-select-sm him-select"
            value={filters.maxPrice}
            onChange={(e) => updateFilter("maxPrice", e.target.value)}
          >
            {PRICE_BRACKETS.map((opt) => (
              <option key={`fmax-${opt.label}`} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="row g-2">
        <div className="col-6">
          <label className="form-label small fw-semibold mb-1">Min Land Area</label>
          <input
            type="number"
            min="0"
            step="0.5"
            className="form-control form-control-sm him-input"
            placeholder="Value"
            value={filters.minLandArea}
            onChange={(e) => updateFilter("minLandArea", e.target.value)}
          />
        </div>
        <div className="col-6">
          <label className="form-label small fw-semibold mb-1">Min Built-Up (Sq.Ft)</label>
          <input
            type="number"
            min="0"
            step="100"
            className="form-control form-control-sm him-input"
            placeholder="Sq. Ft."
            value={filters.minBuiltUpArea}
            onChange={(e) => updateFilter("minBuiltUpArea", e.target.value)}
          />
        </div>
      </div>

      <div className="row g-2">
        <div className="col-6">
          <label className="form-label small fw-semibold mb-1">Min Bedrooms</label>
          <select
            className="form-select form-select-sm him-select"
            value={filters.bedrooms}
            onChange={(e) => updateFilter("bedrooms", e.target.value)}
          >
            <option value="">Any</option>
            <option value="2">2+</option>
            <option value="3">3+</option>
            <option value="4">4+</option>
            <option value="5">5+</option>
          </select>
        </div>
        <div className="col-6">
          <label className="form-label small fw-semibold mb-1">Min Bathrooms</label>
          <select
            className="form-select form-select-sm him-select"
            value={filters.bathrooms}
            onChange={(e) => updateFilter("bathrooms", e.target.value)}
          >
            <option value="">Any</option>
            <option value="2">2+</option>
            <option value="3">3+</option>
            <option value="4">4+</option>
          </select>
        </div>
      </div>

      <div>
        <label className="form-label small fw-semibold mb-1">Furnishing</label>
        <select
          className="form-select form-select-sm him-select"
          value={filters.furnishing}
          onChange={(e) => updateFilter("furnishing", e.target.value)}
        >
          <option value="">Any</option>
          {FURNISHING_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>{opt}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="form-label small fw-semibold mb-1">Road Connectivity</label>
        <select
          className="form-select form-select-sm him-select"
          value={filters.roadConnectivity}
          onChange={(e) => updateFilter("roadConnectivity", e.target.value)}
        >
          <option value="">Any</option>
          {ROAD_CONNECTIVITY_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>{opt}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="form-label small fw-semibold mb-1">Property Status</label>
        <select
          className="form-select form-select-sm him-select"
          value={filters.propertyStatus}
          onChange={(e) => updateFilter("propertyStatus", e.target.value)}
        >
          <option value="">Any</option>
          {PROPERTY_STATUS_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>{opt}</option>
          ))}
        </select>
      </div>
    </div>
  );

  return (
    <div className="row g-4">
      {/* Desktop Sidebar */}
      <aside className="col-lg-3 d-none d-lg-block">
        <div
          className="p-4 rounded-3 border bg-white sticky-top"
          style={{ borderColor: "var(--him-border)", top: "92px" }}
        >
          {filterSidebarContent}
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="col-lg-9">
        {/* Search, Sort, View Controls */}
        <div
          className="p-3 rounded-3 border bg-white mb-4"
          style={{ borderColor: "var(--him-border)" }}
        >
          <div className="row g-2 align-items-center">
            <div className="col-md-5">
              <div className="input-group">
                <span className="input-group-text bg-white border-end-0" style={{ borderColor: "var(--him-border-strong)" }}>
                  <Search size={16} style={{ color: "var(--him-text-muted)" }} />
                </span>
                <input
                  type="text"
                  className="form-control him-input border-start-0"
                  placeholder="Search title, Property ID, or town..."
                  value={filters.q}
                  onChange={(e) => updateFilter("q", e.target.value)}
                />
              </div>
            </div>

            <div className="col-6 col-md-4">
              <select
                className="form-select him-select"
                aria-label="Sort properties"
                value={filters.sort}
                onChange={(e) => updateFilter("sort", e.target.value)}
              >
                <option value="featured">Sort: Featured Properties</option>
                <option value="newest">Sort: Newest First</option>
                <option value="price_asc">Sort: Price Low to High</option>
                <option value="price_desc">Sort: Price High to Low</option>
              </select>
            </div>

            <div className="col-6 col-md-3 d-flex justify-content-end gap-2">
              <button
                type="button"
                className="btn btn-outline-secondary d-lg-none d-inline-flex align-items-center gap-1"
                onClick={() => setMobileFiltersOpen(true)}
              >
                <SlidersHorizontal size={15} />
                <span>Filters</span>
              </button>

              <div className="btn-group" role="group" aria-label="View mode">
                <button
                  type="button"
                  onClick={() => setViewMode("grid")}
                  className={`btn border ${viewMode === "grid" ? "text-white" : "bg-white"}`}
                  style={
                    viewMode === "grid"
                      ? { backgroundColor: "var(--him-green-700)", borderColor: "var(--him-green-700)" }
                      : { borderColor: "var(--him-border-strong)", color: "var(--him-text-primary)" }
                  }
                  aria-label="Grid view"
                >
                  <LayoutGrid size={16} />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("list")}
                  className={`btn border ${viewMode === "list" ? "text-white" : "bg-white"}`}
                  style={
                    viewMode === "list"
                      ? { backgroundColor: "var(--him-green-700)", borderColor: "var(--him-green-700)" }
                      : { borderColor: "var(--him-border-strong)", color: "var(--him-text-primary)" }
                  }
                  aria-label="List view"
                >
                  <List size={16} />
                </button>
              </div>
            </div>
          </div>

          <div className="d-flex align-items-center justify-content-between mt-3 pt-2 border-top small" style={{ borderColor: "var(--him-border)", color: "var(--him-text-muted)" }}>
            <span>
              Showing <strong className="text-dark">{filteredProperties.length}</strong> properties for sale
            </span>
            <span className="him-tabular">
              Page {safePage} of {totalPages}
            </span>
          </div>
        </div>

        {/* Results */}
        {paginatedProperties.length === 0 ? (
          <div
            className="p-5 text-center rounded-3 border bg-white"
            style={{ borderColor: "var(--him-border)" }}
          >
            <h3 className="h5 him-font-display fw-semibold mb-2">
              No Matching Properties Found
            </h3>
            <p className="small mb-4" style={{ color: "var(--him-text-muted)" }}>
              Try broadening your location, price ceiling, or specification filters to explore more curated properties.
            </p>
            <button type="button" onClick={resetAllFilters} className="him-btn-primary">
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="row g-4">
            {paginatedProperties.map((property) => (
              <div
                key={property.id}
                className={viewMode === "list" ? "col-12" : "col-md-6"}
              >
                <PropertyCard property={property} variant={viewMode} />
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <nav aria-label="Property listings pagination" className="mt-5 d-flex justify-content-center">
            <ul className="pagination mb-0 gap-1">
              <li className={`page-item ${safePage === 1 ? "disabled" : ""}`}>
                <button
                  type="button"
                  className="page-link rounded-2 d-inline-flex align-items-center gap-1"
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={safePage === 1}
                >
                  <ChevronLeft size={15} />
                  <span>Prev</span>
                </button>
              </li>

              {Array.from({ length: totalPages }).map((_, idx) => {
                const pageNum = idx + 1;
                const active = pageNum === safePage;
                return (
                  <li key={pageNum} className="page-item">
                    <button
                      type="button"
                      className="page-link rounded-2"
                      onClick={() => setCurrentPage(pageNum)}
                      style={
                        active
                          ? {
                              backgroundColor: "var(--him-green-700)",
                              borderColor: "var(--him-green-700)",
                              color: "#FFFFFF",
                            }
                          : { color: "var(--him-text-primary)" }
                      }
                    >
                      {pageNum}
                    </button>
                  </li>
                );
              })}

              <li className={`page-item ${safePage === totalPages ? "disabled" : ""}`}>
                <button
                  type="button"
                  className="page-link rounded-2 d-inline-flex align-items-center gap-1"
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={safePage === totalPages}
                >
                  <span>Next</span>
                  <ChevronRight size={15} />
                </button>
              </li>
            </ul>
          </nav>
        )}
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-lg-none"
          style={{ backgroundColor: "rgba(17, 20, 18, 0.55)", zIndex: 1070 }}
          role="dialog"
          aria-modal="true"
          aria-label="Mobile property filters"
        >
          <div
            className="bg-white h-100 p-4 overflow-auto ms-auto"
            style={{ width: "min(360px, 90vw)" }}
          >
            <div className="d-flex justify-content-end mb-2">
              <button
                type="button"
                className="btn btn-sm btn-outline-secondary d-inline-flex align-items-center gap-1"
                onClick={() => setMobileFiltersOpen(false)}
              >
                <X size={15} />
                <span>Done</span>
              </button>
            </div>
            {filterSidebarContent}
          </div>
        </div>
      )}
    </div>
  );
}
