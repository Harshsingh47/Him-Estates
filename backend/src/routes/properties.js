import { Router } from "express";
import { prisma } from "../db/prisma.js";
import { ok, created } from "../http/response.js";
import { AppError } from "../http/errorHandler.js";
import { attachOptionalUser, requireAuth } from "../middleware/auth.js";
import { rateLimit } from "../middleware/rateLimit.js";
import { propertyListQuerySchema, createPropertySchema } from "../validators/property.js";
import {
  listPublicProperties,
  getPublicPropertyBySlug,
  UNIT_TO_ENUM,
} from "../repositories/propertyRepository.js";
import { submitPropertyListing } from "../services/propertyService.js";
import { recordAuditLog } from "../security/auditLog.js";

const router = Router();

router.get("/", rateLimit({ bucket: "properties-list", limit: 120 }), async (req, res) => {
  const filters = propertyListQuerySchema.parse(req.query);
  const result = await listPublicProperties(filters);
  res.set("Cache-Control", "public, s-maxage=30, stale-while-revalidate=120");
  return ok(res, result.items, result.meta);
});

router.post(
  "/",
  rateLimit({ bucket: "properties-create", limit: 15 }),
  attachOptionalUser,
  async (req, res) => {
    const parsed = createPropertySchema.parse(req.body);
    const createdProperty = await submitPropertyListing(parsed, req.user, req);
    return created(res, {
      ...createdProperty,
      message:
        createdProperty.status === "DRAFT"
          ? "Your property draft has been saved."
          : "Your property has been submitted successfully. Our team will review your listing and notify you once it is approved.",
    });
  }
);

router.get("/mine", requireAuth, async (req, res) => {
  const rows = await prisma.property.findMany({
    where: { sellerId: req.user.id },
    include: {
      category: { select: { name: true, slug: true } },
      subcategory: { select: { name: true } },
      images: { orderBy: [{ isCover: "desc" }, { sortOrder: "asc" }], take: 1 },
    },
    orderBy: { updatedAt: "desc" },
  });

  const data = rows.map((p) => ({
    id: p.id,
    propertyCode: p.propertyCode,
    slug: p.slug,
    title: p.title,
    categorySlug: p.category?.slug,
    categoryName: p.category?.name,
    subcategory: p.subcategory?.name,
    priceInr: Number(p.priceInr),
    landAreaValue: Number(p.landAreaValue),
    landAreaUnit: p.landAreaUnit,
    city: p.city,
    district: p.district,
    locality: p.locality,
    status: p.status,
    isPublished: p.isPublished,
    isFeatured: p.isFeatured,
    rejectionReason: p.rejectionReason,
    coverImage: p.images[0]?.url || "/images/hero-himalayas.jpg",
    createdAt: p.createdAt,
    updatedAt: p.updatedAt,
  }));

  return ok(res, data);
});

router.get("/mine/:id", requireAuth, async (req, res) => {
  const p = await prisma.property.findFirst({
    where: { OR: [{ id: req.params.id }, { propertyCode: req.params.id }] },
    include: {
      category: { select: { id: true, name: true, slug: true } },
      subcategory: { select: { id: true, name: true, slug: true } },
      images: { orderBy: [{ isCover: "desc" }, { sortOrder: "asc" }] },
      amenities: true,
    },
  });

  if (!p) throw new AppError("NOT_FOUND", "Property not found.", 404);
  if (p.sellerId !== req.user.id && req.user.role !== "SUPER_ADMIN") {
    throw new AppError("FORBIDDEN", "You can only access your own listings.", 403);
  }

  return ok(res, {
    ...p,
    priceInr: Number(p.priceInr),
    landAreaValue: Number(p.landAreaValue),
    builtUpAreaValue: p.builtUpAreaValue !== null ? Number(p.builtUpAreaValue) : null,
    latitude: p.latitude !== null ? Number(p.latitude) : null,
    longitude: p.longitude !== null ? Number(p.longitude) : null,
  });
});

router.get("/:slug", async (req, res) => {
  const result = await getPublicPropertyBySlug(req.params.slug);
  if (!result) throw new AppError("NOT_FOUND", "Property not found.", 404);
  res.set("Cache-Control", "public, s-maxage=30, stale-while-revalidate=120");
  return ok(res, result);
});

