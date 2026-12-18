import { OFFICIAL_SETTINGS } from "./constants";
import { formatInrPrice } from "./formatters";

/**
 * Build the official HimEstates WhatsApp Click-to-Chat URL with the required prefilled message.
 * Destination ALWAYS resolves from official business settings (never seller contact numbers).
 *
 * @param {object} params
 * @param {string} params.title
 * @param {string} params.propertyId
 * @param {string} params.location
 * @param {number} params.priceInr
 * @param {string} params.propertyUrl
 * @param {string} [params.whatsappNumber]
 * @returns {{ url: string, message: string }}
 */
export function buildPropertyWhatsAppEnquiry({
  title,
  propertyId,
  location,
  priceInr,
  propertyUrl,
  whatsappNumber = OFFICIAL_SETTINGS.whatsappNumber,
}) {
  const formattedPrice = formatInrPrice(priceInr);
  const message = [
    "Hello HimEstates,",
    "",
    "I am interested in the following property:",
    "",
    `Property: ${title}`,
    `Property ID: ${propertyId}`,
    `Location: ${location}`,
    "Pricing & Details: Requesting complete pricing & property dossier",
    `Website Link: ${propertyUrl}`,
    "",
    "Please share more information.",
  ].join("\n");

  const sanitizedNumber = String(whatsappNumber).replace(/[^\d]/g, "");
  const url = `https://wa.me/${sanitizedNumber}?text=${encodeURIComponent(message)}`;
  return { url, message };
}

/**
 * Build a general HimEstates business WhatsApp URL (used on footer/contact page).
 * @param {string} [customMessage]
 * @param {string} [whatsappNumber]
 * @returns {string}
 */
export function buildGeneralWhatsAppUrl(
  customMessage = "Hello HimEstates, I would like assistance discovering properties for sale.",
  whatsappNumber = OFFICIAL_SETTINGS.whatsappNumber
) {
  const sanitizedNumber = String(whatsappNumber).replace(/[^\d]/g, "");
  return `https://wa.me/${sanitizedNumber}?text=${encodeURIComponent(customMessage)}`;
}
