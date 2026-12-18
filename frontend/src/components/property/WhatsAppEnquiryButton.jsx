"use client";

import { useState } from "react";
import { MessageCircle, ShieldCheck, ExternalLink, ChevronDown } from "lucide-react";
import { buildPropertyWhatsAppEnquiry } from "@/lib/whatsapp";
import { OFFICIAL_SETTINGS } from "@/lib/constants";
import { getClientApiUrl } from "@/lib/api";

export default function WhatsAppEnquiryButton({
  property,
  whatsappNumber = OFFICIAL_SETTINGS.whatsappNumber,
  whatsappDisplay = OFFICIAL_SETTINGS.whatsappDisplay,
  className = "",
}) {
  const [showOptional, setShowOptional] = useState(false);
  const [buyerName, setBuyerName] = useState("");
  const [buyerPhone, setBuyerPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [enquiryState, setEnquiryState] = useState(null);

  async function handleEnquiryClick() {
    setLoading(true);
    const origin =
      typeof window !== "undefined" ? window.location.origin : "https://himestates.in";
    const propertyUrl = `${origin}/properties/${property.slug}`;

    // Open tab synchronously inside user click without "noopener" in features,
    // because "noopener" causes window.open() to return null so we couldn't redirect it later.
    const waWindow = window.open("", "_blank");
    if (waWindow) {
      try {
        waWindow.opener = null;
      } catch {
        // Ignore cross-origin/readonly opener assignment
      }
    }

    const navigateWhatsAppWindow = (targetUrl) => {
      if (waWindow && !waWindow.closed) {
        waWindow.location.replace(targetUrl);
        return;
      }
      window.open(targetUrl, "_blank", "noopener,noreferrer");
    };

    try {
      const resp = await fetch(getClientApiUrl("/api/enquiries"), {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          propertyId: property.id,
          buyerName: buyerName.trim() || undefined,
          buyerPhone: buyerPhone.trim() || undefined,
          source: "PROPERTY_DETAIL_CTA",
          propertyUrl,
        }),
      });
      const json = await resp.json();

      if (resp.ok && json.success && json.data?.whatsappUrl) {
        const { enquiryId, enquiryRef, whatsappUrl } = json.data;
        navigateWhatsAppWindow(whatsappUrl);
        setEnquiryState({ enquiryRef, whatsappUrl });

        fetch(getClientApiUrl(`/api/enquiries/${enquiryId}/track`), {
          method: "PATCH",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ eventType: "WHATSAPP_OPENED" }),
        }).catch(() => {});
        return;
      }
    } catch {
      // Fallback using configured business WhatsApp settings
    } finally {
      setLoading(false);
    }

    const locationText = `${property.locality}, ${property.city}, ${property.district}, ${property.state}`;
    const { url } = buildPropertyWhatsAppEnquiry({
      title: property.title,
      propertyId: property.propertyId,
      location: locationText,
      priceInr: property.priceInr,
      propertyUrl,
      whatsappNumber,
    });
    navigateWhatsAppWindow(url);
    setEnquiryState({ enquiryRef: property.propertyId, whatsappUrl: url });
  }

  return (
    <div className={className}>
      <button
        type="button"
        onClick={() => setShowOptional((prev) => !prev)}
        className="btn btn-link btn-sm p-0 mb-2 text-decoration-none d-inline-flex align-items-center gap-1"
        style={{ color: "var(--him-text-muted)", fontSize: "0.8rem" }}
      >
        <span>Add your name / phone (optional)</span>
        <ChevronDown
          size={14}
          style={{
            transform: showOptional ? "rotate(180deg)" : "rotate(0deg)",
            transition: "transform 0.15s ease",
          }}
        />
      </button>

      {showOptional && (
        <div className="row g-2 mb-3">
          <div className="col-6">
            <input
              type="text"
              className="form-control form-control-sm him-input"
              placeholder="Your name (optional)"
              value={buyerName}
              onChange={(e) => setBuyerName(e.target.value)}
            />
          </div>
          <div className="col-6">
            <input
              type="tel"
              className="form-control form-control-sm him-input"
              placeholder="Phone (optional)"
              value={buyerPhone}
              onChange={(e) => setBuyerPhone(e.target.value)}
            />
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={handleEnquiryClick}
        disabled={loading}
        className="him-btn-whatsapp w-100"
      >
        <MessageCircle size={19} strokeWidth={1.85} />
        <span>{loading ? "Preparing Enquiry..." : "Enquire About This Property"}</span>
        <ExternalLink size={15} className="ms-1 opacity-75" />
      </button>

      <div className="d-flex align-items-start gap-2 mt-2 small" style={{ color: "var(--him-text-muted)" }}>
        <ShieldCheck size={16} className="flex-shrink-0 mt-1" style={{ color: "var(--him-green-700)" }} />
        <span>
          No signup required. Connects directly with the official HimEstates advisory desk on WhatsApp ({whatsappDisplay}).
        </span>
      </div>

      {enquiryState && (
        <div
          className="mt-2 p-2 px-3 rounded-2 small border"
          style={{
            backgroundColor: "var(--him-green-50)",
            borderColor: "rgba(39, 93, 80, 0.25)",
            color: "var(--him-green-800)",
          }}
          role="status"
        >
          WhatsApp opened for Enquiry Ref <strong>{enquiryState.enquiryRef}</strong>. Please tap{" "}
          <strong>Send</strong> inside WhatsApp to deliver your message to HimEstates (
          <a
            href={enquiryState.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="fw-semibold text-decoration-underline"
            style={{ color: "var(--him-green-800)" }}
          >
            Reopen WhatsApp
          </a>
          ).
        </div>
      )}
    </div>
  );
}
