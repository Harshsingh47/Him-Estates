"use client";

import { useState } from "react";
import {
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  Upload,
  Star,
  AlertCircle,
  Clock,
  Trash2,
} from "lucide-react";
import {
  PROPERTY_CATEGORIES,
  SELLER_TYPES,
  INDIA_STATES,
  HIMACHAL_DISTRICTS,
  AREA_UNITS,
  FURNISHING_OPTIONS,
  ROAD_CONNECTIVITY_OPTIONS,
  PROPERTY_STATUS_OPTIONS,
} from "@/lib/constants";
import { formatInrPrice, formatArea } from "@/lib/formatters";
import { getClientApiUrl } from "@/lib/api";

const STEPS = [
  { num: 1, title: "Seller Info" },
  { num: 2, title: "Property Info" },
  { num: 3, title: "Location" },
  { num: 4, title: "Specifications" },
  { num: 5, title: "Upload Media" },
  { num: 6, title: "Review & Submit" },
];

const INITIAL_FORM = {
  // Step 1
  sellerName: "",
  sellerPhone: "",
  sellerEmail: "",
  sellerType: "Owner",
  companyName: "",
  // Step 2
  title: "",
  categorySlug: "villas-cottages",
  subcategory: "Luxury villas",
  salePrice: "",
  priceNegotiability: "Negotiable",
  description: "",
  // Step 3
  state: "Himachal Pradesh",
  district: "Solan",
  city: "",
  locality: "",
  fullAddress: "",
  pinCode: "",
  mapCoordinates: "",
  // Step 4
  landAreaValue: "",
  landAreaUnit: "Bigha",
  builtUpAreaValue: "",
  builtUpAreaUnit: "Sq. Ft.",
  bedrooms: "",
  bathrooms: "",
  floors: "",
  furnishing: "Semi-Furnished",
  constructionStatus: "Ready to Move",
  roadAccess: "Blacktopped Link Road",
  waterAvailability: "24x7 Municipal + Storage",
  electricityAvailability: "Three-Phase Connection",
  parking: "",
  // Land-specific
  landUse: "Residential / Estate",
  terrainSlope: "Gentle Terraced Slope",
  roadWidth: "",
  landBoundaryInfo: "",
  // Hotel & Resort specific
  numberOfRooms: "",
  facilities: "",
  restaurantAvailability: "Yes",
  operationalStatus: "Operational",
  businessDetails: "",
  // Step 5
  coverImageIndex: 0,
  images: [],
  videoFileName: "",
  documentFileName: "",
  // Step 6
  acceptedTerms: false,
};

