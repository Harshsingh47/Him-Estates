import { Suspense } from "react";
import Breadcrumbs from "@/components/layout/Breadcrumbs";
import PropertyDiscoveryClient from "@/components/property/PropertyDiscoveryClient";
import { fetchPublicProperties } from "@/lib/api";

export const revalidate = 60;

export const metadata = {
  title: "Properties for Sale in Himachal Pradesh",
  description:
    "Search verified land, plots, villas, mountain cottages, residential homes, hotels, resorts, and commercial properties for sale across Himachal Pradesh.",
};

export default async function PropertiesPage() {
  const dbProperties = await fetchPublicProperties({ limit: 48 });

  return (
    <section className="py-4 py-md-5 him-section-offwhite min-vh-100">
      <div className="container">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Properties for Sale" },
          ]}
        />

        <div className="mb-4">
          <div className="him-eyebrow mb-2">Property Discovery</div>
          <h1 className="him-font-display fw-semibold mb-2" style={{ fontSize: "clamp(1.85rem, 2.8vw, 2.5rem)" }}>
            Curated Properties for Sale
          </h1>
          <p className="mb-0" style={{ color: "var(--him-text-muted)", maxWidth: "700px" }}>
            Explore vetted sale-only estates, mountain villas, land parcels, and hospitality assets
            across Himachal Pradesh.
          </p>
        </div>

        <Suspense fallback={<div className="py-5 text-center small" style={{ color: "var(--him-text-muted)" }}>Loading properties...</div>}>
          <PropertyDiscoveryClient properties={dbProperties} />
        </Suspense>
      </div>
    </section>
  );
}
