import { z } from "zod";

export const createEnquirySchema = z.object({
  propertyId: z.string().trim().min(1, "Property ID is required"),
  buyerName: z.string().trim().max(100).optional(),
  buyerPhone: z.string().trim().max(20).optional(),
  buyerEmail: z.string().trim().email().optional().or(z.literal("")),
  buyerMessage: z.string().trim().max(1000).optional(),
  source: z
    .enum(["PROPERTY_DETAIL_CTA", "LISTING_CARD", "CONTACT_PAGE"])
    .default("PROPERTY_DETAIL_CTA"),
  propertyUrl: z.string().trim().max(500).optional(),
});

export const trackEnquirySchema = z.object({
  eventType: z.enum(["WHATSAPP_OPENED"]),
});

export const adminUpdateEnquirySchema = z.object({
  status: z
    .enum(["NEW", "CONTACTED", "FOLLOW_UP", "QUALIFIED", "CLOSED", "NOT_INTERESTED"])
    .optional(),
  adminNotes: z.string().trim().max(2000).optional().nullable(),
  followUpDate: z.string().datetime().optional().nullable(),
  eventType: z.enum(["LEAD_CONTACTED", "LEAD_QUALIFIED", "DEAL_CLOSED"]).optional(),
});

export const contactMessageSchema = z.object({
  name: z.string().trim().min(2, "Name is required").max(100),
  email: z.string().trim().email("Valid email is required"),
  phone: z.string().trim().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit mobile number"),
  subject: z.string().trim().min(2).max(150),
  message: z.string().trim().min(15, "Message must be at least 15 characters").max(2500),
});
