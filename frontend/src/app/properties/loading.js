export default function PropertiesLoading() {
  return (
    <section className="py-4 py-md-5 him-section-offwhite min-vh-100">
      <div className="container placeholder-glow">
        <div className="mb-4">
          <span className="placeholder col-4 rounded-2 mb-2 d-block" style={{ height: "22px" }} />
          <span className="placeholder col-6 rounded-2 d-block" style={{ height: "36px" }} />
        </div>
        <div className="row g-4">
          <div className="col-lg-3 d-none d-lg-block">
            <div className="p-4 rounded-3 border bg-white" style={{ borderColor: "var(--him-border)", height: "420px" }} />
          </div>
          <div className="col-lg-9">
            <div className="row g-4">
              {[1, 2, 3, 4, 5, 6].map((item) => (
                <div key={item} className="col-md-6">
                  <div className="p-3 rounded-3 border bg-white" style={{ borderColor: "var(--him-border)" }}>
                    <div className="placeholder col-12 rounded-2 mb-3" style={{ height: "200px" }} />
                    <div className="placeholder col-9 rounded-2 mb-2" style={{ height: "22px" }} />
                    <div className="placeholder col-6 rounded-2" style={{ height: "16px" }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
