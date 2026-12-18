import Image from "next/image";
import Link from "next/link";
import { BRAND } from "@/lib/constants";

export default function BrandLogo({ width = 164, height = 86, className = "" }) {
  return (
    <Link
      href="/"
      className={`d-inline-flex align-items-center text-decoration-none ${className}`}
      aria-label={`${BRAND.name} Home`}
    >
      <Image
        src={BRAND.logoPath}
        alt={`${BRAND.name} - ${BRAND.tagline}`}
        width={width}
        height={height}
        priority
        style={{
          width: "auto",
          height: `${height}px`,
          objectFit: "contain",
        }}
      />
    </Link>
  );
}
