"use client";

import React, { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search, FlaskConical, Printer, X, CheckCircle2 } from "lucide-react";
import type { CategorySlug, LabReportCOA } from "@/lib/types";
import { getCategoryMeta } from "@/lib/site-config";

export function LabReportsBrowser({ coas }: { coas: LabReportCOA[] }) {
  const params = useSearchParams();
  const initialBatch = params.get("batch") ?? "";
  const [query, setQuery] = useState(initialBatch);
  const [category, setCategory] = useState<CategorySlug | "all">("all");
  const [selected, setSelected] = useState<LabReportCOA | null>(
    initialBatch
      ? coas.find((c) => c.batchId.toLowerCase() === initialBatch.toLowerCase()) ?? null
      : null
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return coas.filter((c) => {
      if (category !== "all" && c.category !== category) return false;
      if (q) {
        const hay = `${c.batchId} ${c.productNames.join(" ")} ${c.labName} ${c.notes}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [coas, query, category]);

  return (
    <div className="stack-lg">
      <div className="filter-bar">
        <div className="row-wrap">
          <div style={{ position: "relative", flex: "1 1 280px" }}>
            <Search
              size={18}
              aria-hidden="true"
              style={{
                position: "absolute",
                left: 14,
                top: "50%",
                transform: "translateY(-50%)",
                color: "var(--ink-muted)",
              }}
            />
            <label htmlFor="coa-search" className="sr-only">
              Search batch ID, product, or lab
            </label>
            <input
              id="coa-search"
              type="search"
              className="input"
              placeholder="Search batch ID, product name, or lab..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              style={{ paddingLeft: 42 }}
            />
          </div>
          <div className="filter-row">
            {(["all", "edibles", "drinks", "botanical-hemp"] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                className={`filter-pill${category === cat ? " filter-pill-active" : ""}`}
                onClick={() => setCategory(cat)}
              >
                {cat === "all" ? "All Batches" : getCategoryMeta(cat)?.shortLabel ?? cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid-2">
        {filtered.map((coa) => (
          <article key={coa.batchId} className="card stack-sm">
            <div className="row-between">
              <div className="row">
                <FlaskConical size={18} color="var(--status-in)" aria-hidden="true" />
                <span className="font-semibold text-sm">{coa.batchId}</span>
              </div>
              <span className="badge badge-in">ALL PASS</span>
            </div>
            <h2 style={{ fontSize: "1.45rem" }}>{coa.productNames.join(", ")}</h2>
            <p className="text-sm text-muted">
              {coa.labName} · {coa.accreditation} · Tested {coa.testDate}
            </p>
            <div className="row-wrap" style={{ gap: 10 }}>
              <span className="badge badge-neutral">Total THC: {coa.totalThcPct}%</span>
              <span className="badge badge-neutral">Δ9-THC: {coa.delta9ThcPct}%</span>
              <span className="badge badge-neutral">CBD: {coa.cbdPct}%</span>
              {coa.mgPerServing ? (
                <span className="badge badge-gold">{coa.mgPerServing} mg / serving</span>
              ) : null}
            </div>
            <p className="text-sm">{coa.notes}</p>
            <div className="mt-1">
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                style={{ minHeight: 44 }}
                onClick={() => setSelected(coa)}
              >
                View printable COA sheet
              </button>
            </div>
          </article>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="card" style={{ textAlign: "center", padding: 48 }}>
          <p className="text-muted">No lab reports matched &ldquo;{query}&rdquo;.</p>
        </div>
      ) : null}

      {selected ? (
        <div
          className="overlay-center"
          role="dialog"
          aria-modal="true"
          aria-labelledby="coa-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelected(null);
          }}
        >
          <div
            className="modal-card stack-md"
            style={{ width: "min(680px, 100%)", textAlign: "left", maxHeight: "90vh", overflowY: "auto" }}
          >
            <div className="row-between">
              <div>
                <span className="eyebrow">Certificate of Analysis Summary</span>
                <h2 id="coa-modal-title" style={{ fontSize: "1.9rem" }}>
                  {selected.batchId}
                </h2>
              </div>
              <button
                type="button"
                className="icon-btn no-print"
                aria-label="Close COA sheet"
                onClick={() => setSelected(null)}
              >
                <X size={20} />
              </button>
            </div>

            <div className="table-wrap">
              <table className="table">
                <tbody>
                  <tr>
                    <th>Products Covered</th>
                    <td>{selected.productNames.join(", ")}</td>
                  </tr>
                  <tr>
                    <th>Testing Lab</th>
                    <td>{selected.labName} ({selected.accreditation})</td>
                  </tr>
                  <tr>
                    <th>Report Date</th>
                    <td>{selected.testDate}</td>
                  </tr>
                  <tr>
                    <th>Delta-9 THC (dry wt)</th>
                    <td>{selected.delta9ThcPct}%</td>
                  </tr>
                  <tr>
                    <th>THCA</th>
                    <td>{selected.thcaPct}%</td>
                  </tr>
                  <tr>
                    <th>Total THC (D9 + 0.877×THCA)</th>
                    <td><strong>{selected.totalThcPct}%</strong></td>
                  </tr>
                  <tr>
                    <th>CBD</th>
                    <td>{selected.cbdPct}%</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div>
              <h3 style={{ fontSize: "1.2rem", marginBottom: 10 }}>Safety Screening Panel</h3>
              <div className="row-wrap">
                {Object.entries(selected.panelResults).map(([panel, result]) => {
                  const labels: Record<string, string> = {
                    pesticides: "Pesticides",
                    heavyMetals: "Heavy Metals",
                    microbials: "Microbials",
                    residualSolvents: "Residual Solvents",
                    mycotoxins: "Mycotoxins",
                  };
                  return (
                    <span key={panel} className="badge badge-in" style={{ padding: "6px 12px" }}>
                      <CheckCircle2 size={14} aria-hidden="true" />
                      <span>
                        {labels[panel] ?? panel}: {result}
                      </span>
                    </span>
                  );
                })}
              </div>
            </div>

            <p className="text-sm text-muted">{selected.notes}</p>
            <p className="text-xs text-muted">
              Original full PDF lab certificates are archived at the 4518 Walzem Rd counter for inspection during business hours.
            </p>

            <div className="row-wrap no-print">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => window.print()}
              >
                <Printer size={16} aria-hidden="true" />
                <span>Print Summary</span>
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setSelected(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
