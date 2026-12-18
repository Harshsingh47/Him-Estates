import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function SectionHeader({
  eyebrow,
  title,
  subtitle,
  align = "start",
  actionLabel,
  actionHref,
}) {
  const isCentered = align === "center";

  return (
    <div
      className={`d-flex flex-column ${
        isCentered
          ? "align-items-center text-center mx-auto"
          : "flex-md-row align-items-md-end justify-content-between"
      } gap-3 mb-4 mb-md-5`}
      style={isCentered ? { maxWidth: "700px" } : undefined}
    >
      <div>
        {eyebrow && <div className="him-eyebrow mb-2">{eyebrow}</div>}
        <h2 className="him-font-display fw-semibold mb-0" style={{ fontSize: "clamp(1.75rem, 2.6vw, 2.35rem)" }}>
          {title}
        </h2>
        {subtitle && (
          <p className="mt-2 mb-0" style={{ color: "var(--him-text-muted)", fontSize: "1rem", lineHeight: 1.6 }}>
            {subtitle}
          </p>
        )}
      </div>

      {actionLabel && actionHref && (
        <Link href={actionHref} className="him-btn-outline flex-shrink-0">
          <span>{actionLabel}</span>
          <ArrowRight size={16} strokeWidth={1.75} />
        </Link>
      )}
    </div>
  );
}
