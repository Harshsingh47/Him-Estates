import { Router } from "express";
import { prisma } from "../db/prisma.js";
import { ok, created } from "../http/response.js";
import { AppError } from "../http/errorHandler.js";
import { requireSuperAdmin } from "../middleware/auth.js";
import {
  rejectPropertySchema,
  adminPropertyStatusSchema,
  adminUpdateUserSchema,
  adminCategorySchema,
  adminSubcategorySchema,
  adminLocationSchema,
  websiteSettingsUpdateSchema,
} from "../validators/admin.js";
import { adminUpdateEnquirySchema } from "../validators/enquiry.js";
import { UNIT_TO_ENUM } from "../repositories/propertyRepository.js";
import { recordAuditLog } from "../security/auditLog.js";

const router = Router();
router.use(requireSuperAdmin);

function slugify(str) {
  return String(str)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function serializeProperty(p) {
  return {
    ...p,
    priceInr: Number(p.priceInr),
    landAreaValue: Number(p.landAreaValue),
    builtUpAreaValue: p.builtUpAreaValue !== null ? Number(p.builtUpAreaValue) : null,
    latitude: p.latitude !== null ? Number(p.latitude) : null,
    longitude: p.longitude !== null ? Number(p.longitude) : null,
  };
}

// ==================== OVERVIEW & ANALYTICS ====================

router.get("/overview", async (_req, res) => {
  const [
    totalProperties,
    pendingProperties,
    approvedProperties,
    rejectedProperties,
    soldProperties,
    totalUsers,
    ownersCount,
    agentsCount,
    buildersCount,
    totalEnquiries,
    newEnquiries,
    categories,
    enquiryGroups,
  ] = await Promise.all([
    prisma.property.count(),
    prisma.property.count({ where: { status: "PENDING" } }),
    prisma.property.count({ where: { status: "APPROVED" } }),
    prisma.property.count({ where: { status: "REJECTED" } }),
    prisma.property.count({ where: { status: "SOLD" } }),
    prisma.user.count(),
    prisma.user.count({ where: { role: "OWNER" } }),
    prisma.user.count({ where: { role: "AGENT" } }),
    prisma.user.count({ where: { role: "BUILDER" } }),
    prisma.enquiry.count(),
    prisma.enquiry.count({ where: { status: "NEW" } }),
    prisma.propertyCategory.findMany({
      include: { _count: { select: { properties: true } } },
      orderBy: { displayOrder: "asc" },
    }),
    prisma.enquiry.groupBy({
      by: ["status"],
      _count: { _all: true },
    }),
  ]);

  return ok(res, {
    properties: {
      total: totalProperties,
      pending: pendingProperties,
      approved: approvedProperties,
      rejected: rejectedProperties,
      sold: soldProperties,
    },
    users: {
      total: totalUsers,
      owners: ownersCount,
      agents: agentsCount,
      builders: buildersCount,
    },
    enquiries: { total: totalEnquiries, new: newEnquiries },
    categoryBreakdown: categories.map((c) => ({
      name: c.name,
      slug: c.slug,
      count: c._count.properties,
    })),
    enquiryBreakdown: enquiryGroups.map((g) => ({
      status: g.status,
      count: g._count._all,
    })),
  });
});

// ==================== PROPERTY MANAGEMENT ====================

router.get("/properties", async (req, res) => {
  const { status, category, location, q } = req.query;
  const where = {};
  if (typeof status === "string" && status) where.status = status;
  if (typeof category === "string" && category) where.category = { slug: category };
  if (typeof location === "string" && location) {
    where.OR = [
      { district: { contains: location, mode: "insensitive" } },
      { city: { contains: location, mode: "insensitive" } },
      { locality: { contains: location, mode: "insensitive" } },
    ];
  }
  if (typeof q === "string" && q) {
    where.AND = [
      {
        OR: [
          { title: { contains: q, mode: "insensitive" } },
          { propertyCode: { contains: q, mode: "insensitive" } },
          { city: { contains: q, mode: "insensitive" } },
          { district: { contains: q, mode: "insensitive" } },
        ],
      },
    ];
  }

  const rows = await prisma.property.findMany({
    where,
    include: {
      category: { select: { id: true, name: true, slug: true } },
      subcategory: { select: { id: true, name: true } },
      seller: {
        select: {
          id: true,
          email: true,
          phone: true,
          role: true,
          profile: { select: { fullName: true } },
        },
      },
      images: { orderBy: [{ isCover: "desc" }, { sortOrder: "asc" }] },
      videos: { orderBy: { sortOrder: "asc" } },
      documents: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return ok(res, rows.map(serializeProperty));
});

router.get("/properties/:id", async (req, res) => {
  const row = await prisma.property.findUnique({
    where: { id: req.params.id },
    include: {
      category: { select: { id: true, name: true, slug: true } },
      subcategory: { select: { id: true, name: true, slug: true } },
      seller: {
        select: {
          id: true,
          email: true,
          phone: true,
          role: true,
          profile: true,
          agentProfile: true,
          builderProfile: true,
        },
      },
      images: { orderBy: [{ isCover: "desc" }, { sortOrder: "asc" }] },
      videos: { orderBy: { sortOrder: "asc" } },
      documents: true,
      amenities: true,
    },
  });
  if (!row) throw new AppError("NOT_FOUND", "Property not found.", 404);
  return ok(res, serializeProperty(row));
});

router.put("/properties/:id", async (req, res) => {
  const { id } = req.params;
  const existing = await prisma.property.findUnique({ where: { id } });
  if (!existing) throw new AppError("NOT_FOUND", "Property not found.", 404);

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
    where: { id },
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
    },
    include: {
      category: { select: { name: true, slug: true } },
      subcategory: { select: { name: true } },
    },
  });

  await recordAuditLog({
    actorUserId: req.user.id,
    action: "ADMIN_PROPERTY_EDITED",
    entityType: "Property",
    entityId: id,
    afterJson: { title: updated.title, priceInr: Number(updated.priceInr) },
    req,
  });

  return ok(res, serializeProperty(updated));
});

router.patch("/properties/:id/approve", async (req, res) => {
  const { id } = req.params;
  const existing = await prisma.property.findUnique({ where: { id } });
  if (!existing) throw new AppError("NOT_FOUND", "Property not found.", 404);

  const updated = await prisma.property.update({
    where: { id },
    data: {
      status: "APPROVED",
      isPublished: true,
      rejectionReason: null,
      approvedAt: new Date(),
      approvedById: req.user.id,
    },
    select: { id: true, propertyCode: true, title: true, status: true, isPublished: true },
  });

  await prisma.notification.create({
    data: {
      userId: existing.sellerId,
      type: "LISTING_APPROVED",
      title: `Property ${updated.propertyCode} Approved`,
      message: `Your listing "${updated.title}" has been approved and is now live on HimEstates.`,
      linkUrl: "/dashboard/listings",
    },
  });

  await recordAuditLog({
    actorUserId: req.user.id,
    action: "PROPERTY_APPROVED",
    entityType: "Property",
    entityId: id,
    beforeJson: { status: existing.status },
    afterJson: { status: "APPROVED", isPublished: true },
    req,
  });

  return ok(res, updated);
});

router.patch("/properties/:id/reject", async (req, res) => {
  const { id } = req.params;
  const { rejectionReason } = rejectPropertySchema.parse(req.body);
  const existing = await prisma.property.findUnique({ where: { id } });
  if (!existing) throw new AppError("NOT_FOUND", "Property not found.", 404);

  const updated = await prisma.property.update({
    where: { id },
    data: { status: "REJECTED", isPublished: false, rejectionReason },
    select: { id: true, propertyCode: true, title: true, status: true, rejectionReason: true },
  });

  await prisma.notification.create({
    data: {
      userId: existing.sellerId,
      type: "LISTING_REJECTED",
      title: `Property ${updated.propertyCode} Requires Updates`,
      message: `Your listing "${updated.title}" was not approved: ${rejectionReason}`,
      linkUrl: "/dashboard/listings",
    },
  });

  await recordAuditLog({
    actorUserId: req.user.id,
    action: "PROPERTY_REJECTED",
    entityType: "Property",
    entityId: id,
    beforeJson: { status: existing.status },
    afterJson: { status: "REJECTED", rejectionReason },
    req,
  });

  return ok(res, updated);
});

router.patch("/properties/:id/status", async (req, res) => {
  const { id } = req.params;
  const parsed = adminPropertyStatusSchema.parse(req.body);
  const existing = await prisma.property.findUnique({ where: { id } });
  if (!existing) throw new AppError("NOT_FOUND", "Property not found.", 404);

  const updateData = {};
  if (parsed.status !== undefined) {
    updateData.status = parsed.status;
    if (parsed.status === "SOLD") {
      updateData.soldAt = new Date();
      updateData.isPublished = false;
    } else if (parsed.status === "INACTIVE") {
      updateData.isPublished = false;
    } else if (parsed.status === "APPROVED") {
      updateData.isPublished = true;
    }
  }
  if (parsed.isPublished !== undefined) updateData.isPublished = parsed.isPublished;
  if (parsed.isFeatured !== undefined) updateData.isFeatured = parsed.isFeatured;

  const updated = await prisma.property.update({
    where: { id },
    data: updateData,
    select: { id: true, propertyCode: true, status: true, isPublished: true, isFeatured: true },
  });

  if (parsed.isFeatured === true) {
    await prisma.featuredProperty.upsert({
      where: { propertyId: id },
      update: { isActive: true },
      create: { propertyId: id, isActive: true, addedById: req.user.id },
    });
  } else if (parsed.isFeatured === false) {
    await prisma.featuredProperty.deleteMany({ where: { propertyId: id } });
  }

  await recordAuditLog({
    actorUserId: req.user.id,
    action: "PROPERTY_STATUS_UPDATED",
    entityType: "Property",
    entityId: id,
    beforeJson: { status: existing.status, isFeatured: existing.isFeatured },
    afterJson: updated,
    req,
  });

  return ok(res, updated);
});

router.delete("/properties/:id", async (req, res) => {
  const { id } = req.params;
  const existing = await prisma.property.findUnique({
    where: { id },
    select: { id: true, propertyCode: true, title: true },
  });
  if (!existing) throw new AppError("NOT_FOUND", "Property not found.", 404);

  await prisma.property.delete({ where: { id } });

  await recordAuditLog({
    actorUserId: req.user.id,
    action: "ADMIN_PROPERTY_DELETED",
    entityType: "Property",
    entityId: id,
    beforeJson: existing,
    req,
  });

  return ok(res, { deleted: true, id });
});

// ==================== USER, AGENT & BUILDER MANAGEMENT ====================

router.get("/users", async (req, res) => {
  const { role, status } = req.query;
  const where = {};
  if (typeof role === "string" && role) where.role = role;
  if (typeof status === "string" && status) where.status = status;

  const users = await prisma.user.findMany({
    where,
    select: {
      id: true,
      email: true,
      phone: true,
      role: true,
      status: true,
      emailVerifiedAt: true,
      phoneVerifiedAt: true,
      createdAt: true,
      lastLoginAt: true,
      profile: { select: { fullName: true, city: true, state: true } },
      agentProfile: true,
      builderProfile: true,
      _count: { select: { properties: true } },
    },
    orderBy: { createdAt: "desc" },
  });
  return ok(res, users);
});

router.get("/users/:id", async (req, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.params.id },
    select: {
      id: true,
      email: true,
      phone: true,
      role: true,
      status: true,
      emailVerifiedAt: true,
      phoneVerifiedAt: true,
      createdAt: true,
      lastLoginAt: true,
      profile: true,
      agentProfile: true,
      builderProfile: true,
      properties: {
        select: {
          id: true,
          propertyCode: true,
          title: true,
          status: true,
          priceInr: true,
          city: true,
          createdAt: true,
        },
        orderBy: { createdAt: "desc" },
      },
    },
  });
  if (!user) throw new AppError("NOT_FOUND", "User not found.", 404);
  return ok(res, {
    ...user,
    properties: user.properties.map((p) => ({ ...p, priceInr: Number(p.priceInr) })),
  });
});

