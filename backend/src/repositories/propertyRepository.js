import { prisma } from "../db/prisma.js";

const UNIT_DISPLAY = {
  BIGHA: "Bigha",
  BISWA: "Biswa",
  MARLA: "Marla",
  KANAL: "Kanal",
  ACRE: "Acre",
  SQ_FT: "Sq. Ft.",
  SQ_M: "Sq. M.",
};

const NEGOTIABILITY_DISPLAY = {
  FIXED: "Fixed",
  NEGOTIABLE: "Negotiable",
};

const FURNISHING_DISPLAY = {
  UNFURNISHED: "Unfurnished",
  SEMI_FURNISHED: "Semi-Furnished",
  FULLY_FURNISHED: "Fully Furnished",
  NOT_APPLICABLE: null,
};

const CONSTRUCTION_DISPLAY = {
  READY_TO_MOVE: "Ready to Move",
  UNDER_CONSTRUCTION: "Under Construction",
  NEW_LAUNCH: "New Launch",
  RESALE: "Resale",
  FREEHOLD_OPEN_LAND: "Freehold Open Land",
};

export const UNIT_TO_ENUM = {
  Bigha: "BIGHA",
  Biswa: "BISWA",
  Marla: "MARLA",
  Kanal: "KANAL",
  Acre: "ACRE",
  "Sq. Ft.": "SQ_FT",
  "Sq. M.": "SQ_M",
  BIGHA: "BIGHA",
  BISWA: "BISWA",
  MARLA: "MARLA",
  KANAL: "KANAL",
  ACRE: "ACRE",
  SQ_FT: "SQ_FT",
  SQ_M: "SQ_M",
};

export const FURNISHING_TO_ENUM = {
  Unfurnished: "UNFURNISHED",
  "Semi-Furnished": "SEMI_FURNISHED",
  "Fully Furnished": "FULLY_FURNISHED",
};

export const CONSTRUCTION_TO_ENUM = {
  "Ready to Move": "READY_TO_MOVE",
  "Under Construction": "UNDER_CONSTRUCTION",
  "New Launch": "NEW_LAUNCH",
  Resale: "RESALE",
  "Freehold Open Land": "FREEHOLD_OPEN_LAND",
};

export function toPublicPropertyDto(p) {
  const images = (p.images || []).map((img) => ({
    id: img.id,
    url: img.url,
    alt: img.altText || p.title,
    isCover: img.isCover,
  }));
  const cover = images.find((i) => i.isCover) || images[0];
  const firstVideo = p.videos?.[0] || null;

  return {
    id: p.id,
    propertyId: p.propertyCode,
    slug: p.slug,
    title: p.title,
    categorySlug: p.category?.slug || "",
    categoryName: p.category?.name || "",
    subcategory: p.subcategory?.name || "",
    priceInr: Number(p.priceInr),
    priceNegotiability: NEGOTIABILITY_DISPLAY[p.priceNegotiability] || "Negotiable",
    state: p.state,
    district: p.district,
    city: p.city,
    locality: p.locality,
    address: p.fullAddress,
    pinCode: p.pinCode,
    landAreaValue: Number(p.landAreaValue),
    landAreaUnit: UNIT_DISPLAY[p.landAreaUnit] || p.landAreaUnit,
    builtUpAreaValue: p.builtUpAreaValue !== null ? Number(p.builtUpAreaValue) : null,
    builtUpAreaUnit: p.builtUpAreaUnit ? UNIT_DISPLAY[p.builtUpAreaUnit] || p.builtUpAreaUnit : null,
    bedrooms: p.bedrooms,
    bathrooms: p.bathrooms,
    floors: p.floors,
    parking: p.parking,
    furnishing: p.furnishing ? FURNISHING_DISPLAY[p.furnishing] || null : null,
    constructionStatus: p.constructionStatus
      ? CONSTRUCTION_DISPLAY[p.constructionStatus] || null
      : null,
    roadConnectivity: p.roadConnectivity,
    roadWidth: p.roadWidth,
    waterAvailability: p.waterAvailability,
    electricityAvailability: p.electricityAvailability,
    isFeatured: Boolean(p.isFeatured),
    status: p.status,
    createdAt: p.createdAt instanceof Date ? p.createdAt.toISOString() : p.createdAt,
    coverImage: cover?.url || "/images/hero-himalayas.jpg",
    images: images.length > 0 ? images : [{ url: "/images/hero-himalayas.jpg", alt: p.title }],
    video: firstVideo
      ? {
          title: firstVideo.title || "Property Walkthrough",
          url: firstVideo.url,
          poster: firstVideo.thumbnailUrl || cover?.url,
          duration: firstVideo.durationText || "02:00",
          note: firstVideo.note || "Walkthrough preview available.",
        }
      : null,
    description: p.description,
    amenities: (p.amenities || []).map((a) => a.name),
    categorySpecs: p.categorySpecsJson || null,
  };
}

