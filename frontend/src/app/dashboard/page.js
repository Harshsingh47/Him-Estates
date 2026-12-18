"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Building2,
  Clock,
  CheckCircle2,
  Heart,
  Bell,
  PlusCircle,
  AlertTriangle,
} from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";
import { getClientApiUrl } from "@/lib/api";
import StatusBadge from "@/components/common/StatusBadge";
import { formatInrPrice } from "@/lib/formatters";

export default function DashboardOverviewPage() {
  const { user } = useAuth();
  const [listings, setListings] = useState([]);
  const [favouritesCount, setFavouritesCount] = useState(0);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      fetch(getClientApiUrl("/api/properties/mine"), { credentials: "include" }).then((r) => r.json()),
      fetch(getClientApiUrl("/api/favourites"), { credentials: "include" }).then((r) => r.json()),
      fetch(getClientApiUrl("/api/users/notifications"), { credentials: "include" }).then((r) => r.json()),
    ])
      .then(([mineJson, favJson, notifJson]) => {
        if (cancelled) return;
        setListings(Array.isArray(mineJson?.data) ? mineJson.data : []);
        setFavouritesCount(Array.isArray(favJson?.data) ? favJson.data.length : 0);
        const notifs = Array.isArray(notifJson?.data) ? notifJson.data : [];
        setUnreadNotifications(notifs.filter((n) => !n.isRead).length);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const counts = {
    total: listings.length,
    approved: listings.filter((l) => l.status === "APPROVED").length,
    pending: listings.filter((l) => l.status === "PENDING").length,
    draftOrRejected: listings.filter((l) => l.status === "DRAFT" || l.status === "REJECTED").length,
  };

  return (
    <div className="d-flex flex-column gap-4">
      <div className="p-4 rounded-3 border bg-white d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3" style={{ borderColor: "var(--him-border)" }}>
        <div>
          <div className="him-eyebrow mb-1">Dashboard Overview</div>
          <h1 className="h3 him-font-display fw-semibold mb-1">
            Welcome back, {user?.profile?.fullName || user?.email}
          </h1>
          <p className="small mb-0" style={{ color: "var(--him-text-muted)" }}>
            Role: <strong className="text-dark">{user?.role}</strong> ·{" "}
            Email: {user?.emailVerifiedAt ? "Verified" : "Unverified"} ·{" "}
            Mobile: {user?.phoneVerifiedAt ? "Verified" : "Unverified"}
          </p>
        </div>

        <Link href="/dashboard/listings/new" className="him-btn-primary flex-shrink-0">
          <PlusCircle size={16} />
          <span>Add New Property</span>
        </Link>
      </div>

      {(!user?.emailVerifiedAt || !user?.phoneVerifiedAt) && (
        <div
          className="p-3 px-4 rounded-3 border d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-2"
          style={{
            backgroundColor: "var(--him-gold-50)",
            borderColor: "rgba(192,149,70,0.45)",
          }}
        >
          <div className="d-flex align-items-center gap-2 small">
            <AlertTriangle size={18} style={{ color: "var(--him-gold-700)" }} />
            <span>
              Complete your {!user?.emailVerifiedAt ? "email" : "mobile OTP"} verification in Account Settings to strengthen listing trust.
            </span>
          </div>
          <Link href="/dashboard/settings" className="btn btn-sm btn-outline-dark flex-shrink-0">
            Verify Now
          </Link>
        </div>
      )}

      {/* KPI Row */}
      <div className="row g-3">
        <div className="col-6 col-md-3">
          <div className="p-3 rounded-3 border bg-white h-100" style={{ borderColor: "var(--him-border)" }}>
            <div className="small mb-1 d-flex align-items-center gap-1" style={{ color: "var(--him-text-muted)" }}>
              <Building2 size={14} style={{ color: "var(--him-green-700)" }} />
              <span>My Listings</span>
            </div>
            <div className="fs-3 fw-bold him-tabular">{loading ? "—" : counts.total}</div>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="p-3 rounded-3 border bg-white h-100" style={{ borderColor: "var(--him-border)" }}>
            <div className="small mb-1 d-flex align-items-center gap-1" style={{ color: "var(--him-text-muted)" }}>
              <CheckCircle2 size={14} style={{ color: "var(--him-success)" }} />
              <span>Approved</span>
            </div>
            <div className="fs-3 fw-bold him-tabular">{loading ? "—" : counts.approved}</div>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="p-3 rounded-3 border bg-white h-100" style={{ borderColor: "var(--him-border)" }}>
            <div className="small mb-1 d-flex align-items-center gap-1" style={{ color: "var(--him-text-muted)" }}>
              <Clock size={14} style={{ color: "var(--him-warning)" }} />
              <span>Pending Review</span>
            </div>
            <div className="fs-3 fw-bold him-tabular">{loading ? "—" : counts.pending}</div>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="p-3 rounded-3 border bg-white h-100" style={{ borderColor: "var(--him-border)" }}>
            <div className="small mb-1 d-flex align-items-center gap-1" style={{ color: "var(--him-text-muted)" }}>
              <Heart size={14} style={{ color: "#B8433E" }} />
              <span>Favourites</span>
            </div>
            <div className="fs-3 fw-bold him-tabular">{loading ? "—" : favouritesCount}</div>
          </div>
        </div>
      </div>

      {/* Recent Listings + Notifications summary */}
      <div className="p-4 rounded-3 border bg-white" style={{ borderColor: "var(--him-border)" }}>
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h2 className="h5 him-font-display fw-semibold mb-0">Recent Submissions</h2>
          <Link href="/dashboard/listings" className="small fw-semibold text-decoration-none" style={{ color: "var(--him-green-700)" }}>
            View All
          </Link>
        </div>

        {loading ? (
          <p className="small mb-0" style={{ color: "var(--him-text-muted)" }}>Loading listings...</p>
        ) : listings.length === 0 ? (
          <div className="text-center py-4">
            <p className="small mb-3" style={{ color: "var(--him-text-muted)" }}>
              You haven’t submitted any properties yet.
            </p>
            <Link href="/dashboard/listings/new" className="him-btn-outline">
              Submit Your First Property
            </Link>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table table-sm align-middle mb-0">
              <thead>
                <tr className="small" style={{ color: "var(--him-text-muted)" }}>
                  <th>ID</th>
                  <th>Property</th>
                  <th>Location</th>
                  <th>Price</th>
                  <th>Status</th>
                  <th className="text-end">Action</th>
                </tr>
              </thead>
              <tbody>
                {listings.slice(0, 5).map((item) => (
                  <tr key={item.id} className="small">
                    <td className="him-tabular fw-semibold">{item.propertyCode}</td>
                    <td>{item.title}</td>
                    <td>{item.city}, {item.district}</td>
                    <td className="him-tabular">{formatInrPrice(item.priceInr)}</td>
                    <td><StatusBadge status={item.status} /></td>
                    <td className="text-end">
                      <Link href={`/dashboard/listings/${item.id}/edit`} className="btn btn-sm btn-outline-secondary">
                        Edit
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="p-3 px-4 rounded-3 border bg-white d-flex justify-content-between align-items-center" style={{ borderColor: "var(--him-border)" }}>
        <div className="d-flex align-items-center gap-2 small">
          <Bell size={16} style={{ color: "var(--him-green-700)" }} />
          <span>
            You have <strong>{unreadNotifications}</strong> unread notification(s).
          </span>
        </div>
        <Link href="/dashboard/notifications" className="small fw-semibold text-decoration-none" style={{ color: "var(--him-green-700)" }}>
          Open Notifications
        </Link>
      </div>
    </div>
  );
}