router.patch("/users/:id", async (req, res) => {
  const { id } = req.params;
  const parsed = adminUpdateUserSchema.parse(req.body);

  const existing = await prisma.user.findUnique({
    where: { id },
    include: { agentProfile: true, builderProfile: true },
  });
  if (!existing) throw new AppError("NOT_FOUND", "User not found.", 404);
  if (id === req.user.id && parsed.status && parsed.status !== "ACTIVE") {
    throw new AppError("FORBIDDEN", "You cannot deactivate your own Super Admin account.", 403);
  }

  if (parsed.status) {
    await prisma.user.update({ where: { id }, data: { status: parsed.status } });
  }
  if (parsed.agentVerified !== undefined && existing.agentProfile) {
    await prisma.agentProfile.update({
      where: { userId: id },
      data: { isVerified: parsed.agentVerified },
    });
  }
  if (parsed.builderVerified !== undefined && existing.builderProfile) {
    await prisma.builderProfile.update({
      where: { userId: id },
      data: { isVerified: parsed.builderVerified },
    });
  }

  const updated = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      email: true,
      role: true,
      status: true,
      agentProfile: true,
      builderProfile: true,
    },
  });

  await recordAuditLog({
    actorUserId: req.user.id,
    action: "USER_UPDATED_BY_ADMIN",
    entityType: "User",
    entityId: id,
    beforeJson: { status: existing.status },
    afterJson: parsed,
    req,
  });

  return ok(res, updated);
});