router.patch("/:slug", requireAuth, async (req, res) => {
  const existing = await prisma.property.findFirst({
    where: { OR: [{ id: req.params.slug }, { slug: req.params.slug }] },
  });
  if (!existing) throw new AppError("NOT_FOUND", "Property not found.", 404);
  if (existing.sellerId !== req.user.id && req.user.role !== "SUPER_ADMIN") {
    throw new AppError("FORBIDDEN", "You can only edit your own listings.", 403);
  }

  const allowedSellerStatuses = ["DRAFT", "PENDING", "INACTIVE", "SOLD"];
  let nextStatus = existing.status;

  if (req.body.status && req.user.role !== "SUPER_ADMIN") {
    if (!allowedSellerStatuses.includes(req.body.status)) {
      throw new AppError("FORBIDDEN", "Normal users cannot approve listings.", 403);
    }
    nextStatus = req.body.status;
  } else if (existing.status === "APPROVED" && req.user.role !== "SUPER_ADMIN") {
    nextStatus = "PENDING";
  }

  let categoryId = existing.categoryId;
  let subcategoryId = existing.subcategoryId;
  if (typeof req.body.categorySlug === "string" && req.body.categorySlug) {
    const cat = await prisma.propertyCategory.findUnique({
      where: { slug: req.body.categorySlug },
    });
    if (cat) {
      categoryId = cat.id;
      if (typeof req.body.subcategory === "string" && req.body.subcategory) {
        const sub = await prisma.propertySubcategory.findFirst({
          where: {
            categoryId: cat.id,
            OR: [{ slug: req.body.subcategory }, { name: req.body.subcategory }],
          },
        });
        subcategoryId = sub?.id || null;
      }
    }
  }

  const updated = await prisma.property.update({
    where: { id: existing.id },
    data: {
      title: typeof req.body.title === "string" ? req.body.title.trim() : existing.title,
      description:
        typeof req.body.description === "string"
          ? req.body.description.trim()
          : existing.description,
      categoryId,
      subcategoryId,
      priceInr: req.body.priceInr !== undefined ? Number(req.body.priceInr) : existing.priceInr,
      priceNegotiability:
        req.body.priceNegotiability === "FIXED" || req.body.priceNegotiability === "NEGOTIABLE"
          ? req.body.priceNegotiability
          : existing.priceNegotiability,
      state: typeof req.body.state === "string" ? req.body.state.trim() : existing.state,
      district: typeof req.body.district === "string" ? req.body.district.trim() : existing.district,
      city: typeof req.body.city === "string" ? req.body.city.trim() : existing.city,
      locality: typeof req.body.locality === "string" ? req.body.locality.trim() : existing.locality,
      fullAddress:
        typeof req.body.fullAddress === "string"
          ? req.body.fullAddress.trim()
          : existing.fullAddress,
      pinCode: typeof req.body.pinCode === "string" ? req.body.pinCode.trim() : existing.pinCode,
      landAreaValue:
        req.body.landAreaValue !== undefined
          ? Number(req.body.landAreaValue)
          : existing.landAreaValue,
      landAreaUnit: req.body.landAreaUnit
        ? UNIT_TO_ENUM[req.body.landAreaUnit] || existing.landAreaUnit
        : existing.landAreaUnit,
      builtUpAreaValue:
        req.body.builtUpAreaValue !== undefined
          ? req.body.builtUpAreaValue === null
            ? null
            : Number(req.body.builtUpAreaValue)
          : existing.builtUpAreaValue,
      builtUpAreaUnit:
        req.body.builtUpAreaUnit !== undefined
          ? req.body.builtUpAreaUnit
            ? UNIT_TO_ENUM[req.body.builtUpAreaUnit] || existing.builtUpAreaUnit
            : null
          : existing.builtUpAreaUnit,
      bedrooms:
        req.body.bedrooms !== undefined
          ? req.body.bedrooms === null
            ? null
            : Number(req.body.bedrooms)
          : existing.bedrooms,
      bathrooms:
        req.body.bathrooms !== undefined
          ? req.body.bathrooms === null
            ? null
            : Number(req.body.bathrooms)
          : existing.bathrooms,
      floors:
        req.body.floors !== undefined
          ? req.body.floors === null
            ? null
            : Number(req.body.floors)
          : existing.floors,
      parking: req.body.parking !== undefined ? req.body.parking : existing.parking,
      furnishing: req.body.furnishing !== undefined ? req.body.furnishing : existing.furnishing,
      constructionStatus:
        req.body.constructionStatus !== undefined
          ? req.body.constructionStatus
          : existing.constructionStatus,
      roadConnectivity:
        req.body.roadConnectivity !== undefined
          ? req.body.roadConnectivity
          : existing.roadConnectivity,
      roadWidth: req.body.roadWidth !== undefined ? req.body.roadWidth : existing.roadWidth,
      waterAvailability:
        req.body.waterAvailability !== undefined
          ? req.body.waterAvailability
          : existing.waterAvailability,
      electricityAvailability:
        req.body.electricityAvailability !== undefined
          ? req.body.electricityAvailability
          : existing.electricityAvailability,
      categorySpecsJson:
        req.body.categorySpecsJson !== undefined
          ? req.body.categorySpecsJson
          : existing.categorySpecsJson,
      status: nextStatus,
      isPublished: nextStatus === "APPROVED" ? existing.isPublished : false,
      rejectionReason: nextStatus === "PENDING" ? null : existing.rejectionReason,
    },
    select: {
      id: true,
      propertyCode: true,
      slug: true,
      title: true,
      status: true,
      isPublished: true,
    },
  });

  await recordAuditLog({
    actorUserId: req.user.id,
    action: "PROPERTY_UPDATED",
    entityType: "Property",
    entityId: updated.id,
    afterJson: { status: updated.status },
    req,
  });

  return ok(res, updated);
});

router.delete("/:slug", requireAuth, async (req, res) => {
  const existing = await prisma.property.findFirst({
    where: { OR: [{ id: req.params.slug }, { slug: req.params.slug }] },
  });
  if (!existing) throw new AppError("NOT_FOUND", "Property not found.", 404);
  if (existing.sellerId !== req.user.id && req.user.role !== "SUPER_ADMIN") {
    throw new AppError("FORBIDDEN", "You can only remove your own listings.", 403);
  }

  if (existing.status === "DRAFT") {
    await prisma.property.delete({ where: { id: existing.id } });
  } else {
    await prisma.property.update({
      where: { id: existing.id },
      data: { status: "INACTIVE", isPublished: false },
    });
  }

  await recordAuditLog({
    actorUserId: req.user.id,
    action: "PROPERTY_DEACTIVATED",
    entityType: "Property",
    entityId: existing.id,
    req,
  });

  return ok(res, { deleted: true });
});

export default router;
