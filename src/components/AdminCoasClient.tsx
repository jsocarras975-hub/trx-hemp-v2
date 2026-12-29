"use client";

import React, { useState } from "react";
import type { CategorySlug, LabReportCOA } from "@/lib/types";
import { CATEGORIES } from "@/lib/site-config";

export function AdminCoasClient({ initialCoas }: { initialCoas: LabReportCOA[] }) {
  const [coas, setCoas] = useState(initialCoas);
  const [batchId, setBatchId] = useState("");
  const [productName, setProductName] = useState("");
  const [category, setCategory] = useState<CategorySlug>("edibles");
  const [labName, setLabName] = useState("Kaycha Labs TX");
  const [d9, setD9] = useState("0.20");
  const [thca, setThca] = useState("0.00");
  const [cbd, setCbd] = useState("0.10");
  const [notes, setNotes] = useState("");
  const [notice, setNotice] = useState("");

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice("");
    const res = await fetch("/api/admin/coas", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        batchId: batchId.trim().toUpperCase(),
        productIds: [],
        productNames: [productName.trim()],
        category,
        labName,
        accreditation: "ISO/IEC 17025:2017",
        testDate: new Date().toISOString().slice(0, 10),
        delta9ThcPct: parseFloat(d9 || "0"),
        thcaPct: parseFloat(thca || "0"),
        cbdPct: parseFloat(cbd || "0"),
        notes: notes.trim() || "5-panel safety screening passed.",
      }),
    });
    if (res.ok) {
      const d = (await res.json()) as { report: LabReportCOA };
      setCoas((prev) => [d.report, ...prev.filter((c) => c.batchId !== d.report.batchId)]);
      setBatchId("");
      setProductName("");
      setNotes("");
      setNotice(`Published COA ${d.report.batchId} to /lab-reports.`);
    }
  };

  return (
    <div className="stack-lg">
      {notice ? <div className="notice notice-success text-sm">{notice}</div> : null}

      <form onSubmit={add} className="card stack-md">
        <h2 style={{ fontSize: "1.5rem" }}>Publish New Batch COA</h2>
        <div className="grid-3">
          <div className="field">
            <label className="field-label" htmlFor="coa-b">Batch ID</label>
            <input id="coa-b" className="input" required placeholder="TRX-2026-NEW-001" value={batchId} onChange={(e) => setBatchId(e.target.value)} />
          </div>
          <div className="field">
            <label className="field-label" htmlFor="coa-p">Product Name</label>
            <input id="coa-p" className="input" required value={productName} onChange={(e) => setProductName(e.target.value)} />
          </div>
          <div className="field">
            <label className="field-label" htmlFor="coa-cat">Category</label>
            <select id="coa-cat" className="select" value={category} onChange={(e) => setCategory(e.target.value as CategorySlug)}>
              {CATEGORIES.filter((c) => c.slug !== "accessories").map((c) => (
                <option key={c.slug} value={c.slug}>{c.label}</option>
              ))}
            </select>
          </div>
          <div className="field">
            <label className="field-label" htmlFor="coa-lab">Lab Name</label>
            <input id="coa-lab" className="input" required value={labName} onChange={(e) => setLabName(e.target.value)} />
          </div>
          <div className="field">
            <label className="field-label" htmlFor="coa-d9">Delta-9 THC (%)</label>
            <input id="coa-d9" type="number" step="0.01" className="input" value={d9} onChange={(e) => setD9(e.target.value)} />
          </div>
          <div className="field">
            <label className="field-label" htmlFor="coa-thca">THCA (%)</label>
            <input id="coa-thca" type="number" step="0.01" className="input" value={thca} onChange={(e) => setThca(e.target.value)} />
          </div>
        </div>
        <div className="grid-2">
          <div className="field">
            <label className="field-label" htmlFor="coa-cbd">CBD (%)</label>
            <input id="coa-cbd" type="number" step="0.01" className="input" value={cbd} onChange={(e) => setCbd(e.target.value)} />
          </div>
          <div className="field">
            <label className="field-label" htmlFor="coa-notes">Compliance note</label>
            <input id="coa-notes" className="input" placeholder="Verified under 0.3% dry weight" value={notes} onChange={(e) => setNotes(e.target.value)} />
          </div>
        </div>
        <div>
          <button type="submit" className="btn btn-primary">Publish Batch COA</button>
        </div>
      </form>

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Batch ID</th>
              <th>Product</th>
              <th>Lab</th>
              <th>Date</th>
              <th>Total THC</th>
              <th>CBD</th>
            </tr>
          </thead>
          <tbody>
            {coas.map((c) => (
              <tr key={c.batchId}>
                <td className="font-semibold">{c.batchId}</td>
                <td>{c.productNames.join(", ")}</td>
                <td className="text-sm">{c.labName}</td>
                <td className="text-sm text-muted">{c.testDate}</td>
                <td>{c.totalThcPct}%</td>
                <td>{c.cbdPct}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