// ==================== ENQUIRY MANAGEMENT ====================

router.get("/enquiries", async (req, res) => {
  const status = typeof req.query.status === "string" ? req.query.status : undefined;
  const where = status ? { status } : {};

  const rows = await prisma.enquiry.findMany({
    where,
    include: {
      property: {
        select: { id: true, propertyCode: true, title: true, city: true, district: true },
      },
      events: { orderBy: { createdAt: "desc" } },
    },
    orderBy: { createdAt: "desc" },
  });
  return ok(res, rows);
});

router.patch("/enquiries/:id", async (req, res) => {
  const { id } = req.params;
  const parsed = adminUpdateEnquirySchema.parse(req.body);
  const existing = await prisma.enquiry.findUnique({ where: { id } });
  if (!existing) throw new AppError("NOT_FOUND", "Enquiry not found.", 404);

  const updated = await prisma.enquiry.update({
    where: { id },
    data: {
      status: parsed.status ?? existing.status,
      adminNotes: parsed.adminNotes !== undefined ? parsed.adminNotes : existing.adminNotes,
      followUpDate:
        parsed.followUpDate !== undefined
          ? parsed.followUpDate
            ? new Date(parsed.followUpDate)
            : null
          : existing.followUpDate,
      assignedAdminId: req.user.id,
      events: parsed.eventType
        ? {
            create: {
              eventType: parsed.eventType,
              actorId: req.user.id,
              metadata: { status: parsed.status ?? existing.status },
            },
          }
        : undefined,
    },
    include: {
      property: { select: { id: true, propertyCode: true, title: true, city: true, district: true } },
      events: { orderBy: { createdAt: "desc" } },
    },
  });

  await recordAuditLog({
    actorUserId: req.user.id,
    action: "ENQUIRY_UPDATED",
    entityType: "Enquiry",
    entityId: id,
    beforeJson: { status: existing.status },
    afterJson: { status: updated.status },
    req,
  });

  return ok(res, updated);
});

