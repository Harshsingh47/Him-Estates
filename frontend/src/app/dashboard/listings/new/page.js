"use client";

import MultiStepListingForm from "@/components/forms/MultiStepListingForm";
import { useAuth } from "@/components/auth/AuthProvider";

export default function AddPropertyDashboardPage() {
  const { user } = useAuth();

  const sellerTypeMap = {
    OWNER: "Owner",
    AGENT: "Agent",
    BUILDER: "Builder",
    BUYER: "Owner",
    SUPER_ADMIN: "Owner",
  };

  return (
    <div className="d-flex flex-column gap-3">
      <div className="p-4 rounded-3 border bg-white" style={{ borderColor: "var(--him-border)" }}>
        <div className="him-eyebrow mb-1">Seller Submission</div>
        <h1 className="h3 him-font-display fw-semibold mb-1">Add New Property</h1>
        <p className="small mb-0" style={{ color: "var(--him-text-muted)" }}>
          Save unfinished details as a draft or submit directly for administrative review.
        </p>
      </div>

      <MultiStepListingForm
        key={user?.id || "anon"}
        allowDraft
        initialSeller={
          user
            ? {
                sellerName: user.profile?.fullName || "",
                sellerPhone: user.phone || "",
                sellerEmail: user.email || "",
                sellerType: sellerTypeMap[user.role] || "Owner",
                companyName:
                  user.agentProfile?.agencyName ||
                  user.builderProfile?.companyName ||
                  "",
              }
            : null
        }
      />
    </div>
  );
}
