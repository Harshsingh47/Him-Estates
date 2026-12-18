import { cache } from "react";
import { OFFICIAL_SETTINGS } from "./constants";

const SERVER_API_BASE =
  process.env.BACKEND_API_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:5000";

const CLIENT_API_BASE = process.env.NEXT_PUBLIC_API_URL || "";

/**
 * Server-side GET helper calling the dedicated backend service.
 * Uses Next.js Data Cache / ISR by default to keep page transitions fast.
 */
export async function apiServerGet(path, fallback = null, revalidate = 60) {
  try {
    const fetchOptions =
      revalidate === false
        ? { cache: "no-store", headers: { Accept: "application/json" } }
        : { next: { revalidate }, headers: { Accept: "application/json" } };

    const res = await fetch(`${SERVER_API_BASE}${path}`, fetchOptions);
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

export const fetchPublicProperties = cache(async (params = {}) => {
  const qs = new URLSearchParams();
  Object.entries(params)
    .sort(([a], [b]) => a.localeCompare(b))
    .forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== "") qs.set(k, String(v));
    });
  const query = qs.toString();
  const data = await apiServerGet(`/api/properties${query ? `?${query}` : ""}`, [], 60);
  return Array.isArray(data) ? data : [];
});

export const fetchPublicPropertyBySlug = cache(async (slug) => {
  return apiServerGet(`/api/properties/${encodeURIComponent(slug)}`, null, 60);
});

export const fetchWebsiteSettings = cache(async () => {
  const data = await apiServerGet("/api/settings", null, 120);
  return data || OFFICIAL_SETTINGS;
});