// ==================== CATEGORIES & SUBCATEGORIES ====================

router.get("/categories", async (_req, res) => {
  const rows = await prisma.propertyCategory.findMany({
    include: {
      subcategories: { orderBy: { displayOrder: "asc" } },
      _count: { select: { properties: true } },
    },
    orderBy: { displayOrder: "asc" },
  });
  return ok(res, rows);
});

router.post("/categories", async (req, res) => {
  const parsed = adminCategorySchema.parse(req.body);
  const cat = await prisma.propertyCategory.create({
    data: {
      name: parsed.name,
      slug: parsed.slug || slugify(parsed.name),
      description: parsed.description || null,
      iconName: parsed.iconName || "Building2",
      displayOrder: parsed.displayOrder ?? 10,
      isActive: parsed.isActive ?? true,
    },
  });
  return created(res, cat);
});

router.patch("/categories/:id", async (req, res) => {
  const parsed = adminCategorySchema.partial().parse(req.body);
  const updated = await prisma.propertyCategory.update({
    where: { id: req.params.id },
    data: parsed,
  });
  return ok(res, updated);
});

router.post("/subcategories", async (req, res) => {
  const parsed = adminSubcategorySchema.parse(req.body);
  const sub = await prisma.propertySubcategory.create({
    data: {
      categoryId: parsed.categoryId,
      name: parsed.name,
      slug: parsed.slug || slugify(parsed.name),
      displayOrder: parsed.displayOrder ?? 1,
      isActive: parsed.isActive ?? true,
    },
  });
  return created(res, sub);
});

