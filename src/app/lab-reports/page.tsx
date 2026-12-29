import { Suspense } from "react";
import { listCOAs } from "@/lib/store";
import { buildBreadcrumbJsonLd, buildMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import { LabReportsBrowser } from "@/components/LabReportsBrowser";

export const dynamic = "force-dynamic";

export const metadata = buildMetadata({
  title: "Lab Reports & COAs",
  description:
    "Verify batch-specific ISO/IEC 17025 Certificates of Analysis (COAs) for every consumable hemp product stocked at TRX Hemp Co. on Walzem Road in San Antonio.",
  path: "/lab-reports",
  image: "/images/prod-botanical.jpg",
});

export default async function LabReportsPage() {
  const coas = await listCOAs();

  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Lab Reports", path: "/lab-reports" },
        ])}
      />

      <div className="page-header">
        <div className="container">
          <span className="eyebrow">{coas.length} Published Batch Reports</span>
          <h1 className="mt-1">Lab Reports (COAs)</h1>
          <p>
            Every consumable product sold at TRX Hemp Co. is verified by an
            ISO/IEC 17025 accredited third-party laboratory for cannabinoid potency
            and full contaminant screening. Full original PDFs are also archived at
            our Walzem Road counter.
          </p>
        </div>
      </div>

      <section className="section-tight">
        <div className="container stack-lg">
          <Suspense fallback={<div className="card">Loading lab reports...</div>}>
            <LabReportsBrowser coas={coas} />
          </Suspense>

          <div className="card stack-md" style={{ background: "var(--bg-tint)" }}>
            <span className="eyebrow">Quick Guide</span>
            <h2>How to read a Texas hemp COA</h2>
            <div className="grid-3">
              <div className="stack-sm">
                <h3 style={{ fontSize: "1.25rem" }}>1. Match the Batch ID</h3>
                <p className="text-sm text-muted">
                  Confirm the batch code printed on your jar or can label matches
                  the COA Batch ID shown here.
                </p>
              </div>
              <div className="stack-sm">
                <h3 style={{ fontSize: "1.25rem" }}>2. Check Total THC</h3>
                <p className="text-sm text-muted">
                  Under Texas DSHS 25 TAC Chapter 300, total THC accounts for both
                  Delta-9 THC and THCA (Δ9 + 0.877 × THCA ≤ 0.3% dry weight where required).
                </p>
              </div>
              <div className="stack-sm">
                <h3 style={{ fontSize: "1.25rem" }}>3. Verify 5-Panel Safety</h3>
                <p className="text-sm text-muted">
                  Look for PASS ratings across pesticides, heavy metals,
                  microbials, residual solvents, and mycotoxins from an ISO 17025 lab.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
