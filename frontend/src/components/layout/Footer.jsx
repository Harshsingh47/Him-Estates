import Link from "next/link";
import Image from "next/image";
import {
  MapPin,
  Phone,
  Mail,
  MessageCircle,
} from "lucide-react";
import { BRAND, PROPERTY_CATEGORIES } from "@/lib/constants";
import { buildGeneralWhatsAppUrl } from "@/lib/whatsapp";
import { fetchWebsiteSettings } from "@/lib/api";

export default async function Footer() {
  const settings = await fetchWebsiteSettings();
  const whatsappHref = buildGeneralWhatsAppUrl(undefined, settings.whatsappNumber);

  return (
    <footer className="him-footer pt-5 pb-4 mt-auto">
      <div className="container">
        <div className="row g-4 pb-4 border-bottom" style={{ borderColor: "rgba(255,255,255,0.14)" }}>
          {/* Brand Column */}
          <div className="col-lg-4 col-md-6">
            <div className="bg-white d-inline-block p-2 rounded-2 mb-3">
              <Image
                src={BRAND.logoPath}
                alt={BRAND.name}
                width={176}
                height={92}
                style={{ width: "auto", height: "58px", objectFit: "contain" }}
              />
            </div>
            <p className="small mb-3" style={{ color: "rgba(255,255,255,0.78)", lineHeight: 1.7 }}>
              A curated real estate marketplace for discerning buyers, owners, builders, and
              hospitality investors across Himachal Pradesh and emerging Indian destinations.
              Strictly for property sales and acquisitions.
            </p>
            <div className="d-flex align-items-center gap-2">
              <a
                href={settings.socialLinks?.instagram || "#"}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="HimEstates on Instagram"
                className="d-inline-flex align-items-center justify-content-center rounded-2 border"
                style={{ width: "36px", height: "36px", borderColor: "rgba(255,255,255,0.22)" }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
              </a>
              <a
                href={settings.socialLinks?.facebook || "#"}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="HimEstates on Facebook"
                className="d-inline-flex align-items-center justify-content-center rounded-2 border"
                style={{ width: "36px", height: "36px", borderColor: "rgba(255,255,255,0.22)" }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                </svg>
              </a>
              <a
                href={settings.socialLinks?.linkedin || "#"}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="HimEstates on LinkedIn"
                className="d-inline-flex align-items-center justify-content-center rounded-2 border"
                style={{ width: "36px", height: "36px", borderColor: "rgba(255,255,255,0.22)" }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
                  <rect width="4" height="12" x="2" y="9" />
                  <circle cx="4" cy="4" r="2" />
                </svg>
              </a>
              <a
                href={settings.socialLinks?.youtube || "#"}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="HimEstates on YouTube"
                className="d-inline-flex align-items-center justify-content-center rounded-2 border"
                style={{ width: "36px", height: "36px", borderColor: "rgba(255,255,255,0.22)" }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
                  <path d="m10 15 5-3-5-3v6Z" />
                </svg>
              </a>
            </div>
          </div>

          {/* Navigation Column */}
          <div className="col-lg-2 col-md-6 col-6">
            <h3 className="h6 text-white fw-semibold mb-3">Navigation</h3>
            <ul className="list-unstyled d-flex flex-column gap-2 small mb-0">
              <li><Link href="/">Home</Link></li>
              <li><Link href="/properties">Buy Property</Link></li>
              <li><Link href="/list-property">List Your Property</Link></li>
              <li><Link href="/about">About Us</Link></li>
              <li><Link href="/contact">Contact Us</Link></li>
              <li><Link href="/faq">FAQs</Link></li>
            </ul>
          </div>

          {/* Categories Column */}
          <div className="col-lg-3 col-md-6 col-6">
            <h3 className="h6 text-white fw-semibold mb-3">Property Categories</h3>
            <ul className="list-unstyled d-flex flex-column gap-2 small mb-0">
              {PROPERTY_CATEGORIES.map((cat) => (
                <li key={cat.slug}>
                  <Link href={`/properties?category=${cat.slug}`}>{cat.name}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Column */}
          <div className="col-lg-3 col-md-6">
            <h3 className="h6 text-white fw-semibold mb-3">Advisory Desk</h3>
            <ul className="list-unstyled d-flex flex-column gap-2 small mb-3" style={{ color: "rgba(255,255,255,0.82)" }}>
              <li className="d-flex align-items-start gap-2">
                <MapPin size={16} className="flex-shrink-0 mt-1" style={{ color: "var(--him-gold-500)" }} />
                <span>{settings.officeAddress}</span>
              </li>
              <li className="d-flex align-items-center gap-2">
                <Phone size={15} className="flex-shrink-0" style={{ color: "var(--him-gold-500)" }} />
                <a href={`tel:${settings.supportPhone.replace(/\s+/g, "")}`}>
                  {settings.supportPhone}
                </a>
              </li>
              <li className="d-flex align-items-center gap-2">
                <Mail size={15} className="flex-shrink-0" style={{ color: "var(--him-gold-500)" }} />
                <a href={`mailto:${settings.supportEmail}`}>
                  {settings.supportEmail}
                </a>
              </li>
            </ul>

            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-sm d-inline-flex align-items-center gap-2 fw-semibold"
              style={{
                backgroundColor: "var(--him-gold-500)",
                color: "var(--him-ink-black)",
                borderRadius: "var(--him-radius-sm)",
                padding: "0.5rem 0.9rem",
              }}
            >
              <MessageCircle size={15} />
              <span>WhatsApp HimEstates</span>
            </a>
          </div>
        </div>

        {/* Bottom Legal Row */}
        <div className="d-flex flex-column flex-md-row align-items-center justify-content-between gap-2 pt-3 small" style={{ color: "rgba(255,255,255,0.72)" }}>
          <div>
            © {new Date().getFullYear()} {BRAND.name}. All rights reserved. · Sale-Only Real Estate Marketplace
          </div>
          <div className="d-flex flex-wrap align-items-center gap-3">
            <Link href="/privacy-policy">Privacy Policy</Link>
            <Link href="/terms-and-conditions">Terms & Conditions</Link>
            <Link href="/disclaimer">Disclaimer</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
