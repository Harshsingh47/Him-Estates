export default function DashboardLoading() {
  return (
    <div className="container py-5 placeholder-glow">
      <span className="placeholder col-4 rounded-2 d-block mb-3" style={{ height: "32px" }} />
      <div className="row g-3">
        {[1, 2, 3].map((n) => (
          <div key={n} className="col-md-4">
            <div className="p-4 rounded-3 border bg-white" style={{ borderColor: "var(--him-border)", height: "130px" }} />
          </div>
        ))}
      </div>
    </div>
  );
}
