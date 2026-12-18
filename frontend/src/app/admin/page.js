"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Building2, Users, MessageSquare, Clock, CheckCircle2, XCircle, Award } from "lucide-react";
import { getClientApiUrl } from "@/lib/api";

function BarMetric({ label, value, total, color = "var(--him-green-700)" }) {
  const pct = total > 0 ? Math.round((value / total) * 100) : 0;
  return (
    <div className="mb-3">
      <div className="d-flex justify-content-between small mb-1">
        <span className="fw-medium">{label}</span>
        <span className="him-tabular" style={{ color: "var(--him-text-muted)" }}>
          {value} ({pct}%)
        </span>
      </div>
      <div className="progress" style={{ height: "8px", backgroundColor: "var(--him-offwhite)" }}>
        <div
          className="progress-bar"
          role="progressbar"
          style={{ width: `${pct}%`, backgroundColor: color }}
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
        />
      </div>
    </div>
  );
}

export default function AdminOverviewPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    fetch(getClientApiUrl("/api/admin/overview"), { credentials: "include" })
      .then((r) => r.json())
      .then((json) => {
        if (!cancelled && json?.success) setStats(json.data);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading || !stats) {
    return <div className="p-4 rounded-3 border bg-white">Loading platform analytics...</div>;
  }

  const p = stats.properties;
  const u = stats.users;
  const e = stats.enquiries;

  return (
    <div className="d-flex flex-column gap-4">
      <div className="p-4 rounded-3 border bg-white d-flex flex-wrap justify-content-between align-items-center gap-3" style={{ borderColor: "var(--him-border)" }}>
        <div>
          <div className="him-eyebrow mb-1">Executive Overview</div>
          <h1 className="h3 him-font-display fw-semibold mb-1">HimEstates Control Center</h1>
          <p className="small mb-0" style={{ color: "var(--him-text-muted)" }}>
            Real-time portfolio moderation, user registrations, and centralized WhatsApp enquiry metrics.
          </p>
        </div>
        <div className="d-flex gap-2">
          <Link href="/admin/properties?status=PENDING" className="him-btn-primary">
            Review Pending ({p.pending})
          </Link>
          <Link href="/admin/enquiries" className="him-btn-outline">
            Enquiries ({e.new} New)
          </Link>
        </div>
      </div>

      {/* Property KPIs */}
      <div className="row g-3">
        <div className="col-6 col-md-4 col-xl">
          <div className="p-3 rounded-3 border bg-white h-100" style={{ borderColor: "var(--him-border)" }}>
            <div className="small d-flex align-items-center gap-1 mb-1" style={{ color: "var(--him-text-muted)" }}>
              <Building2 size={14} style={{ color: "var(--him-green-700)" }} />
              <span>Total Properties</span>
            </div>
            <div className="fs-3 fw-bold him-tabular">{p.total}</div>
          </div>
        </div>
        <div className="col-6 col-md-4 col-xl">
          <div className="p-3 rounded-3 border bg-white h-100" style={{ borderColor: "var(--him-border)" }}>
            <div className="small d-flex align-items-center gap-1 mb-1" style={{ color: "var(--him-text-muted)" }}>
              <Clock size={14} style={{ color: "var(--him-warning)" }} />
              <span>Pending</span>
            </div>
            <div className="fs-3 fw-bold him-tabular">{p.pending}</div>
          </div>
        </div>
        <div className="col-6 col-md-4 col-xl">
          <div className="p-3 rounded-3 border bg-white h-100" style={{ borderColor: "var(--him-border)" }}>
            <div className="small d-flex align-items-center gap-1 mb-1" style={{ color: "var(--him-text-muted)" }}>
              <CheckCircle2 size={14} style={{ color: "var(--him-success)" }} />
              <span>Approved</span>
            </div>
            <div className="fs-3 fw-bold him-tabular">{p.approved}</div>
          </div>
        </div>
        <div className="col-6 col-md-6 col-xl">
          <div className="p-3 rounded-3 border bg-white h-100" style={{ borderColor: "var(--him-border)" }}>
            <div className="small d-flex align-items-center gap-1 mb-1" style={{ color: "var(--him-text-muted)" }}>
              <XCircle size={14} style={{ color: "var(--him-danger)" }} />
              <span>Rejected</span>
            </div>
            <div className="fs-3 fw-bold him-tabular">{p.rejected}</div>
          </div>
        </div>
        <div className="col-12 col-md-6 col-xl">
          <div className="p-3 rounded-3 border bg-white h-100" style={{ borderColor: "var(--him-border)" }}>
            <div className="small d-flex align-items-center gap-1 mb-1" style={{ color: "var(--him-text-muted)" }}>
              <Award size={14} style={{ color: "var(--him-gold-700)" }} />
              <span>Sold</span>
            </div>
            <div className="fs-3 fw-bold him-tabular">{p.sold}</div>
          </div>
        </div>
      </div>

      {/* User & Enquiry KPIs */}
      <div className="row g-3">
        <div className="col-6 col-lg-2">
          <div className="p-3 rounded-3 border bg-white h-100" style={{ borderColor: "var(--him-border)" }}>
            <div className="small mb-1" style={{ color: "var(--him-text-muted)" }}>Total Users</div>
            <div className="fs-4 fw-bold him-tabular">{u.total}</div>
          </div>
        </div>
        <div className="col-6 col-lg-2">
          <div className="p-3 rounded-3 border bg-white h-100" style={{ borderColor: "var(--him-border)" }}>
            <div className="small mb-1" style={{ color: "var(--him-text-muted)" }}>Owners</div>
            <div className="fs-4 fw-bold him-tabular">{u.owners}</div>
          </div>
        </div>
        <div className="col-6 col-lg-2">
          <div className="p-3 rounded-3 border bg-white h-100" style={{ borderColor: "var(--him-border)" }}>
            <div className="small mb-1" style={{ color: "var(--him-text-muted)" }}>Agents</div>
            <div className="fs-4 fw-bold him-tabular">{u.agents}</div>
          </div>
        </div>
        <div className="col-6 col-lg-2">
          <div className="p-3 rounded-3 border bg-white h-100" style={{ borderColor: "var(--him-border)" }}>
            <div className="small mb-1" style={{ color: "var(--him-text-muted)" }}>Builders</div>
            <div className="fs-4 fw-bold him-tabular">{u.builders}</div>
          </div>
        </div>
        <div className="col-6 col-lg-2">
          <div className="p-3 rounded-3 border bg-white h-100" style={{ borderColor: "var(--him-border)" }}>
            <div className="small mb-1 d-flex align-items-center gap-1" style={{ color: "var(--him-text-muted)" }}>
              <MessageSquare size={13} />
              <span>Total Enquiries</span>
            </div>
            <div className="fs-4 fw-bold him-tabular">{e.total}</div>
          </div>
        </div>
        <div className="col-6 col-lg-2">
          <div className="p-3 rounded-3 border bg-white h-100" style={{ borderColor: "var(--him-border)" }}>
            <div className="small mb-1" style={{ color: "var(--him-text-muted)" }}>New Enquiries</div>
            <div className="fs-4 fw-bold him-tabular" style={{ color: "var(--him-green-700)" }}>
              {e.new}
            </div>
          </div>
        </div>
      </div>

      {/* Data Visualizations */}
      <div className="row g-4">
        <div className="col-md-6">
          <div className="p-4 rounded-3 border bg-white h-100" style={{ borderColor: "var(--him-border)" }}>
            <h2 className="h5 him-font-display fw-semibold mb-3">Inventory by Category</h2>
            {(stats.categoryBreakdown || []).map((cat) => (
              <BarMetric
                key={cat.slug}
                label={cat.name}
                value={cat.count}
                total={p.total}
                color="var(--him-green-700)"
              />
            ))}
          </div>
        </div>

        <div className="col-md-6">
          <div className="p-4 rounded-3 border bg-white h-100" style={{ borderColor: "var(--him-border)" }}>
            <h2 className="h5 him-font-display fw-semibold mb-3">Moderation & Partner Mix</h2>
            <BarMetric label="Approved Properties" value={p.approved} total={p.total} color="var(--him-success)" />
            <BarMetric label="Pending Review" value={p.pending} total={p.total} color="var(--him-gold-500)" />
            <BarMetric label="Sold Properties" value={p.sold} total={p.total} color="var(--him-green-900)" />
            <hr className="my-3" />
            <div className="d-flex align-items-center gap-2 small mb-2 fw-semibold">
              <Users size={15} style={{ color: "var(--him-green-700)" }} />
              <span>Seller Role Distribution</span>
            </div>
            <BarMetric label="Owners" value={u.owners} total={u.total} color="#275D50" />
            <BarMetric label="Agents / Brokers" value={u.agents} total={u.total} color="#C09546" />
            <BarMetric label="Builders" value={u.builders} total={u.total} color="#2C6E7F" />
          </div>
        </div>
      </div>
    </div>
  );
}