export default function MultiStepListingForm({ allowDraft = false, initialSeller = null }) {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState(() => ({
    ...INITIAL_FORM,
    sellerName: initialSeller?.sellerName || "",
    sellerPhone: initialSeller?.sellerPhone || "",
    sellerEmail: initialSeller?.sellerEmail || "",
    sellerType: initialSeller?.sellerType || "Owner",
    companyName: initialSeller?.companyName || "",
  }));
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [submittedRef, setSubmittedRef] = useState(null);
  const [submittedStatus, setSubmittedStatus] = useState("PENDING");

  const selectedCategory =
    PROPERTY_CATEGORIES.find((c) => c.slug === form.categorySlug) ||
    PROPERTY_CATEGORIES[0];

  const isLand = form.categorySlug === "land-plots";
  const isHotel = form.categorySlug === "hotels-resorts";
  const isResidentialOrVilla =
    form.categorySlug === "residential" || form.categorySlug === "villas-cottages";
  const isCommercialOrInvestment =
    form.categorySlug === "commercial" || form.categorySlug === "investment";

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const copy = { ...prev };
      delete copy[field];
      return copy;
    });
  }

  function handleCategoryChange(slug) {
    const cat = PROPERTY_CATEGORIES.find((c) => c.slug === slug);
    setForm((prev) => ({
      ...prev,
      categorySlug: slug,
      subcategory: cat?.subcategories?.[0] || "",
    }));
  }

  function handleImageSelect(e) {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const added = files.map((file) => ({
      name: file.name,
      sizeKb: Math.max(1, Math.round(file.size / 1024)),
      previewUrl: URL.createObjectURL(file),
      file,
    }));

    setForm((prev) => ({
      ...prev,
      images: [...prev.images, ...added].slice(0, 12),
    }));
    setErrors((prev) => {
      const copy = { ...prev };
      delete copy.images;
      return copy;
    });
  }

  function removeImage(index) {
    setForm((prev) => {
      const next = prev.images.filter((_, i) => i !== index);
      const nextCover =
        prev.coverImageIndex >= next.length ? 0 : prev.coverImageIndex;
      return { ...prev, images: next, coverImageIndex: nextCover };
    });
  }

  function validateStep(targetStep) {
    const nextErrors = {};

    if (targetStep === 1) {
      if (!form.sellerName.trim()) nextErrors.sellerName = "Full name is required.";
      if (!/^[6-9]\d{9}$/.test(form.sellerPhone.replace(/\D/g, "").slice(-10))) {
        nextErrors.sellerPhone = "Enter a valid 10-digit Indian mobile number.";
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.sellerEmail.trim())) {
        nextErrors.sellerEmail = "Enter a valid email address.";
      }
      if (
        (form.sellerType === "Agent" ||
          form.sellerType === "Broker" ||
          form.sellerType === "Builder") &&
        !form.companyName.trim()
      ) {
        nextErrors.companyName = "Company or agency name is required for agents, brokers, and builders.";
      }
    }

    if (targetStep === 2) {
      if (form.title.trim().length < 8) {
        nextErrors.title = "Enter a descriptive property title (minimum 8 characters).";
      }
      if (!form.salePrice || Number(form.salePrice) <= 0) {
        nextErrors.salePrice = "Enter a valid outright sale price in INR.";
      }
      if (form.description.trim().length < 30) {
        nextErrors.description = "Provide at least 30 characters describing the property.";
      }
    }

    if (targetStep === 3) {
      if (!form.state.trim()) nextErrors.state = "State is required.";
      if (!form.district.trim()) nextErrors.district = "District is required.";
      if (!form.city.trim()) nextErrors.city = "City / town is required.";
      if (!form.locality.trim()) nextErrors.locality = "Locality is required.";
      if (!form.fullAddress.trim()) nextErrors.fullAddress = "Full property address is required.";
      if (!/^\d{6}$/.test(form.pinCode.trim())) {
        nextErrors.pinCode = "Enter a valid 6-digit PIN code.";
      }
    }

    if (targetStep === 4) {
      if (!form.landAreaValue || Number(form.landAreaValue) <= 0) {
        nextErrors.landAreaValue = "Enter the land area value in your chosen unit.";
      }
      if (isHotel && (!form.numberOfRooms || Number(form.numberOfRooms) <= 0)) {
        nextErrors.numberOfRooms = "Enter total number of rooms/keys.";
      }
      if (!isLand && (!form.builtUpAreaValue || Number(form.builtUpAreaValue) <= 0)) {
        nextErrors.builtUpAreaValue = "Enter the built-up area.";
      }
    }

    if (targetStep === 6) {
      if (!form.acceptedTerms) {
        nextErrors.acceptedTerms = "Please accept the HimEstates listing terms to submit.";
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  function handleNext() {
    if (validateStep(step)) {
      setStep((s) => Math.min(6, s + 1));
    }
  }

  function handleBack() {
    setStep((s) => Math.max(1, s - 1));
  }

  async function submitListing(saveAsDraft = false) {
    if (!saveAsDraft && !validateStep(6)) return;

    setSubmitting(true);
    setSubmitError("");

    const UNIT_MAP = {
      Bigha: "BIGHA",
      Biswa: "BISWA",
      Marla: "MARLA",
      Kanal: "KANAL",
      Acre: "ACRE",
      "Sq. Ft.": "SQ_FT",
      "Sq. M.": "SQ_M",
    };
    const FURNISHING_MAP = {
      Unfurnished: "UNFURNISHED",
      "Semi-Furnished": "SEMI_FURNISHED",
      "Fully Furnished": "FULLY_FURNISHED",
    };
    const STATUS_MAP = {
      "Ready to Move": "READY_TO_MOVE",
      "Under Construction": "UNDER_CONSTRUCTION",
      "New Launch": "NEW_LAUNCH",
      Resale: "RESALE",
      "Freehold Open Land": "FREEHOLD_OPEN_LAND",
    };

    try {
      const uploadedImages = [];
      for (let i = 0; i < form.images.length; i += 1) {
        const img = form.images[i];
        if (!img.file) continue;
        const fd = new FormData();
        fd.append("file", img.file);
        fd.append("kind", "image");
        const upRes = await fetch(getClientApiUrl("/api/uploads"), {
          method: "POST",
          credentials: "include",
          body: fd,
        });
        const upJson = await upRes.json();
        if (!upRes.ok || !upJson.success) {
          throw new Error(upJson.error?.message || `Failed to upload ${img.name}`);
        }
        uploadedImages.push({
          url: upJson.data.url,
          altText: form.title,
          isCover: i === form.coverImageIndex,
        });
      }

      const categorySpecsJson = isLand
        ? {
            landUse: form.landUse,
            terrainSlope: form.terrainSlope,
            roadWidth: form.roadWidth,
            landBoundaryInfo: form.landBoundaryInfo,
          }
        : isHotel
        ? {
            numberOfRooms: form.numberOfRooms,
            facilities: form.facilities,
            restaurantAvailability: form.restaurantAvailability,
            operationalStatus: form.operationalStatus,
            businessDetails: form.businessDetails,
          }
        : null;

      const payload = {
        title: form.title.trim(),
        categorySlug: form.categorySlug,
        subcategory: form.subcategory,
        description: form.description.trim(),
        priceInr: Number(form.salePrice),
        priceNegotiability: form.priceNegotiability === "Fixed" ? "FIXED" : "NEGOTIABLE",
        sellerType: form.sellerType.toUpperCase(),
        sellerName: form.sellerName.trim(),
        sellerPhone: form.sellerPhone.replace(/\D/g, "").slice(-10),
        sellerEmail: form.sellerEmail.trim(),
        companyName: form.companyName.trim() || undefined,
        country: "India",
        state: form.state,
        district: form.district,
        city: form.city.trim(),
        locality: form.locality.trim(),
        fullAddress: form.fullAddress.trim(),
        pinCode: form.pinCode.trim(),
        landAreaValue: Number(form.landAreaValue),
        landAreaUnit: UNIT_MAP[form.landAreaUnit] || "BIGHA",
        builtUpAreaValue: !isLand && form.builtUpAreaValue ? Number(form.builtUpAreaValue) : null,
        builtUpAreaUnit: !isLand && form.builtUpAreaValue ? (UNIT_MAP[form.builtUpAreaUnit] || "SQ_FT") : null,
        bedrooms: form.bedrooms ? Number(form.bedrooms) : null,
        bathrooms: form.bathrooms ? Number(form.bathrooms) : null,
        floors: form.floors ? Number(form.floors) : null,
        parking: form.parking || null,
        furnishing: isLand ? "NOT_APPLICABLE" : (FURNISHING_MAP[form.furnishing] || null),
        constructionStatus: STATUS_MAP[form.constructionStatus] || null,
        roadConnectivity: form.roadAccess,
        roadWidth: form.roadWidth || null,
        waterAvailability: form.waterAvailability,
        electricityAvailability: form.electricityAvailability,
        categorySpecsJson,
        images: uploadedImages,
        saveAsDraft,
      };

      const resp = await fetch(getClientApiUrl("/api/properties"), {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await resp.json();

      if (!resp.ok || !json.success) {
        throw new Error(json.error?.message || "Failed to submit property listing.");
      }

      setSubmittedStatus(json.data.status || "PENDING");
      setSubmittedRef(json.data.propertyCode);
    } catch (err) {
      setSubmitError(err?.message || "An error occurred while submitting your listing.");
    } finally {
      setSubmitting(false);
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    submitListing(false);
  }

  if (submittedRef) {
    return (
      <div
        className="p-4 p-md-5 rounded-3 border bg-white text-center"
        style={{ borderColor: "var(--him-border)" }}
        role="status"
      >
        <div
          className="rounded-circle d-inline-flex align-items-center justify-content-center mb-3"
          style={{
            width: "64px",
            height: "64px",
            backgroundColor: "var(--him-green-50)",
            color: "var(--him-green-700)",
          }}
        >
          <CheckCircle2 size={32} />
        </div>

        <div className="mb-3">
          <span
            className="badge rounded-pill px-3 py-2 fw-semibold d-inline-flex align-items-center gap-1"
            style={{
              backgroundColor: "var(--him-gold-50)",
              color: "var(--him-gold-700)",
              border: "1px solid rgba(192, 149, 70, 0.45)",
            }}
          >
            <Clock size={14} />
            <span>Initial Status: {submittedStatus === "DRAFT" ? "DRAFT" : "PENDING REVIEW"}</span>
          </span>
        </div>

        <h2 className="h3 him-font-display fw-semibold mb-3">
          Submission Reference: {submittedRef}
        </h2>
        <p className="mx-auto mb-4" style={{ maxWidth: "600px", color: "var(--him-text-primary)", fontSize: "1.05rem", lineHeight: 1.65 }}>
          {submittedStatus === "DRAFT"
            ? "Your property draft has been saved. You can complete and submit it for review anytime from My Listings."
            : "Your property has been submitted successfully. Our team will review your listing and notify you once it is approved."}
        </p>

        <div
          className="p-3 rounded-2 border mx-auto mb-4 text-start small"
          style={{
            maxWidth: "560px",
            backgroundColor: "var(--him-offwhite)",
            borderColor: "var(--him-border)",
            color: "var(--him-text-muted)",
          }}
        >
          <strong>Summary Submitted:</strong> {form.title} · {selectedCategory.name} ({form.subcategory}) ·{" "}
          {form.locality}, {form.city}, {form.district} ·{" "}
          {formatInrPrice(Number(form.salePrice))}
        </div>

        <button
          type="button"
          onClick={() => {
            setForm(INITIAL_FORM);
            setStep(1);
            setSubmittedRef(null);
          }}
          className="him-btn-outline"
        >
          Submit Another Property
        </button>
      </div>
    );
  }

  return (
    <div className="p-4 p-md-5 rounded-3 border bg-white shadow-sm" style={{ borderColor: "var(--him-border)" }}>
      {/* Stepper Header */}
      <div className="row g-2 mb-4 pb-3 border-bottom" style={{ borderColor: "var(--him-border)" }}>
        {STEPS.map((s) => {
          const isActive = step === s.num;
          const isDone = step > s.num;
          return (
            <div key={s.num} className="col-6 col-md-4 col-lg-2">
              <div className={`him-step-pill ${isActive ? "active" : ""} ${isDone ? "done" : ""}`}>
                <span
                  className="rounded-circle d-inline-flex align-items-center justify-content-center flex-shrink-0"
                  style={{
                    width: "24px",
                    height: "24px",
                    fontSize: "0.78rem",
                    backgroundColor: isActive
                      ? "var(--him-green-700)"
                      : isDone
                      ? "var(--him-success)"
                      : "var(--him-offwhite)",
                    color: isActive || isDone ? "#FFFFFF" : "var(--him-text-muted)",
                  }}
                >
                  {isDone ? "✓" : s.num}
                </span>
                <span className="text-truncate">{s.title}</span>
              </div>
            </div>
          );
        })}
      </div>

      <form onSubmit={handleSubmit} noValidate>
        {/* STEP 1: Seller Information */}
        {step === 1 && (
          <div className="row g-3">
            <div className="col-12">
              <h2 className="h4 him-font-display fw-semibold mb-1">Step 1: Seller Information</h2>
              <p className="small mb-3" style={{ color: "var(--him-text-muted)" }}>
                Your contact details are strictly used by the HimEstates verification team and are never displayed publicly to buyers.
              </p>
            </div>

            <div className="col-md-6">
              <label className="form-label small fw-semibold">Full Name *</label>
              <input
                type="text"
                className="form-control him-input"
                placeholder="e.g. Vikramaditya Sharma"
                value={form.sellerName}
                onChange={(e) => updateField("sellerName", e.target.value)}
              />
              {errors.sellerName && <div className="text-danger small mt-1">{errors.sellerName}</div>}
            </div>

            <div className="col-md-6">
              <label className="form-label small fw-semibold">Mobile Number *</label>
              <input
                type="tel"
                className="form-control him-input"
                placeholder="10-digit mobile number"
                value={form.sellerPhone}
                onChange={(e) => updateField("sellerPhone", e.target.value)}
              />
              {errors.sellerPhone && <div className="text-danger small mt-1">{errors.sellerPhone}</div>}
            </div>

            <div className="col-md-6">
              <label className="form-label small fw-semibold">Email Address *</label>
              <input
                type="email"
                className="form-control him-input"
                placeholder="you@example.com"
                value={form.sellerEmail}
                onChange={(e) => updateField("sellerEmail", e.target.value)}
              />
              {errors.sellerEmail && <div className="text-danger small mt-1">{errors.sellerEmail}</div>}
            </div>

            <div className="col-md-6">
              <label className="form-label small fw-semibold">Seller Type *</label>
              <select
                className="form-select him-select"
                value={form.sellerType}
                onChange={(e) => updateField("sellerType", e.target.value)}
              >
                {SELLER_TYPES.map((type) => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>

            {form.sellerType !== "Owner" && (
              <div className="col-md-12">
                <label className="form-label small fw-semibold">Company / Agency / Developer Name *</label>
                <input
                  type="text"
                  className="form-control him-input"
                  placeholder="Enter registered firm or business name"
                  value={form.companyName}
                  onChange={(e) => updateField("companyName", e.target.value)}
                />
                {errors.companyName && <div className="text-danger small mt-1">{errors.companyName}</div>}
              </div>
            )}
          </div>
        )}

        {/* STEP 2: Property Information */}
        {step === 2 && (
          <div className="row g-3">
            <div className="col-12">
              <h2 className="h4 him-font-display fw-semibold mb-1">Step 2: Property Information</h2>
              <p className="small mb-3" style={{ color: "var(--him-text-muted)" }}>
                HimEstates accepts outright sale listings only (no rentals or PG listings).
              </p>
            </div>

            <div className="col-12">
              <label className="form-label small fw-semibold">Property Title *</label>
              <input
                type="text"
                className="form-control him-input"
                placeholder="e.g. Sunlit 4BHK Cedar & Stone Villa in Garkhal, Kasauli"
                value={form.title}
                onChange={(e) => updateField("title", e.target.value)}
              />
              {errors.title && <div className="text-danger small mt-1">{errors.title}</div>}
            </div>

            <div className="col-md-6">
              <label className="form-label small fw-semibold">Property Category *</label>
              <select
                className="form-select him-select"
                value={form.categorySlug}
                onChange={(e) => handleCategoryChange(e.target.value)}
              >
                {PROPERTY_CATEGORIES.map((cat) => (
                  <option key={cat.slug} value={cat.slug}>{cat.name}</option>
                ))}
              </select>
            </div>

            <div className="col-md-6">
              <label className="form-label small fw-semibold">Subcategory *</label>
              <select
                className="form-select him-select"
                value={form.subcategory}
                onChange={(e) => updateField("subcategory", e.target.value)}
              >
                {selectedCategory.subcategories.map((sub) => (
                  <option key={sub} value={sub}>{sub}</option>
                ))}
              </select>
            </div>

            <div className="col-md-6">
              <label className="form-label small fw-semibold">Outright Sale Price (INR ₹) *</label>
              <input
                type="number"
                min="100000"
                step="50000"
                className="form-control him-input him-tabular"
                placeholder="e.g. 25000000"
                value={form.salePrice}
                onChange={(e) => updateField("salePrice", e.target.value)}
              />
              {form.salePrice > 0 && (
                <div className="small mt-1 fw-medium" style={{ color: "var(--him-green-700)" }}>
                  Formatted: {formatInrPrice(Number(form.salePrice))}
                </div>
              )}
              {errors.salePrice && <div className="text-danger small mt-1">{errors.salePrice}</div>}
            </div>

            <div className="col-md-6">
              <label className="form-label small fw-semibold">Pricing Terms *</label>
              <select
                className="form-select him-select"
                value={form.priceNegotiability}
                onChange={(e) => updateField("priceNegotiability", e.target.value)}
              >
                <option value="Negotiable">Negotiable</option>
                <option value="Fixed">Fixed Price</option>
              </select>
            </div>

            <div className="col-12">
              <label className="form-label small fw-semibold">Property Description *</label>
              <textarea
                rows={4}
                className="form-control him-input"
                placeholder="Describe views, construction quality, surroundings, approach road, and unique highlights..."
                value={form.description}
                onChange={(e) => updateField("description", e.target.value)}
              />
              {errors.description && <div className="text-danger small mt-1">{errors.description}</div>}
            </div>
          </div>
        )}

        {/* STEP 3: Location */}
        {step === 3 && (
          <div className="row g-3">
            <div className="col-12">
              <h2 className="h4 him-font-display fw-semibold mb-1">Step 3: Property Location</h2>
              <p className="small mb-3" style={{ color: "var(--him-text-muted)" }}>
                Accurate location hierarchy enables buyers to discover your listing across district and locality filters.
              </p>
            </div>

            <div className="col-md-6">
              <label className="form-label small fw-semibold">State *</label>
              <select
                className="form-select him-select"
                value={form.state}
                onChange={(e) => updateField("state", e.target.value)}
              >
                {INDIA_STATES.map((st) => (
                  <option key={st} value={st}>{st}</option>
                ))}
              </select>
              {errors.state && <div className="text-danger small mt-1">{errors.state}</div>}
            </div>

            <div className="col-md-6">
              <label className="form-label small fw-semibold">District *</label>
              {form.state === "Himachal Pradesh" ? (
                <select
                  className="form-select him-select"
                  value={form.district}
                  onChange={(e) => updateField("district", e.target.value)}
                >
                  {HIMACHAL_DISTRICTS.map((dist) => (
                    <option key={dist} value={dist}>{dist}</option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  className="form-control him-input"
                  placeholder="Enter district"
                  value={form.district}
                  onChange={(e) => updateField("district", e.target.value)}
                />
              )}
              {errors.district && <div className="text-danger small mt-1">{errors.district}</div>}
            </div>

            <div className="col-md-6">
              <label className="form-label small fw-semibold">City / Town *</label>
              <input
                type="text"
                className="form-control him-input"
                placeholder="e.g. Kasauli, Mashobra, Manali"
                value={form.city}
                onChange={(e) => updateField("city", e.target.value)}
              />
              {errors.city && <div className="text-danger small mt-1">{errors.city}</div>}
            </div>

            <div className="col-md-6">
              <label className="form-label small fw-semibold">Locality / Mauza *</label>
              <input
                type="text"
                className="form-control him-input"
                placeholder="e.g. Garkhal Ridge, Prini"
                value={form.locality}
                onChange={(e) => updateField("locality", e.target.value)}
              />
              {errors.locality && <div className="text-danger small mt-1">{errors.locality}</div>}
            </div>

            <div className="col-md-8">
              <label className="form-label small fw-semibold">Full Street / Khasra Reference Address *</label>
              <input
                type="text"
                className="form-control him-input"
                placeholder="Plot/House detail, landmark, approach road"
                value={form.fullAddress}
                onChange={(e) => updateField("fullAddress", e.target.value)}
              />
              {errors.fullAddress && <div className="text-danger small mt-1">{errors.fullAddress}</div>}
            </div>

            <div className="col-md-4">
              <label className="form-label small fw-semibold">PIN Code *</label>
              <input
                type="text"
                maxLength={6}
                className="form-control him-input him-tabular"
                placeholder="e.g. 173201"
                value={form.pinCode}
                onChange={(e) => updateField("pinCode", e.target.value)}
              />
              {errors.pinCode && <div className="text-danger small mt-1">{errors.pinCode}</div>}
            </div>

            <div className="col-12">
              <label className="form-label small fw-semibold">Map Pin / Google Maps Coordinates (Optional)</label>
              <input
                type="text"
                className="form-control him-input"
                placeholder="e.g. 30.9013, 76.9649 or Google Maps pin URL"
                value={form.mapCoordinates}
                onChange={(e) => updateField("mapCoordinates", e.target.value)}
              />
            </div>
          </div>
        )}

        {/* STEP 4: Category-Aware Property Specifications */}
        {step === 4 && (
          <div className="row g-3">
            <div className="col-12">
              <h2 className="h4 him-font-display fw-semibold mb-1">
                Step 4: Specifications for {selectedCategory.name}
              </h2>
              <p className="small mb-3" style={{ color: "var(--him-text-muted)" }}>
                Enter measurements in the exact local or standard unit applicable to your revenue record (Bigha, Biswa, Marla, Kanal, Acre, Sq. Ft., or Sq. M.).
              </p>
            </div>

            {/* Land Area + Local HP Unit */}
            <div className="col-md-3">
              <label className="form-label small fw-semibold">Total Land Area *</label>
              <input
                type="number"
                min="0.1"
                step="0.01"
                className="form-control him-input him-tabular"
                placeholder="e.g. 4.5"
                value={form.landAreaValue}
                onChange={(e) => updateField("landAreaValue", e.target.value)}
              />
              {errors.landAreaValue && <div className="text-danger small mt-1">{errors.landAreaValue}</div>}
            </div>

            <div className="col-md-3">
              <label className="form-label small fw-semibold">Measurement Unit *</label>
              <select
                className="form-select him-select"
                value={form.landAreaUnit}
                onChange={(e) => updateField("landAreaUnit", e.target.value)}
              >
                {AREA_UNITS.map((unit) => (
                  <option key={unit.value} value={unit.value}>{unit.label}</option>
                ))}
              </select>
            </div>

            {!isLand && (
              <>
                <div className="col-md-3">
                  <label className="form-label small fw-semibold">Built-Up Area *</label>
                  <input
                    type="number"
                    min="1"
                    className="form-control him-input him-tabular"
                    placeholder="e.g. 3200"
                    value={form.builtUpAreaValue}
                    onChange={(e) => updateField("builtUpAreaValue", e.target.value)}
                  />
                  {errors.builtUpAreaValue && <div className="text-danger small mt-1">{errors.builtUpAreaValue}</div>}
                </div>

                <div className="col-md-3">
                  <label className="form-label small fw-semibold">Built-Up Unit</label>
                  <select
                    className="form-select him-select"
                    value={form.builtUpAreaUnit}
                    onChange={(e) => updateField("builtUpAreaUnit", e.target.value)}
                  >
                    <option value="Sq. Ft.">Square Feet (Sq. Ft.)</option>
                    <option value="Sq. M.">Square Metres (Sq. M.)</option>
                  </select>
                </div>
              </>
            )}

            {/* Residential & Villas fields */}
            {isResidentialOrVilla && (
              <>
                <div className="col-md-3">
                  <label className="form-label small fw-semibold">Bedrooms</label>
                  <input
                    type="number"
                    min="1"
                    className="form-control him-input"
                    value={form.bedrooms}
                    onChange={(e) => updateField("bedrooms", e.target.value)}
                  />
                </div>
                <div className="col-md-3">
                  <label className="form-label small fw-semibold">Bathrooms</label>
                  <input
                    type="number"
                    min="1"
                    className="form-control him-input"
                    value={form.bathrooms}
                    onChange={(e) => updateField("bathrooms", e.target.value)}
                  />
                </div>
                <div className="col-md-3">
                  <label className="form-label small fw-semibold">Floors</label>
                  <input
                    type="number"
                    min="1"
                    className="form-control him-input"
                    value={form.floors}
                    onChange={(e) => updateField("floors", e.target.value)}
                  />
                </div>
                <div className="col-md-3">
                  <label className="form-label small fw-semibold">Furnishing</label>
                  <select
                    className="form-select him-select"
                    value={form.furnishing}
                    onChange={(e) => updateField("furnishing", e.target.value)}
                  >
                    {FURNISHING_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                </div>
              </>
            )}

            {/* Commercial & Investment extra structure fields */}
            {isCommercialOrInvestment && (
              <>
                <div className="col-md-4">
                  <label className="form-label small fw-semibold">Floors / Levels</label>
                  <input
                    type="number"
                    min="1"
                    className="form-control him-input"
                    value={form.floors}
                    onChange={(e) => updateField("floors", e.target.value)}
                  />
                </div>
                <div className="col-md-4">
                  <label className="form-label small fw-semibold">Washrooms</label>
                  <input
                    type="number"
                    min="0"
                    className="form-control him-input"
                    value={form.bathrooms}
                    onChange={(e) => updateField("bathrooms", e.target.value)}
                  />
                </div>
                <div className="col-md-4">
                  <label className="form-label small fw-semibold">Furnishing</label>
                  <select
                    className="form-select him-select"
                    value={form.furnishing}
                    onChange={(e) => updateField("furnishing", e.target.value)}
                  >
                    {FURNISHING_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                </div>
              </>
            )}

            {/* Land-Specific Fields */}
            {isLand && (
              <>
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Land Use Classification</label>
                  <input
                    type="text"
                    className="form-control him-input"
                    placeholder="e.g. Residential / Orchard / Agricultural / Commercial"
                    value={form.landUse}
                    onChange={(e) => updateField("landUse", e.target.value)}
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Terrain / Slope</label>
                  <input
                    type="text"
                    className="form-control him-input"
                    placeholder="e.g. Flat, Gentle Terraced Slope, Ridge Top"
                    value={form.terrainSlope}
                    onChange={(e) => updateField("terrainSlope", e.target.value)}
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Approach Road Width</label>
                  <input
                    type="text"
                    className="form-control him-input"
                    placeholder="e.g. 20 ft Paved Road"
                    value={form.roadWidth}
                    onChange={(e) => updateField("roadWidth", e.target.value)}
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Land Boundary Information</label>
                  <input
                    type="text"
                    className="form-control him-input"
                    placeholder="e.g. Dry-stone wall & corner demarcation complete"
                    value={form.landBoundaryInfo}
                    onChange={(e) => updateField("landBoundaryInfo", e.target.value)}
                  />
                </div>
              </>
            )}

            {/* Hotels & Resorts Specific Fields */}
            {isHotel && (
              <>
                <div className="col-md-4">
                  <label className="form-label small fw-semibold">Number of Rooms / Keys *</label>
                  <input
                    type="number"
                    min="1"
                    className="form-control him-input"
                    placeholder="e.g. 22"
                    value={form.numberOfRooms}
                    onChange={(e) => updateField("numberOfRooms", e.target.value)}
                  />
                  {errors.numberOfRooms && <div className="text-danger small mt-1">{errors.numberOfRooms}</div>}
                </div>
                <div className="col-md-4">
                  <label className="form-label small fw-semibold">Restaurant Availability</label>
                  <select
                    className="form-select him-select"
                    value={form.restaurantAvailability}
                    onChange={(e) => updateField("restaurantAvailability", e.target.value)}
                  >
                    <option value="Yes">Yes — Operational Dining</option>
                    <option value="Kitchen Space Only">Kitchen Provision Only</option>
                    <option value="No">No</option>
                  </select>
                </div>
                <div className="col-md-4">
                  <label className="form-label small fw-semibold">Operational Status</label>
                  <select
                    className="form-select him-select"
                    value={form.operationalStatus}
                    onChange={(e) => updateField("operationalStatus", e.target.value)}
                  >
                    <option value="Operational">Fully Operational</option>
                    <option value="Newly Built Ready">Newly Built / Pre-Opening</option>
                    <option value="Under Renovation">Under Upgrade</option>
                  </select>
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Hospitality Facilities</label>
                  <input
                    type="text"
                    className="form-control him-input"
                    placeholder="e.g. Spa, Conference Hall, Lawn, Staff Block"
                    value={form.facilities}
                    onChange={(e) => updateField("facilities", e.target.value)}
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Business & Licensing Details</label>
                  <input
                    type="text"
                    className="form-control him-input"
                    placeholder="e.g. Tourism Reg., Fire NOC, FSSAI active"
                    value={form.businessDetails}
                    onChange={(e) => updateField("businessDetails", e.target.value)}
                  />
                </div>
              </>
            )}

            {/* Common Infrastructure */}
            <div className="col-md-4">
              <label className="form-label small fw-semibold">Construction / Property Status</label>
              <select
                className="form-select him-select"
                value={form.constructionStatus}
                onChange={(e) => updateField("constructionStatus", e.target.value)}
              >
                {PROPERTY_STATUS_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>

            <div className="col-md-4">
              <label className="form-label small fw-semibold">Road Connectivity</label>
              <select
                className="form-select him-select"
                value={form.roadAccess}
                onChange={(e) => updateField("roadAccess", e.target.value)}
              >
                {ROAD_CONNECTIVITY_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>

            <div className="col-md-4">
              <label className="form-label small fw-semibold">Parking Capacity</label>
              <input
                type="text"
                className="form-control him-input"
                placeholder="e.g. 3 Cars / 12 Bays"
                value={form.parking}
                onChange={(e) => updateField("parking", e.target.value)}
              />
            </div>

            <div className="col-md-6">
              <label className="form-label small fw-semibold">Water Availability</label>
              <input
                type="text"
                className="form-control him-input"
                value={form.waterAvailability}
                onChange={(e) => updateField("waterAvailability", e.target.value)}
              />
            </div>

            <div className="col-md-6">
              <label className="form-label small fw-semibold">Electricity Availability</label>
              <input
                type="text"
                className="form-control him-input"
                value={form.electricityAvailability}
                onChange={(e) => updateField("electricityAvailability", e.target.value)}
              />
            </div>
          </div>
        )}

        {/* STEP 5: Upload Media */}
        {step === 5 && (
          <div className="row g-4">
            <div className="col-12">
              <h2 className="h4 him-font-display fw-semibold mb-1">Step 5: Upload Media & Optional Documents</h2>
              <p className="small mb-0" style={{ color: "var(--him-text-muted)" }}>
                Add crisp daytime photographs, select your cover image, and optionally attach a property video or verification document (documents are visible to administrators only).
              </p>
            </div>

            <div className="col-12">
              <label
                htmlFor="property-images-input"
                className="d-block p-4 rounded-3 border text-center"
                style={{
                  borderStyle: "dashed",
                  borderColor: "var(--him-green-700)",
                  backgroundColor: "var(--him-green-50)",
                  cursor: "pointer",
                }}
              >
                <Upload size={26} className="mb-2" style={{ color: "var(--him-green-700)" }} />
                <div className="fw-semibold" style={{ color: "var(--him-green-800)" }}>
                  Select Multiple Property Images
                </div>
                <div className="small" style={{ color: "var(--him-text-muted)" }}>
                  JPG, PNG, or WebP · Up to 12 photos · Choose any image as Cover
                </div>
                <input
                  id="property-images-input"
                  type="file"
                  accept="image/*"
                  multiple
                  className="d-none"
                  onChange={handleImageSelect}
                />
              </label>

              {form.images.length > 0 && (
                <div className="row g-3 mt-2">
                  {form.images.map((img, idx) => {
                    const isCover = form.coverImageIndex === idx;
                    return (
                      <div key={`${img.name}-${idx}`} className="col-6 col-md-3">
                        <div
                          className="rounded-2 border overflow-hidden bg-white h-100 d-flex flex-column"
                          style={{
                            borderColor: isCover ? "var(--him-gold-500)" : "var(--him-border)",
                            borderWidth: isCover ? "2px" : "1px",
                          }}
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={img.previewUrl}
                            alt={img.name}
                            style={{ width: "100%", height: "110px", objectFit: "cover" }}
                          />
                          <div className="p-2 d-flex align-items-center justify-content-between gap-1 small">
                            <button
                              type="button"
                              onClick={() => updateField("coverImageIndex", idx)}
                              className="btn btn-sm p-1 d-inline-flex align-items-center gap-1"
                              style={{
                                color: isCover ? "var(--him-gold-700)" : "var(--him-text-muted)",
                                fontSize: "0.75rem",
                              }}
                            >
                              <Star size={13} fill={isCover ? "#C09546" : "none"} />
                              <span>{isCover ? "Cover" : "Set Cover"}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => removeImage(idx)}
                              className="btn btn-sm p-1 text-danger"
                              aria-label={`Remove ${img.name}`}
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="col-md-6">
              <label className="form-label small fw-semibold">Property Walkthrough Video (Optional)</label>
              <input
                type="file"
                accept="video/*"
                className="form-control him-input"
                onChange={(e) =>
                  updateField("videoFileName", e.target.files?.[0]?.name || "")
                }
              />
              {form.videoFileName && (
                <div className="small mt-1" style={{ color: "var(--him-green-700)" }}>
                  Selected: {form.videoFileName}
                </div>
              )}
            </div>

            <div className="col-md-6">
              <label className="form-label small fw-semibold">
                Title / Revenue Document (Optional · Admin Only)
              </label>
              <input
                type="file"
                accept=".pdf,image/*"
                className="form-control him-input"
                onChange={(e) =>
                  updateField("documentFileName", e.target.files?.[0]?.name || "")
                }
              />
              {form.documentFileName && (
                <div className="small mt-1" style={{ color: "var(--him-green-700)" }}>
                  Attached privately: {form.documentFileName}
                </div>
              )}
            </div>
          </div>
        )}

        {/* STEP 6: Review and Submit */}
        {step === 6 && (
          <div className="row g-4">
            <div className="col-12">
              <h2 className="h4 him-font-display fw-semibold mb-1">Step 6: Review & Submit Listing</h2>
              <p className="small mb-0" style={{ color: "var(--him-text-muted)" }}>
                Verify your listing details below. Every submission enters with <strong>PENDING</strong> status for editorial review.
              </p>
            </div>

            <div className="col-12">
              <div className="p-4 rounded-3 border" style={{ backgroundColor: "var(--him-offwhite)", borderColor: "var(--him-border)" }}>
                <div className="row g-3 small">
                  <div className="col-md-6">
                    <div className="text-muted">Property Title</div>
                    <div className="fw-semibold">{form.title}</div>
                  </div>
                  <div className="col-md-6">
                    <div className="text-muted">Category & Subcategory</div>
                    <div className="fw-semibold">{selectedCategory.name} · {form.subcategory}</div>
                  </div>
                  <div className="col-md-6">
                    <div className="text-muted">Sale Price</div>
                    <div className="fw-semibold him-tabular" style={{ color: "var(--him-green-700)" }}>
                      {formatInrPrice(Number(form.salePrice))} ({form.priceNegotiability})
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="text-muted">Location</div>
                    <div className="fw-semibold">
                      {form.locality}, {form.city}, {form.district}, {form.state} - {form.pinCode}
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="text-muted">Area</div>
                    <div className="fw-semibold him-tabular">
                      Land: {formatArea(form.landAreaValue, form.landAreaUnit)}
                      {!isLand && form.builtUpAreaValue
                        ? ` · Built-up: ${formatArea(form.builtUpAreaValue, form.builtUpAreaUnit)}`
                        : ""}
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="text-muted">Submitted By (Private)</div>
                    <div className="fw-semibold">
                      {form.sellerName} ({form.sellerType})
                      {form.companyName ? ` · ${form.companyName}` : ""}
                    </div>
                  </div>
                  <div className="col-12">
                    <div className="text-muted">Description</div>
                    <div>{form.description}</div>
                  </div>
                  <div className="col-12">
                    <div className="text-muted">Attachments</div>
                    <div>
                      {form.images.length} photo(s) · Video: {form.videoFileName || "None"} · Document: {form.documentFileName || "None"}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-12">
              <div className="form-check">
                <input
                  id="terms-accept"
                  type="checkbox"
                  className="form-check-input"
                  checked={form.acceptedTerms}
                  onChange={(e) => updateField("acceptedTerms", e.target.checked)}
                />
                <label htmlFor="terms-accept" className="form-check-label small">
                  I confirm that this property is genuinely available for outright sale, the submitted
                  details are accurate, and I agree to the HimEstates Terms & Conditions and centralized
                  enquiry handling policy.
                </label>
              </div>
              {errors.acceptedTerms && (
                <div className="text-danger small mt-1 d-flex align-items-center gap-1">
                  <AlertCircle size={14} />
                  <span>{errors.acceptedTerms}</span>
                </div>
              )}
            </div>
            {submitError && (
              <div className="col-12">
                <div className="alert alert-danger py-2 small mb-0" role="alert">
                  {submitError}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Navigation Controls */}
        <div className="d-flex justify-content-between align-items-center mt-4 pt-3 border-top" style={{ borderColor: "var(--him-border)" }}>
          {step > 1 ? (
            <button type="button" onClick={handleBack} disabled={submitting} className="him-btn-outline">
              <ChevronLeft size={16} />
              <span>Previous Step</span>
            </button>
          ) : (
            <span className="small" style={{ color: "var(--him-text-muted)" }}>
              Step {step} of {STEPS.length}
            </span>
          )}

          {step < 6 ? (
            <button type="button" onClick={handleNext} className="him-btn-primary">
              <span>Continue</span>
              <ChevronRight size={16} />
            </button>
          ) : (
            <div className="d-flex flex-wrap gap-2">
              {allowDraft && (
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => submitListing(true)}
                  className="him-btn-outline"
                >
                  Save as Draft
                </button>
              )}
              <button type="submit" disabled={submitting} className="him-btn-primary">
                <CheckCircle2 size={16} />
                <span>{submitting ? "Submitting Property..." : "Submit Property for Review"}</span>
              </button>
            </div>
          )}
        </div>
      </form>
    </div>
  );
}
