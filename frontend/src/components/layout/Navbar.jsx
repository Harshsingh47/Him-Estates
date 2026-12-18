"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, X, PlusCircle, LayoutDashboard, LogIn, LogOut } from "lucide-react";
import BrandLogo from "@/components/common/BrandLogo";
import { useAuth } from "@/components/auth/AuthProvider";

const NAV_ITEMS = [
  { label: "Home", href: "/" },
  { label: "Buy Property", href: "/properties" },
  { label: "Land & Plots", href: "/properties?category=land-plots" },
  { label: "Villas & Cottages", href: "/properties?category=villas-cottages" },
  { label: "Hotels & Resorts", href: "/properties?category=hotels-resorts" },
  { label: "Commercial", href: "/properties?category=commercial" },
  { label: "About Us", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading, logout } = useAuth();

  async function handleLogout() {
    await logout();
    setMobileOpen(false);
    router.push("/");
    router.refresh();
  }

  return (
    <header className="sticky-top him-navbar">
      <div className="container">
        <div className="d-flex align-items-center justify-content-between py-2">
          <BrandLogo height={52} />

          {/* Desktop Navigation */}
          <nav className="d-none d-xl-flex align-items-center gap-1" aria-label="Primary Navigation">
            {NAV_ITEMS.map((item) => {
              const isActive =
                item.href === "/" ? pathname === "/" : pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`him-nav-link ${isActive ? "active" : ""}`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Desktop Actions + Mobile Toggle */}
          <div className="d-flex align-items-center gap-2">
            {!loading &&
              (user ? (
                <>
                  <Link
                    href="/dashboard"
                    className="him-btn-outline d-none d-md-inline-flex"
                    style={{ fontSize: "0.84rem", padding: "0.5rem 0.9rem" }}
                  >
                    <LayoutDashboard size={15} />
                    <span>Dashboard</span>
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="btn btn-sm d-none d-xxl-inline-flex align-items-center gap-1 border"
                    style={{
                      borderColor: "var(--him-border-strong)",
                      color: "var(--him-text-muted)",
                      padding: "0.5rem 0.75rem",
                      borderRadius: "var(--him-radius-sm)",
                    }}
                    title="Sign Out"
                    aria-label="Sign Out"
                  >
                    <LogOut size={15} />
                  </button>
                </>
              ) : (
                <Link
                  href="/login"
                  className="him-btn-outline d-none d-md-inline-flex"
                  style={{ fontSize: "0.84rem", padding: "0.5rem 0.9rem" }}
                >
                  <LogIn size={15} />
                  <span>Partner Login</span>
                </Link>
              ))}

            <Link
              href="/list-property"
              className="him-btn-primary d-none d-sm-inline-flex"
              style={{ fontSize: "0.84rem", padding: "0.52rem 1rem" }}
            >
              <PlusCircle size={15} strokeWidth={1.75} />
              <span>List Your Property</span>
            </Link>

            <button
              type="button"
              className="btn d-xl-none border d-inline-flex align-items-center justify-content-center"
              style={{
                borderColor: "var(--him-border-strong)",
                width: "42px",
                height: "42px",
                borderRadius: "var(--him-radius-sm)",
                color: "var(--him-text-primary)",
              }}
              aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((prev) => !prev)}
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile & Tablet Navigation Drawer */}
        {mobileOpen && (
          <div className="d-xl-none pb-3 pt-2 border-top" style={{ borderColor: "var(--him-border)" }}>
            <nav className="d-flex flex-column gap-1" aria-label="Mobile Navigation">
              {NAV_ITEMS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="him-nav-link py-2 px-3"
                  onClick={() => setMobileOpen(false)}
                >
                  {item.label}
                </Link>
              ))}

              <div className="border-top my-2 pt-2 d-flex flex-column gap-2" style={{ borderColor: "var(--him-border)" }}>
                {user ? (
                  <>
                    <Link
                      href="/dashboard"
                      className="him-btn-outline"
                      onClick={() => setMobileOpen(false)}
                    >
                      <LayoutDashboard size={16} />
                      <span>My Dashboard ({user.role})</span>
                    </Link>
                    <button type="button" onClick={handleLogout} className="btn btn-outline-danger btn-sm">
                      <LogOut size={15} className="me-1" />
                      Sign Out
                    </button>
                  </>
                ) : (
                  <Link
                    href="/login"
                    className="him-btn-outline"
                    onClick={() => setMobileOpen(false)}
                  >
                    <LogIn size={16} />
                    <span>Sign In / Register</span>
                  </Link>
                )}

                <Link
                  href="/list-property"
                  className="him-btn-primary"
                  onClick={() => setMobileOpen(false)}
                >
                  <PlusCircle size={16} strokeWidth={1.75} />
                  <span>List Your Property</span>
                </Link>
              </div>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
