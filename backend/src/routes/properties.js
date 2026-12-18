import { Router } from "express";
import { prisma } from "../db/prisma.js";
import { ok, created } from "../http/response.js";
import { AppError } from "../http/errorHandler.js";
import { attachOptionalUser, requireAuth } from "../middleware/auth.js";
import { rateLimit } from "../middleware/rateLimit.js";
import { propertyListQuerySchema, createPropertySchema, updatePropertySchema } from "../validators/property.js";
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
  const parsed = updatePropertySchema.parse(req.body);
  const existing = await prisma.property.findFirst({
    where: { OR: [{ id: req.params.slug }, { slug: req.params.slug }] },
  });
  if (!existing) throw new AppError("NOT_FOUND", "Property not found.", 404);
  if (existing.sellerId !== req.user.id && req.user.role !== "SUPER_ADMIN") {
    throw new AppError("FORBIDDEN", "You can only edit your own listings.", 403);
  }

  const allowedSellerStatuses = ["DRAFT", "PENDING", "INACTIVE", "SOLD"];
  let nextStatus = existing.status;

  if (parsed.status && req.user.role !== "SUPER_ADMIN") {
    if (!allowedSellerStatuses.includes(parsed.status)) {
      throw new AppError("FORBIDDEN", "Normal users cannot approve listings.", 403);
    }
    nextStatus = parsed.status;
  } else if (existing.status === "APPROVED" && req.user.role !== "SUPER_ADMIN") {
    nextStatus = "PENDING";
  }

  let categoryId = existing.categoryId;
  let subcategoryId = existing.subcategoryId;
  if (parsed.categorySlug) {
    const cat = await prisma.propertyCategory.findUnique({
      where: { slug: parsed.categorySlug },
    });
    if (cat) {
      categoryId = cat.id;
      if (parsed.subcategory) {
        const sub = await prisma.propertySubcategory.findFirst({
          where: {
            categoryId: cat.id,
            OR: [{ slug: parsed.subcategory }, { name: parsed.subcategory }],
          },
        });
        subcategoryId = sub?.id || null;
      }
    }
  }

  const updated = await prisma.property.update({
    where: { id: existing.id },
    data: {
      title: parsed.title ?? existing.title,
      description: parsed.description ?? existing.description,
      categoryId,
      subcategoryId,
      priceInr: parsed.priceInr ?? existing.priceInr,
      priceNegotiability: parsed.priceNegotiability ?? existing.priceNegotiability,
      state: parsed.state ?? existing.state,
      district: parsed.district ?? existing.district,
      city: parsed.city ?? existing.city,
      locality: parsed.locality ?? existing.locality,
      fullAddress: parsed.fullAddress ?? existing.fullAddress,
      pinCode: parsed.pinCode ?? existing.pinCode,
      landAreaValue: parsed.landAreaValue ?? existing.landAreaValue,
      landAreaUnit: parsed.landAreaUnit
        ? UNIT_TO_ENUM[parsed.landAreaUnit] || parsed.landAreaUnit
        : existing.landAreaUnit,
      builtUpAreaValue:
        parsed.builtUpAreaValue !== undefined ? parsed.builtUpAreaValue : existing.builtUpAreaValue,
      builtUpAreaUnit:
        parsed.builtUpAreaUnit !== undefined
          ? parsed.builtUpAreaUnit
            ? UNIT_TO_ENUM[parsed.builtUpAreaUnit] || parsed.builtUpAreaUnit
            : null
          : existing.builtUpAreaUnit,
      bedrooms: parsed.bedrooms !== undefined ? parsed.bedrooms : existing.bedrooms,
      bathrooms: parsed.bathrooms !== undefined ? parsed.bathrooms : existing.bathrooms,
      floors: parsed.floors !== undefined ? parsed.floors : existing.floors,
      parking: parsed.parking !== undefined ? parsed.parking : existing.parking,
      furnishing: parsed.furnishing !== undefined ? parsed.furnishing : existing.furnishing,
      constructionStatus:
        parsed.constructionStatus !== undefined
          ? parsed.constructionStatus
          : existing.constructionStatus,
      roadConnectivity:
        parsed.roadConnectivity !== undefined ? parsed.roadConnectivity : existing.roadConnectivity,
      roadWidth: parsed.roadWidth !== undefined ? parsed.roadWidth : existing.roadWidth,
      waterAvailability:
        parsed.waterAvailability !== undefined
          ? parsed.waterAvailability
          : existing.waterAvailability,
      electricityAvailability:
        parsed.electricityAvailability !== undefined
          ? parsed.electricityAvailability
          : existing.electricityAvailability,
      categorySpecsJson:
        parsed.categorySpecsJson !== undefined
          ? parsed.categorySpecsJson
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
