import { z } from "zod";

export const rejectPropertySchema = z.object({
  rejectionReason: z.string().trim().min(5, "A rejection reason is required").max(1000),
});

export const adminPropertyStatusSchema = z.object({
  status: z.enum(["PENDING", "APPROVED", "REJECTED", "DRAFT", "INACTIVE", "SOLD"]).optional(),
  isFeatured: z.boolean().optional(),
  isPublished: z.boolean().optional(),
});

export const adminUpdateUserSchema = z.object({
  status: z.enum(["ACTIVE", "PENDING_VERIFICATION", "SUSPENDED", "DEACTIVATED"]).optional(),
  agentVerified: z.boolean().optional(),
  builderVerified: z.boolean().optional(),
});

export const adminCategorySchema = z.object({
  name: z.string().trim().min(2).max(80),
  slug: z.string().trim().min(2).max(80).optional(),
  description: z.string().trim().max(400).optional().nullable(),
  iconName: z.string().trim().max(40).optional().nullable(),
  displayOrder: z.coerce.number().int().min(0).optional(),
  isActive: z.boolean().optional(),
});

export const adminSubcategorySchema = z.object({
  categoryId: z.string().trim().min(1),
  name: z.string().trim().min(2).max(80),
  slug: z.string().trim().min(2).max(80).optional(),
  displayOrder: z.coerce.number().int().min(0).optional(),
  isActive: z.boolean().optional(),
});

export const adminLocationSchema = z.object({
  name: z.string().trim().min(2).max(100),
  slug: z.string().trim().min(2).max(100).optional(),
  level: z.enum(["COUNTRY", "STATE", "DISTRICT", "CITY", "LOCALITY"]),
  parentId: z.string().trim().optional().nullable(),
  elevation: z.string().trim().max(30).optional().nullable(),
  subtitle: z.string().trim().max(200).optional().nullable(),
  isFeatured: z.boolean().optional(),
  isActive: z.boolean().optional(),
  displayOrder: z.coerce.number().int().min(0).optional(),
});

export const websiteSettingsUpdateSchema = z.object({
  siteName: z.string().trim().min(2).max(80).optional(),
  tagline: z.string().trim().min(2).max(160).optional(),
  whatsappNumber: z
    .string()
    .trim()
    .regex(/^\d{10,15}$/, "WhatsApp number must be 10–15 digits including country code")
    .optional(),
  whatsappDisplay: z.string().trim().min(6).max(30).optional(),
  supportEmail: z.string().trim().email().optional(),
  supportPhone: z.string().trim().min(6).max(30).optional(),
  officeAddress: z.string().trim().min(5).max(300).optional(),
  officeHours: z.string().trim().max(120).optional(),
  socialLinksJson: z.record(z.string(), z.string()).optional(),
  homepageBannersJson: z.any().optional(),
  seoDefaultsJson: z.any().optional(),
  footerContentJson: z.any().optional(),
});
