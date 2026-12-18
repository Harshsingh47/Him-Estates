"use client";

import { useState, useSyncExternalStore } from "react";
import { Heart } from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";
import { getClientApiUrl } from "@/lib/api";

const LOCAL_FAV_KEY = "himestates_guest_favourites";
const FAV_EVENT = "himestates-favs-changed";

function readGuestFavs() {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(LOCAL_FAV_KEY);
    return Array.isArray(JSON.parse(raw)) ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function subscribeGuestFavs(callback) {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("storage", callback);
  window.addEventListener(FAV_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(FAV_EVENT, callback);
  };
}

export default function FavouriteButton({
  propertyId,
  initialSaved = false,
  compact = false,
  onToggle,
}) {
  const { user } = useAuth();
  const [authSaved, setAuthSaved] = useState(initialSaved);
  const [busy, setBusy] = useState(false);

  const guestSaved = useSyncExternalStore(
    subscribeGuestFavs,
    () => readGuestFavs().includes(propertyId),
    () => false
  );

  const saved = user ? authSaved : guestSaved || initialSaved;

  async function handleToggle(e) {
    e.preventDefault();
    e.stopPropagation();

    // Guest buyers never need to sign in/sign up: save locally in browser
    if (!user) {
      const current = readGuestFavs();
      const exists = current.includes(propertyId);
      const updated = exists
        ? current.filter((id) => id !== propertyId)
        : [...current, propertyId];
      try {
        localStorage.setItem(LOCAL_FAV_KEY, JSON.stringify(updated));
        window.dispatchEvent(new Event(FAV_EVENT));
      } catch {
        // ignore storage quota errors
      }
      onToggle?.(!exists);
      return;
    }

    setBusy(true);
    try {
      if (saved) {
        const resp = await fetch(getClientApiUrl(`/api/favourites/${propertyId}`), {
          method: "DELETE",
          credentials: "include",
        });
        if (resp.ok) {
          setAuthSaved(false);
          onToggle?.(false);
        }
      } else {
        const resp = await fetch(getClientApiUrl("/api/favourites"), {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ propertyId }),
        });
        if (resp.ok) {
          setAuthSaved(true);
          onToggle?.(true);
        }
      }
    } finally {
      setBusy(false);
    }
  }

  if (compact) {
    return (
      <button
        type="button"
        onClick={handleToggle}
        disabled={busy}
        className="btn btn-sm rounded-circle bg-white border shadow-sm d-inline-flex align-items-center justify-content-center"
        style={{
          width: "34px",
          height: "34px",
          borderColor: "var(--him-border)",
          color: saved ? "#B8433E" : "var(--him-text-primary)",
        }}
        aria-label={saved ? "Remove from saved shortlist" : "Save to shortlist"}
        title={saved ? "Saved" : "Save Property"}
      >
        <Heart size={16} fill={saved ? "#B8433E" : "none"} />
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      disabled={busy}
      className="him-btn-outline w-100"
      style={saved ? { borderColor: "#B8433E", color: "#B8433E", backgroundColor: "#FCEEEE" } : undefined}
    >
      <Heart size={16} fill={saved ? "#B8433E" : "none"} />
      <span>{saved ? "Saved in Shortlist" : "Save Property"}</span>
    </button>
  );
}
