export default function PropertyDetailLoading() {
  return (
    <section className="py-4 py-md-5 him-section-offwhite min-vh-100">
      <div className="container placeholder-glow">
        <div className="mb-4">
          <span className="placeholder col-6 rounded-2 d-block mb-2" style={{ height: "38px" }} />
          <span className="placeholder col-4 rounded-2 d-block" style={{ height: "18px" }} />
        </div>
        <div className="row g-4">
          <div className="col-lg-8">
            <div className="placeholder col-12 rounded-3 mb-4" style={{ height: "400px" }} />
            <div className="p-4 rounded-3 border bg-white" style={{ borderColor: "var(--him-border)", height: "200px" }} />
          </div>
          <div className="col-lg-4">
            <div className="p-4 rounded-3 border bg-white" style={{ borderColor: "var(--him-border)", height: "320px" }} />
          </div>
        </div>
      </div>
    </section>
  );
}
