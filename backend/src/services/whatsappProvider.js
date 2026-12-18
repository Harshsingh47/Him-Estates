import { AppError } from "../http/errorHandler.js";

function formatInrPrice(priceInr) {
  if (typeof priceInr !== "number" || Number.isNaN(priceInr) || priceInr <= 0) {
    return "Price on Request";
  }
  if (priceInr >= 10000000) {
    const cr = priceInr / 10000000;
    return `₹ ${Number.isInteger(cr) ? cr : cr.toFixed(2).replace(/\.?0+$/, "")} Cr`;
  }
  if (priceInr >= 100000) {
    const lk = priceInr / 100000;
    return `₹ ${Number.isInteger(lk) ? lk : lk.toFixed(2).replace(/\.?0+$/, "")} Lakhs`;
  }
  return `₹ ${priceInr.toLocaleString("en-IN")}`;
}

export function buildPrefilledPropertyMessage({
  title,
  propertyCode,
  enquiryRef,
  location,
  priceInr,
  propertyUrl,
  buyerName,
  buyerPhone,
  buyerMessage,
}) {
  const lines = [
    "Hello HimEstates,",
    "",
    "I am interested in the following property:",
    "",
    `Property: ${title}`,
    `Property ID: ${propertyCode}`,
    `Enquiry Ref: ${enquiryRef}`,
    `Location: ${location}`,
    "Pricing & Details: Requesting complete pricing & property dossier",
    `Website Link: ${propertyUrl}`,
  ];

  if (buyerName || buyerPhone || buyerMessage) {
    lines.push("");
    if (buyerName) lines.push(`Name: ${buyerName}`);
    if (buyerPhone) lines.push(`Phone: ${buyerPhone}`);
    if (buyerMessage) lines.push(`Note: ${buyerMessage}`);
  }

  lines.push("", "Please share more information.");
  return lines.join("\n");
}

class ClickToChatWhatsAppProvider {
  constructor() {
    this.mode = "click_to_chat";
  }

  buildEnquiryTarget({ businessWhatsappNumber, message }) {
    const cleanNumber = String(businessWhatsappNumber || "").replace(/[^\d]/g, "");
    if (!cleanNumber || cleanNumber.length < 10) {
      throw new AppError(
        "SETTINGS_INVALID",
        "Official HimEstates WhatsApp number is not configured.",
        500
      );
    }

    return {
      mode: this.mode,
      whatsappTarget: cleanNumber,
      whatsappUrl: `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`,
    };
  }
}

class OfficialWhatsAppBusinessApiProvider {
  constructor() {
    this.mode = "business_api";
  }

  buildEnquiryTarget({ businessWhatsappNumber, message }) {
    const cleanNumber = String(businessWhatsappNumber || "").replace(/[^\d]/g, "");
    // Still provides click-to-chat fallback URL while recording Business API readiness
    return {
      mode: this.mode,
      whatsappTarget: cleanNumber,
      whatsappUrl: `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`,
      businessApiConfigured: Boolean(
        process.env.WHATSAPP_BUSINESS_API_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID
      ),
    };
  }
}

export function getWhatsAppProvider() {
  const mode = process.env.WHATSAPP_API_MODE || "click_to_chat";
  if (mode === "business_api") {
    return new OfficialWhatsAppBusinessApiProvider();
  }
  return new ClickToChatWhatsAppProvider();
}
