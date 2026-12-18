/**
 * Format an INR numeric price into concise Indian currency notation (Lakhs / Crore).
 * @param {number} priceInr
 * @returns {string}
 */
export function formatInrPrice(priceInr) {
  if (typeof priceInr !== "number" || Number.isNaN(priceInr) || priceInr <= 0) {
    return "Price on Request";
  }

  if (priceInr >= 10000000) {
    const crores = priceInr / 10000000;
    const formatted = Number.isInteger(crores)
      ? crores.toString()
      : crores.toFixed(2).replace(/\.?0+$/, "");
    return `₹ ${formatted} Cr`;
  }

  if (priceInr >= 100000) {
    const lakhs = priceInr / 100000;
    const formatted = Number.isInteger(lakhs)
      ? lakhs.toString()
      : lakhs.toFixed(2).replace(/\.?0+$/, "");
    return `₹ ${formatted} Lakhs`;
  }

  return `₹ ${priceInr.toLocaleString("en-IN")}`;
}

/**
 * Format area value with its exact unit without forcing local-unit conversions.
 * @param {number|string|null|undefined} value
 * @param {string|null|undefined} unit
 * @returns {string}
 */
export function formatArea(value, unit) {
  if (value === null || value === undefined || value === "") {
    return "—";
  }
  const num = Number(value);
  const formattedVal = Number.isNaN(num) ? String(value) : num.toLocaleString("en-IN");
  return unit ? `${formattedVal} ${unit}` : formattedVal;
}
