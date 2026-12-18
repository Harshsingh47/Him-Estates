import Link from "next/link";
import { ArrowLeft, Search } from "lucide-react";

export default function NotFoundPage() {
  return (
    <section className="py-5 him-section-offwhite">
      <div className="container py-5 text-center" style={{ maxWidth: "620px" }}>
        <div className="him-eyebrow justify-content-center mb-2">404 · Not Found</div>
        <h1 className="him-font-display fw-bold mb-3">
          We Could Not Find That Page
        </h1>
        <p className="mb-4" style={{ color: "var(--him-text-muted)", lineHeight: 1.7 }}>
          The property listing or page you requested may have been moved or is no longer available.
          Explore our curated properties for sale across Himachal Pradesh.
        </p>
        <div className="d-flex flex-wrap justify-content-center gap-3">
          <Link href="/" className="him-btn-outline">
            <ArrowLeft size={16} />
            <span>Back to Home</span>
          </Link>
          <Link href="/properties" className="him-btn-primary">
            <Search size={16} />
            <span>Browse Properties</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
