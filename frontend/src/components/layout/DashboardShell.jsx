"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Building2,
  PlusCircle,
  ClipboardCheck,
  Heart,
  User,
  Bell,
  Settings,
  LogOut,
  ShieldAlert,
} from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";

const DASHBOARD_LINKS = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/dashboard/listings", label: "My Listings", icon: Building2, exact: true },
  { href: "/dashboard/listings/new", label: "Add Property", icon: PlusCircle, exact: true },
  { href: "/dashboard/status", label: "Listing Status", icon: ClipboardCheck, exact: true },
  { href: "/dashboard/favourites", label: "Favourites", icon: Heart, exact: true },
  { href: "/dashboard/profile", label: "Profile Settings", icon: User, exact: true },
  { href: "/dashboard/notifications", label: "Notifications", icon: Bell, exact: true },
  { href: "/dashboard/settings", label: "Account Settings", icon: Settings, exact: true },
];

export default function DashboardShell({ children }) {
  const { user, loading, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.replace(`/login?next=${encodeURIComponent(pathname || "/dashboard")}`);
    }
  }, [loading, user, router, pathname]);

  if (loading || !user) {
    return (
      <section className="py-5 him-section-offwhite min-vh-100">
        <div className="container py-5 text-center">
          <div className="spinner-border text-success mb-3" role="status" />
          <div className="small" style={{ color: "var(--him-text-muted)" }}>
            Loading your HimEstates workspace...
          </div>
        </div>
      </section>
    );
  }

  async function handleSignOut() {
    await logout();
    router.push("/");
  }

  return (
    <section className="py-4 py-md-5 him-section-offwhite min-vh-100">
      <div className="container">
        <div className="row g-4">
          {/* Sidebar Navigation */}
          <aside className="col-lg-3">
            <div className="p-4 rounded-3 border bg-white sticky-top" style={{ borderColor: "var(--him-border)", top: "92px" }}>
              <div className="pb-3 mb-3 border-bottom" style={{ borderColor: "var(--him-border)" }}>
                <div className="small fw-semibold text-uppercase" style={{ color: "var(--him-gold-700)", fontSize: "0.7rem", letterSpacing: "0.1em" }}>
                  {user.role.replace("_", " ")} Account
                </div>
                <div className="fw-semibold text-truncate mt-1">
                  {user.profile?.fullName || user.email}
                </div>
                <div className="small text-truncate" style={{ color: "var(--him-text-muted)" }}>
                  {user.email}
                </div>
              </div>

              <nav className="d-flex flex-column gap-1" aria-label="User Dashboard Navigation">
                {DASHBOARD_LINKS.map((item) => {
                  const Icon = item.icon;
                  const active = item.exact
                    ? pathname === item.href
                    : pathname.startsWith(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className="d-flex align-items-center gap-2 px-3 py-2 rounded-2 text-decoration-none small fw-medium"
                      style={
                        active
                          ? { backgroundColor: "var(--him-green-700)", color: "#FFFFFF" }
                          : { color: "var(--him-text-primary)" }
                      }
                    >
                      <Icon size={16} />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}

                {user.role === "SUPER_ADMIN" && (
                  <Link
                    href="/admin"
                    className="d-flex align-items-center gap-2 px-3 py-2 rounded-2 text-decoration-none small fw-semibold mt-2 border"
                    style={{
                      backgroundColor: "var(--him-gold-50)",
                      color: "var(--him-gold-700)",
                      borderColor: "rgba(192,149,70,0.45)",
                    }}
                  >
                    <ShieldAlert size={16} />
                    <span>Admin Panel (Phase 4)</span>
                  </Link>
                )}

                <button
                  type="button"
                  onClick={handleSignOut}
                  className="btn btn-link text-start px-3 py-2 mt-2 text-decoration-none small fw-medium text-danger d-flex align-items-center gap-2"
                >
                  <LogOut size={16} />
                  <span>Sign Out</span>
                </button>
              </nav>
            </div>
          </aside>

          {/* Main Dashboard View */}
          <div className="col-lg-9">{children}</div>
        </div>
      </div>
    </section>
  );
}