const PUBLIC_INCLUDE = {
  category: { select: { id: true, name: true, slug: true } },
  subcategory: { select: { id: true, name: true, slug: true } },
  images: { orderBy: [{ isCover: "desc" }, { sortOrder: "asc" }] },
  videos: { orderBy: { sortOrder: "asc" }, take: 1 },
  amenities: { orderBy: { name: "asc" } },
};

export async function listPublicProperties(filters = {}) {
  const page = Math.max(1, Number(filters.page) || 1);
  const limit = Math.min(48, Math.max(1, Number(filters.limit) || 12));
  const skip = (page - 1) * limit;

  const where = { status: "APPROVED", isPublished: true };
  if (filters.state) where.state = filters.state;
  if (filters.district) where.district = filters.district;
  if (filters.category) where.category = { slug: filters.category };
  if (filters.subcategory) {
    where.subcategory = { name: { contains: filters.subcategory, mode: "insensitive" } };
  }
  if (filters.featured === "true" || filters.featured === true) where.isFeatured = true;
  if (filters.minPrice || filters.maxPrice) {
    where.priceInr = {};
    if (filters.minPrice) where.priceInr.gte = Number(filters.minPrice);
    if (filters.maxPrice) where.priceInr.lte = Number(filters.maxPrice);
  }
  if (filters.minLandArea) where.landAreaValue = { gte: Number(filters.minLandArea) };
  if (filters.minBuiltUpArea) where.builtUpAreaValue = { gte: Number(filters.minBuiltUpArea) };
  if (filters.bedrooms) where.bedrooms = { gte: Number(filters.bedrooms) };
  if (filters.bathrooms) where.bathrooms = { gte: Number(filters.bathrooms) };
  if (filters.furnishing) {
    const mapped = FURNISHING_TO_ENUM[filters.furnishing] || filters.furnishing;
    if (mapped) where.furnishing = mapped;
  }
  if (filters.roadConnectivity) where.roadConnectivity = filters.roadConnectivity;
  if (filters.propertyStatus) {
    const mapped = CONSTRUCTION_TO_ENUM[filters.propertyStatus] || filters.propertyStatus;
    if (mapped) where.constructionStatus = mapped;
  }

  const andClauses = [];
  if (filters.q) {
    const q = String(filters.q).trim();
    andClauses.push({
      OR: [
        { title: { contains: q, mode: "insensitive" } },
        { propertyCode: { contains: q, mode: "insensitive" } },
        { city: { contains: q, mode: "insensitive" } },
        { locality: { contains: q, mode: "insensitive" } },
        { district: { contains: q, mode: "insensitive" } },
        { description: { contains: q, mode: "insensitive" } },
      ],
    });
  }
  if (filters.location) {
    const loc = String(filters.location).trim();
    andClauses.push({
      OR: [
        { city: { contains: loc, mode: "insensitive" } },
        { locality: { contains: loc, mode: "insensitive" } },
        { district: { contains: loc, mode: "insensitive" } },
        { state: { contains: loc, mode: "insensitive" } },
      ],
    });
  }
  if (andClauses.length > 0) where.AND = andClauses;

  let orderBy = [{ isFeatured: "desc" }, { createdAt: "desc" }];
  if (filters.sort === "price_asc") orderBy = [{ priceInr: "asc" }];
  else if (filters.sort === "price_desc") orderBy = [{ priceInr: "desc" }];
  else if (filters.sort === "newest") orderBy = [{ createdAt: "desc" }];

  const [rows, total] = await Promise.all([
    prisma.property.findMany({ where, include: PUBLIC_INCLUDE, orderBy, skip, take: limit }),
    prisma.property.count({ where }),
  ]);

  return {
    items: rows.map(toPublicPropertyDto),
    meta: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  };
}

export async function getPublicPropertyBySlug(slugOrCode) {
  const row = await prisma.property.findFirst({
    where: {
      status: "APPROVED",
      isPublished: true,
      OR: [{ slug: slugOrCode }, { propertyCode: slugOrCode }],
    },
    include: PUBLIC_INCLUDE,
  });

  if (!row) return null;

  const similarRows = await prisma.property.findMany({
    where: {
      status: "APPROVED",
      isPublished: true,
      id: { not: row.id },
      OR: [{ categoryId: row.categoryId }, { district: row.district }],
    },
    include: PUBLIC_INCLUDE,
    orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
    take: 3,
  });

  return {
    property: toPublicPropertyDto(row),
    similarProperties: similarRows.map(toPublicPropertyDto),
  };
}
