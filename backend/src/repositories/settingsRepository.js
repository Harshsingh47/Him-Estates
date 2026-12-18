import { prisma } from "../db/prisma.js";

const DEFAULT_SETTINGS = {
  siteName: "HimEstates",
  tagline: "REAL ESTATE · PROPERTY · INVESTMENTS · INTERIOR",
  whatsappNumber: process.env.DEFAULT_WHATSAPP_NUMBER || "918091954311",
  whatsappDisplay: "+91 80919 54311",
  supportEmail: "enquiries@himestates.in",
  supportPhone: "+91 98160 54321",
  officeAddress: "The Mall Road, Near Chambaghat Ridge, Solan, Himachal Pradesh 173212",
  officeHours: "Monday – Saturday, 9:30 AM – 6:30 PM IST",
  socialLinks: {
    instagram: "https://instagram.com/himestates",
    facebook: "https://facebook.com/himestates",
    linkedin: "https://linkedin.com/company/himestates",
    youtube: "https://youtube.com/@himestates",
  },
};

export async function getPublicWebsiteSettings() {
  const row = await prisma.websiteSettings.findUnique({ where: { id: "default" } });
  if (!row) return DEFAULT_SETTINGS;

  return {
    siteName: row.siteName,
    tagline: row.tagline,
    whatsappNumber: row.whatsappNumber,
    whatsappDisplay: row.whatsappDisplay,
    supportEmail: row.supportEmail,
    supportPhone: row.supportPhone,
    officeAddress: row.officeAddress,
    officeHours: row.officeHours,
    socialLinks: row.socialLinksJson || DEFAULT_SETTINGS.socialLinks,
    homepageBanners: row.homepageBannersJson || [],
    seoDefaults: row.seoDefaultsJson || {},
    footerContent: row.footerContentJson || {},
  };
}
