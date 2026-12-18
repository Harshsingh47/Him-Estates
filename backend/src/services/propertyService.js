import crypto from "node:crypto";
import { prisma } from "../db/prisma.js";
import { AppError } from "../http/errorHandler.js";
import { hashPassword } from "../auth/password.js";
import { recordAuditLog } from "../security/auditLog.js";
import { UNIT_TO_ENUM } from "../repositories/propertyRepository.js";

function slugifyTitle(title) {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 72);
  const suffix = crypto.randomBytes(3).toString("hex");
  return `${base}-${suffix}`;
}

function generatePropertyCode(district = "HP") {
  const prefix = district
    .toUpperCase()
    .replace(/[^A-Z]/g, "")
    .slice(0, 3)
    .padEnd(3, "X");
  const num = Math.floor(1000 + Math.random() * 9000);
  return `HIM-${prefix}-${num}`;
}

export async function submitPropertyListing(input, authenticatedUser = null, req = null) {
  const category = await prisma.propertyCategory.findUnique({
    where: { slug: input.categorySlug },
  });
  if (!category) {
    throw new AppError("VALIDATION_ERROR", "Selected property category does not exist.", 400);
  }

  let subcategory = null;
  if (input.subcategory) {
    subcategory = await prisma.propertySubcategory.findFirst({
      where: {
        categoryId: category.id,
        OR: [{ slug: input.subcategory }, { name: input.subcategory }],
      },
    });
  }

  let preHashedRandomPass = null;
  if (!authenticatedUser?.id) {
    if (!input.sellerEmail || !input.sellerName || !input.sellerPhone) {
      throw new AppError(
        "VALIDATION_ERROR",
        "Seller full name, phone, and email are required.",
        400
      );
    }
    preHashedRandomPass = await hashPassword(crypto.randomBytes(24).toString("hex"));
  }

  const initialStatus = input.saveAsDraft && authenticatedUser ? "DRAFT" : "PENDING";
  const propertyCode = generatePropertyCode(input.district);
  const slug = slugifyTitle(input.title);

  const created = await prisma.$transaction(async (tx) => {
    let sellerId = authenticatedUser?.id || null;
    if (!sellerId) {
      const email = input.sellerEmail.toLowerCase().trim();
      const existing = await tx.user.findUnique({ where: { email } });
      if (existing) {
        sellerId = existing.id;
      } else {
        const roleMap = { OWNER: "OWNER", AGENT: "AGENT", BROKER: "AGENT", BUILDER: "BUILDER" };
        const createdSeller = await tx.user.create({
          data: {
            email,
            phone: input.sellerPhone.replace(/\D/g, "").slice(-10) || null,
            passwordHash: preHashedRandomPass,
            role: roleMap[input.sellerType] || "OWNER",
            status: "PENDING_VERIFICATION",
            profile: {
              create: { fullName: input.sellerName, city: input.city, state: input.state },
            },
          },
        });
        sellerId = createdSeller.id;
      }
    }

    const prop = await tx.property.create({
      data: {
        propertyCode,
        title: input.title,
        slug,
        description: input.description,
        sellerId,
        sellerType: input.sellerType || "OWNER",
        sellerContactName: input.sellerName || authenticatedUser?.profile?.fullName || null,
        sellerContactPhone: input.sellerPhone || authenticatedUser?.phone || null,
        sellerContactEmail: input.sellerEmail || authenticatedUser?.email || null,
        sellerCompanyName: input.companyName || null,
        categoryId: category.id,
        subcategoryId: subcategory?.id || null,
        priceInr: input.priceInr,
        priceNegotiability: input.priceNegotiability || "NEGOTIABLE",
        country: input.country || "India",
        state: input.state,
        district: input.district,
        city: input.city,
        locality: input.locality,
        fullAddress: input.fullAddress,
        pinCode: input.pinCode,
        landAreaValue: input.landAreaValue,
        landAreaUnit: UNIT_TO_ENUM[input.landAreaUnit] || "BIGHA",
        builtUpAreaValue: input.builtUpAreaValue ?? null,
        builtUpAreaUnit: input.builtUpAreaUnit
          ? UNIT_TO_ENUM[input.builtUpAreaUnit] || "SQ_FT"
          : null,
        bedrooms: input.bedrooms ?? null,
        bathrooms: input.bathrooms ?? null,
        floors: input.floors ?? null,
        parking: input.parking || null,
        furnishing: input.furnishing || null,
        constructionStatus: input.constructionStatus || null,
        roadConnectivity: input.roadConnectivity || null,
        roadWidth: input.roadWidth || null,
        waterAvailability: input.waterAvailability || null,
        electricityAvailability: input.electricityAvailability || null,
        categorySpecsJson: input.categorySpecsJson || null,
        status: initialStatus,
        isPublished: false,
        isFeatured: false,
        images:
          input.images && input.images.length > 0
            ? {
                create: input.images.map((img, idx) => ({
                  url: img.url,
                  altText: img.altText || input.title,
                  isCover: Boolean(img.isCover ?? idx === 0),
                  sortOrder: idx,
                })),
              }
            : undefined,
        amenities:
          input.amenities && input.amenities.length > 0
            ? {
                create: input.amenities.map((name) => ({
                  name,
                  slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""),
                })),
              }
            : undefined,
      },
      select: {
        id: true,
        propertyCode: true,
        slug: true,
        title: true,
        status: true,
        createdAt: true,
        sellerId: true,
      },
    });

    await tx.notification.create({
      data: {
        userId: sellerId,
        type: "LISTING_SUBMITTED",
        title: `Property ${prop.propertyCode} Submitted`,
        message: `Your property "${prop.title}" has been received with status ${prop.status}. Our team will review it shortly.`,
        linkUrl: "/dashboard/listings",
      },
    });

    return prop;
  });

  await recordAuditLog({
    actorUserId: created.sellerId,
    action: "PROPERTY_SUBMITTED",
    entityType: "Property",
    entityId: created.id,
    afterJson: { propertyCode: created.propertyCode, status: created.status },
    req,
  });

  return {
    id: created.id,
    propertyCode: created.propertyCode,
    slug: created.slug,
    title: created.title,
    status: created.status,
    createdAt: created.createdAt,
  };
}
