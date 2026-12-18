import { prisma } from "../db/prisma.js";
import { AppError } from "../http/errorHandler.js";
import { getPublicWebsiteSettings } from "../repositories/settingsRepository.js";
import { buildPrefilledPropertyMessage, getWhatsAppProvider } from "./whatsappProvider.js";

function generateEnquiryRef() {
  const year = new Date().getFullYear();
  const rand = Math.floor(10000 + Math.random() * 90000);
  const stamp = Date.now().toString().slice(-4);
  return `HIM-ENQ-${year}-${stamp}${rand}`;
}

/**
 * Create a centralized WhatsApp enquiry record.
 * Destination WhatsApp number ALWAYS comes from WebsiteSettings (never seller contact).
 */
export async function createPropertyEnquiry({
  propertyId,
  buyerUserId = null,
  buyerName = null,
  buyerPhone = null,
  buyerEmail = null,
  buyerMessage = null,
  source = "PROPERTY_DETAIL_CTA",
  propertyUrl = "",
}) {
  const property = await prisma.property.findFirst({
    where: {
      status: "APPROVED",
      isPublished: true,
      OR: [{ id: propertyId }, { propertyCode: propertyId }, { slug: propertyId }],
    },
    select: {
      id: true,
      propertyCode: true,
      title: true,
      slug: true,
      priceInr: true,
      locality: true,
      city: true,
      district: true,
      state: true,
    },
  });

  if (!property) {
    throw new AppError("NOT_FOUND", "Property not found or unavailable.", 404);
  }

  const settings = await getPublicWebsiteSettings();
  const enquiryRef = generateEnquiryRef();

  const resolvedUrl =
    propertyUrl ||
    `${process.env.PUBLIC_APP_URL || "http://localhost:3000"}/properties/${property.slug}`;

  const locationText = `${property.locality}, ${property.city}, ${property.district}, ${property.state}`;

  const message = buildPrefilledPropertyMessage({
    title: property.title,
    propertyCode: property.propertyCode,
    enquiryRef,
    location: locationText,
    priceInr: Number(property.priceInr),
    propertyUrl: resolvedUrl,
    buyerName,
    buyerPhone,
    buyerMessage,
  });

  const provider = getWhatsAppProvider();
  const target = provider.buildEnquiryTarget({
    businessWhatsappNumber: settings.whatsappNumber,
    message,
  });

  const enquiry = await prisma.enquiry.create({
    data: {
      enquiryRef,
      propertyId: property.id,
      buyerUserId,
      buyerName: buyerName || null,
      buyerPhone: buyerPhone || null,
      buyerEmail: buyerEmail || null,
      buyerMessage: buyerMessage || null,
      source,
      status: "NEW",
      whatsappTarget: target.whatsappTarget,
      events: {
        create: {
          eventType: "ENQUIRY_INITIATED",
          actorId: buyerUserId,
          metadata: {
            source,
            propertyCode: property.propertyCode,
            providerMode: target.mode,
          },
        },
      },
    },
  });

  return {
    enquiryId: enquiry.id,
    enquiryRef: enquiry.enquiryRef,
    propertyCode: property.propertyCode,
    whatsappUrl: target.whatsappUrl,
    whatsappTarget: target.whatsappTarget,
    mode: target.mode,
  };
}

export async function markWhatsAppOpened(enquiryId, actorId = null) {
  const existing = await prisma.enquiry.findUnique({ where: { id: enquiryId } });
  if (!existing) {
    throw new AppError("NOT_FOUND", "Enquiry record not found.", 404);
  }

  const updated = await prisma.enquiry.update({
    where: { id: enquiryId },
    data: {
      whatsappOpenedAt: existing.whatsappOpenedAt || new Date(),
      events: {
        create: {
          eventType: "WHATSAPP_OPENED",
          actorId,
          metadata: { whatsappTarget: existing.whatsappTarget },
        },
      },
    },
  });

  return {
    id: updated.id,
    enquiryRef: updated.enquiryRef,
    whatsappOpenedAt: updated.whatsappOpenedAt,
  };
}
