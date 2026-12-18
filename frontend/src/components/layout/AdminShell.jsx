"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  Building2,
  Users,
  MessageSquare,
  FolderTree,
  MapPin,
  Settings,
  Mail,
  History,
  LogOut,
  ShieldAlert,
} from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";

const ADMIN_LINKS = [
  { href: "/admin", label: "Overview", icon: BarChart3, exact: true },
  { href: "/admin/properties", label: "Property Moderation", icon: Building2, exact: false },
  { href: "/admin/users", label: "Users & Partners", icon: Users, exact: true },
  { href: "/admin/enquiries", label: "Enquiries CRM", icon: MessageSquare, exact: true },
  { href: "/admin/categories", label: "Categories", icon: FolderTree, exact: true },
  { href: "/admin/locations", label: "Locations", icon: MapPin, exact: true },
  { href: "/admin/settings", label: "Website Settings", icon: Settings, exact: true },
  { href: "/admin/messages", label: "Contact Inbox", icon: Mail, exact: true },
  { href: "/admin/audit-logs", label: "Audit Logs", icon: History, exact: true },
];

export default function AdminShell({ children }) {
  const { user, loading, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.replace(`/login?next=${encodeURIComponent(pathname || "/admin")}`);
    }
  }, [loading, user, router, pathname]);

  if (loading || !user) {
    return (
      <section className="py-5 him-section-offwhite min-vh-100">
        <div className="container py-5 text-center">
          <div className="spinner-border text-success mb-3" role="status" />
          <div className="small" style={{ color: "var(--him-text-muted)" }}>
            Verifying Super Admin session...
          </div>
        </div>
      </section>
    );
  }

  if (user.role !== "SUPER_ADMIN") {
    return (
      <section className="py-5 him-section-offwhite min-vh-100">
        <div className="container py-5 text-center" style={{ maxWidth: "540px" }}>
          <div className="p-5 rounded-3 border bg-white" style={{ borderColor: "var(--him-border)" }}>
            <ShieldAlert size={40} className="text-danger mb-3" />
            <h1 className="h4 him-font-display fw-semibold mb-2">Super Admin Access Required</h1>
            <p className="small mb-4" style={{ color: "var(--him-text-muted)" }}>
              Your account ({user.role}) does not have administrative permissions for this area.
            </p>
            <Link href="/dashboard" className="him-btn-primary">
              Return to Seller Dashboard
            </Link>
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
          <aside className="col-lg-3">
            <div
              className="p-4 rounded-3 border bg-white sticky-top"
              style={{ borderColor: "var(--him-border)", top: "92px" }}
            >
              <div className="pb-3 mb-3 border-bottom" style={{ borderColor: "var(--him-border)" }}>
                <div
                  className="small fw-bold text-uppercase"
                  style={{ color: "var(--him-gold-700)", fontSize: "0.7rem", letterSpacing: "0.11em" }}
                >
                  HimEstates Admin Console
                </div>
                <div className="fw-semibold text-truncate mt-1">
                  {user.profile?.fullName || "Super Admin"}
                </div>
                <div className="small text-truncate" style={{ color: "var(--him-text-muted)" }}>
                  {user.email}
                </div>
              </div>

              <nav className="d-flex flex-column gap-1" aria-label="Admin Navigation">
                {ADMIN_LINKS.map((item) => {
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

          <div className="col-lg-9">{children}</div>
        </div>
      </div>
    </section>
  );
}
