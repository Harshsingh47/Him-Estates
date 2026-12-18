export default function RootLoading() {
  return (
    <div className="container py-5">
      <div className="placeholder-glow">
        <div className="mb-3">
          <span className="placeholder col-3 rounded-2" style={{ height: "20px" }} />
        </div>
        <div className="mb-4">
          <span className="placeholder col-6 rounded-2" style={{ height: "38px" }} />
        </div>
        <div className="row g-4">
          {[1, 2, 3].map((item) => (
            <div key={item} className="col-md-4">
              <div className="card border p-3 rounded-3" style={{ borderColor: "var(--him-border)" }}>
                <div className="placeholder col-12 rounded-2 mb-3" style={{ height: "190px" }} />
                <div className="placeholder col-8 rounded-2 mb-2" style={{ height: "20px" }} />
                <div className="placeholder col-5 rounded-2" style={{ height: "16px" }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
