import Link from "next/link";
import { ChevronRight } from "lucide-react";

export default function Breadcrumbs({ items = [] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-3">
      <ol className="breadcrumb mb-0 small align-items-center" style={{ color: "var(--him-text-muted)" }}>
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          return (
            <li
              key={item.label}
              className="d-inline-flex align-items-center"
              aria-current={isLast ? "page" : undefined}
            >
              {idx > 0 && <ChevronRight size={14} className="mx-1" />}
              {item.href && !isLast ? (
                <Link
                  href={item.href}
                  className="text-decoration-none"
                  style={{ color: "var(--him-text-muted)" }}
                >
                  {item.label}
                </Link>
              ) : (
                <span className="fw-medium" style={{ color: "var(--him-text-primary)" }}>
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
