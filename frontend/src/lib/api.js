import { OFFICIAL_SETTINGS } from "./constants";

const SERVER_API_BASE =
  process.env.BACKEND_API_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:5000";

const CLIENT_API_BASE = process.env.NEXT_PUBLIC_API_URL || "";

/**
 * Server-side GET helper calling the dedicated backend service.
 */
export async function apiServerGet(path, fallback = null) {
  try {
    const res = await fetch(`${SERVER_API_BASE}${path}`, {
      cache: "no-store",
      headers: { Accept: "application/json" },
    });
    if (!res.ok) return fallback;
    const json = await res.json();
    return json?.success ? json.data : fallback;
  } catch {
    return fallback;
  }
}

/**
 * Client-side fetch wrapper targeting backend API (supports direct cross-origin URL or Next rewrite proxy).
 */
export function getClientApiUrl(path) {
  return `${CLIENT_API_BASE}${path}`;
}

export async function fetchPublicProperties(params = {}) {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== "") qs.set(k, String(v));
  });
  const query = qs.toString();
  const data = await apiServerGet(`/api/properties${query ? `?${query}` : ""}`, []);
  return Array.isArray(data) ? data : [];
}

export async function fetchPublicPropertyBySlug(slug) {
  return apiServerGet(`/api/properties/${encodeURIComponent(slug)}`, null);
}

export async function fetchWebsiteSettings() {
  const data = await apiServerGet("/api/settings", null);
  return data || OFFICIAL_SETTINGS;
}