// ==================== LOCATIONS ====================

router.get("/locations", async (_req, res) => {
  const rows = await prisma.location.findMany({
    include: {
      parent: { select: { id: true, name: true, level: true } },
      _count: { select: { properties: true } },
    },
    orderBy: [{ level: "asc" }, { displayOrder: "asc" }, { name: "asc" }],
  });
  return ok(res, rows);
});

router.post("/locations", async (req, res) => {
  const parsed = adminLocationSchema.parse(req.body);
  const loc = await prisma.location.create({
    data: {
      name: parsed.name,
      slug: parsed.slug || slugify(parsed.name),
      level: parsed.level,
      parentId: parsed.parentId || null,
      elevation: parsed.elevation || null,
      subtitle: parsed.subtitle || null,
      isFeatured: parsed.isFeatured ?? false,
      isActive: parsed.isActive ?? true,
      displayOrder: parsed.displayOrder ?? 10,
    },
  });
  return created(res, loc);
});

router.patch("/locations/:id", async (req, res) => {
  const parsed = adminLocationSchema.partial().parse(req.body);
  const updated = await prisma.location.update({
    where: { id: req.params.id },
    data: parsed,
  });
  return ok(res, updated);
});

// ==================== SETTINGS, CONTACT MESSAGES & AUDIT LOGS ====================

router.get("/settings", async (_req, res) => {
  const row = await prisma.websiteSettings.findUnique({ where: { id: "default" } });
  return ok(res, row);
});

router.put("/settings", async (req, res) => {
  const parsed = websiteSettingsUpdateSchema.parse(req.body);
  const existing = await prisma.websiteSettings.findUnique({ where: { id: "default" } });
  const updated = await prisma.websiteSettings.upsert({
    where: { id: "default" },
    update: { ...parsed, updatedById: req.user.id },
    create: { id: "default", ...parsed, updatedById: req.user.id },
  });

  await recordAuditLog({
    actorUserId: req.user.id,
    action: "SETTINGS_UPDATED",
    entityType: "WebsiteSettings",
    entityId: "default",
    beforeJson: existing ? { whatsappNumber: existing.whatsappNumber } : null,
    afterJson: { whatsappNumber: updated.whatsappNumber },
    req,
  });

  return ok(res, updated);
});

router.get("/contact-messages", async (_req, res) => {
  const rows = await prisma.contactMessage.findMany({
    orderBy: { createdAt: "desc" },
  });
  return ok(res, rows);
});

router.patch("/contact-messages/:id", async (req, res) => {
  const updated = await prisma.contactMessage.update({
    where: { id: req.params.id },
    data: {
      status: req.body.status || undefined,
      adminNotes: req.body.adminNotes !== undefined ? req.body.adminNotes : undefined,
    },
  });
  return ok(res, updated);
});

router.get("/audit-logs", async (_req, res) => {
  const logs = await prisma.auditLog.findMany({
    include: { actor: { select: { id: true, email: true, role: true } } },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  return ok(res, logs);
});

export default router;
