import Link from "next/link";

export default function NotFound() {
  return (
    <section className="section">
      <div className="container">
        <div className="card stack-md" style={{ maxWidth: 560, margin: "0 auto", textAlign: "center", padding: "56px 32px" }}>
          <span className="eyebrow">404 · Page Not Found</span>
          <h1 style={{ fontSize: "2.6rem" }}>That page isn&apos;t on the shelf.</h1>
          <p className="text-muted">
            Head back to the live San Antonio pickup menu or check batch lab reports.
          </p>
          <div className="row-wrap" style={{ justifyContent: "center" }}>
            <Link href="/menu" className="btn btn-primary">
              Browse live menu
            </Link>
            <Link href="/lab-reports" className="btn btn-secondary">
              Lab reports
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
