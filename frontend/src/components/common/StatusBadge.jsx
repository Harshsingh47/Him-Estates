const STATUS_STYLES = {
  APPROVED: { bg: "#EAF5EF", color: "#2A7B56", border: "rgba(42,123,86,0.3)", label: "Approved" },
  PENDING: { bg: "#F9F5EC", color: "#8B6828", border: "rgba(192,149,70,0.4)", label: "Pending Review" },
  REJECTED: { bg: "#FCEEEE", color: "#B8433E", border: "rgba(184,67,62,0.3)", label: "Rejected" },
  DRAFT: { bg: "#EDF3F6", color: "#2C6E7F", border: "rgba(44,110,127,0.3)", label: "Draft" },
  INACTIVE: { bg: "#F1F3F2", color: "#737B75", border: "rgba(115,123,117,0.3)", label: "Inactive" },
  SOLD: { bg: "#E9F1EE", color: "#1E493F", border: "rgba(30,73,63,0.35)", label: "Sold" },
};

export default function StatusBadge({ status }) {
  const s = STATUS_STYLES[status] || STATUS_STYLES.PENDING;
  return (
    <span
      className="badge rounded-pill fw-semibold"
      style={{
        backgroundColor: s.bg,
        color: s.color,
        border: `1px solid ${s.border}`,
        padding: "0.35rem 0.7rem",
        fontSize: "0.75rem",
      }}
    >
      {s.label}
    </span>
  );
}
