import { z } from "zod";

export const AREA_UNIT_ENUM = z.enum([
  "BIGHA",
  "BISWA",
  "MARLA",
  "KANAL",
  "ACRE",
  "SQ_FT",
  "SQ_M",
]);

export const propertyListQuerySchema = z.object({
  q: z.string().trim().max(120).optional(),
  state: z.string().trim().max(80).optional(),
  district: z.string().trim().max(80).optional(),
  location: z.string().trim().max(100).optional(),
  category: z.string().trim().max(80).optional(),
  subcategory: z.string().trim().max(80).optional(),
  minPrice: z.coerce.number().nonnegative().optional(),
  maxPrice: z.coerce.number().positive().optional(),
  minLandArea: z.coerce.number().nonnegative().optional(),
  minBuiltUpArea: z.coerce.number().nonnegative().optional(),
  bedrooms: z.coerce.number().int().nonnegative().optional(),
  bathrooms: z.coerce.number().int().nonnegative().optional(),
  furnishing: z.string().trim().max(40).optional(),
  roadConnectivity: z.string().trim().max(80).optional(),
  propertyStatus: z.string().trim().max(60).optional(),
  featured: z.enum(["true", "false"]).optional(),
  sort: z.enum(["featured", "newest", "price_asc", "price_desc"]).default("featured"),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(48).default(12),
});

export const createPropertySchema = z.object({
  title: z.string().trim().min(8, "Property title must be at least 8 characters").max(180),
  categorySlug: z.string().trim().min(1),
  subcategory: z.string().trim().max(100).optional(),
  description: z.string().trim().min(30, "Description must be at least 30 characters").max(5000),
  priceInr: z.coerce.number().positive("Sale price must be greater than zero"),
  priceNegotiability: z.enum(["FIXED", "NEGOTIABLE"]).default("NEGOTIABLE"),
  sellerType: z.enum(["OWNER", "AGENT", "BROKER", "BUILDER"]).default("OWNER"),
  sellerName: z.string().trim().min(2).max(100).optional(),
  sellerPhone: z.string().trim().max(20).optional(),
  sellerEmail: z.string().trim().email().optional(),
  companyName: z.string().trim().max(120).optional(),
  country: z.string().trim().default("India"),
  state: z.string().trim().min(2).max(80),
  district: z.string().trim().min(2).max(80),
  city: z.string().trim().min(2).max(80),
  locality: z.string().trim().min(2).max(120),
  fullAddress: z.string().trim().min(5).max(300),
  pinCode: z.string().trim().regex(/^\d{6}$/, "Enter a valid 6-digit PIN code"),
  landAreaValue: z.coerce.number().positive("Land area must be greater than zero"),
  landAreaUnit: AREA_UNIT_ENUM.default("BIGHA"),
  builtUpAreaValue: z.coerce.number().positive().optional().nullable(),
  builtUpAreaUnit: AREA_UNIT_ENUM.optional().nullable(),
  bedrooms: z.coerce.number().int().min(0).max(200).optional().nullable(),
  bathrooms: z.coerce.number().int().min(0).max(200).optional().nullable(),
  floors: z.coerce.number().int().min(0).max(100).optional().nullable(),
  parking: z.string().trim().max(80).optional().nullable(),
  furnishing: z
    .enum(["UNFURNISHED", "SEMI_FURNISHED", "FULLY_FURNISHED", "NOT_APPLICABLE"])
    .optional()
    .nullable(),
  constructionStatus: z
    .enum(["READY_TO_MOVE", "UNDER_CONSTRUCTION", "NEW_LAUNCH", "RESALE", "FREEHOLD_OPEN_LAND"])
    .optional()
    .nullable(),
  roadConnectivity: z.string().trim().max(100).optional().nullable(),
  roadWidth: z.string().trim().max(80).optional().nullable(),
  waterAvailability: z.string().trim().max(120).optional().nullable(),
  electricityAvailability: z.string().trim().max(120).optional().nullable(),
  categorySpecsJson: z.record(z.string(), z.any()).optional().nullable(),
  amenities: z.array(z.string().trim().min(1).max(80)).max(30).optional(),
  images: z
    .array(
      z.object({
        url: z.string().trim().min(1),
        altText: z.string().trim().max(160).optional(),
        isCover: z.boolean().optional(),
      })
    )
    .max(20)
    .optional(),
  saveAsDraft: z.boolean().optional().default(false),
});

export const updatePropertySchema = createPropertySchema
  .omit({ sellerName: true, sellerPhone: true, sellerEmail: true, companyName: true, saveAsDraft: true })
  .partial()
  .extend({
    landAreaUnit: z.string().trim().max(30).optional(),
    builtUpAreaUnit: z.string().trim().max(30).optional().nullable(),
    status: z.enum(["DRAFT", "PENDING", "APPROVED", "REJECTED", "INACTIVE", "SOLD"]).optional(),
  });
