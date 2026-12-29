"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { FlaskConical, ShoppingBag, ShieldCheck, Bell, Check, Plus, Minus } from "lucide-react";
import type { LabReportCOA, Product } from "@/lib/types";
import { formatMoney } from "@/lib/site-config";
import { useCart } from "./CartProvider";

export function ProductDetailClient({
  product,
  coa,
}: {
  product: Product;
  coa: LabReportCOA | null;
}) {
  const { addItem } = useCart();
  const initialIdx = Math.max(
    0,
    product.variants.findIndex((v) => v.stockQty > 0)
  );
  const [selectedIdx, setSelectedIdx] = useState(initialIdx);
  const [qty, setQty] = useState(1);
  const [alertContact, setAlertContact] = useState("");
  const [alertDone, setAlertDone] = useState(false);

  const variant = product.variants[selectedIdx] ?? product.variants[0];

  const handleAdd = () => {
    if (!variant || variant.stockQty <= 0) return;
    addItem(
      {
        productId: product.id,
        productSlug: product.slug,
        productName: product.name,
        brand: product.brand,
        category: product.category,
        variantId: variant.id,
        variantLabel: variant.label,
        unitPriceCents: variant.priceCents,
        image: product.image,
        maxQty: variant.stockQty,
      },
      qty
    );
  };

  const handleAlert = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!alertContact.trim()) return;
    const res = await fetch("/api/alerts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        alertType: "restock",
        contact: alertContact.trim(),
        channel: alertContact.includes("@") ? "email" : "sms",
        productId: product.id,
        productName: product.name,
        variantLabel: variant.label,
        ageConfirmed: true,
      }),
    });
    if (res.ok) setAlertDone(true);
  };

  return (
    <div className="split-layout" style={{ gap: 40 }}>
      <div>
        <div
          style={{
            borderRadius: "var(--radius-xl)",
            overflow: "hidden",
            border: "1px solid var(--border-subtle)",
            background: "var(--bg-tint)",
            aspectRatio: "1 / 1",
          }}
        >
          <Image
            src={product.image}
            alt={`${product.name} studio photo`}
            width={800}
            height={800}
            priority
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </div>
      </div>

      <div className="stack-md">
        <div className="row-wrap">
          <span className="eyebrow">{product.brand}</span>
          {product.newDrop ? <span className="badge badge-gold">New Drop</span> : null}
          <span
            className={
              variant.stockStatus === "in"
                ? "badge badge-in"
                : variant.stockStatus === "low"
                ? "badge badge-low"
                : "badge badge-out"
            }
          >
            {variant.stockStatus === "in"
              ? `In stock (${variant.stockQty} available)`
              : variant.stockStatus === "low"
              ? `Low stock (${variant.stockQty} left)`
              : "Out of stock"}
          </span>
        </div>

        <h1 style={{ fontSize: "clamp(2.1rem, 3.8vw, 3.1rem)" }}>{product.name}</h1>
        <p style={{ fontSize: "1.06rem" }}>{product.description}</p>

        <div className="row-between" style={{ paddingTop: 6 }}>
          <span style={{ fontSize: "1.85rem", fontWeight: 600, fontFamily: "var(--font-serif)" }}>
            {formatMoney(variant.priceCents)}
          </span>
          <span className="text-sm text-muted">{product.potencySummary}</span>
        </div>

        <hr className="divider" style={{ margin: "4px 0" }} />

        <div className="stack-sm">
          <span className="field-label">Select option</span>
          <div className="variant-pills" role="radiogroup" aria-label="Product options">
            {product.variants.map((v, idx) => (
              <button
                key={v.id}
                type="button"
                role="radio"
                aria-checked={idx === selectedIdx}
                className={`variant-pill${
                  idx === selectedIdx ? " variant-pill-active" : ""
                }${v.stockQty <= 0 ? " variant-pill-out" : ""}`}
                onClick={() => {
                  setSelectedIdx(idx);
                  setQty(1);
                  setAlertDone(false);
                }}
              >
                {v.label} — {formatMoney(v.priceCents)}
              </button>
            ))}
          </div>
        </div>

        {variant.stockQty > 0 ? (
          <div className="row-wrap" style={{ gap: 12, marginTop: 6 }}>
            <div
              className="row"
              style={{
                border: "1px solid var(--border-strong)",
                borderRadius: "var(--radius-pill)",
                background: "var(--bg-surface)",
                padding: "2px 6px",
              }}
            >
              <button
                type="button"
                className="icon-btn"
                aria-label="Decrease quantity"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
              >
                <Minus size={16} />
              </button>
              <span className="font-semibold" style={{ minWidth: 28, textAlign: "center" }}>
                {qty}
              </span>
              <button
                type="button"
                className="icon-btn"
                aria-label="Increase quantity"
                onClick={() => setQty((q) => Math.min(variant.stockQty, q + 1))}
              >
                <Plus size={16} />
              </button>
            </div>
            <button
              type="button"
              className="btn btn-primary"
              style={{ flex: "1 1 220px" }}
              onClick={handleAdd}
            >
              <ShoppingBag size={18} aria-hidden="true" />
              <span>Add to Pickup Bag · {formatMoney(variant.priceCents * qty)}</span>
            </button>
          </div>
        ) : alertDone ? (
          <div className="notice notice-success row">
            <Check size={18} />
            <span>Restock alert registered for {variant.label}.</span>
          </div>
        ) : (
          <form onSubmit={handleAlert} className="card stack-sm">
            <div className="row font-semibold text-sm">
              <Bell size={16} aria-hidden="true" />
              <span>Get notified when {variant.label} restocks</span>
            </div>
            <div className="row-wrap">
              <label htmlFor="pdp-restock-contact" className="sr-only">
                Email or phone number
              </label>
              <input
                id="pdp-restock-contact"
                type="text"
                className="input"
                placeholder="Email or mobile # (21+)"
                value={alertContact}
                onChange={(e) => setAlertContact(e.target.value)}
                style={{ flex: "1 1 200px" }}
              />
              <button type="submit" className="btn btn-gold">
                Notify Me
              </button>
            </div>
          </form>
        )}

        <div className="row-wrap" style={{ gap: 8 }}>
          {product.effects.map((ef) => (
            <span key={ef} className="badge badge-neutral">
              {ef}
            </span>
          ))}
        </div>

        <div className="card stack-sm" style={{ background: "var(--bg-canvas)" }}>
          <div className="row font-semibold">
            <ShieldCheck size={18} color="var(--status-in)" aria-hidden="true" />
            <span>Pickup-Only Policy · Adults 21+</span>
          </div>
          <p className="text-sm text-muted">
            Reserve online with zero card charge. Confirm total and pay at 4518 Walzem Rd with cash or card. Valid government ID is checked at pickup.
          </p>
        </div>

        {coa ? (
          <div className="card stack-sm" style={{ borderColor: "rgba(27, 107, 74, 0.25)" }}>
            <div className="row-between">
              <div className="row font-semibold">
                <FlaskConical size={18} color="var(--status-in)" aria-hidden="true" />
                <span>Batch Lab Report Verified</span>
              </div>
              <span className="badge badge-in">ALL PANELS PASS</span>
            </div>
            <p className="text-sm text-muted">
              Batch <strong>{coa.batchId}</strong> · Tested {coa.testDate} by {coa.labName} ({coa.accreditation}). Total THC: {coa.totalThcPct}% · CBD: {coa.cbdPct}%.
            </p>
            <div>
              <Link
                href={`/lab-reports?batch=${encodeURIComponent(coa.batchId)}`}
                className="btn btn-secondary btn-sm"
              >
                Inspect full COA sheet
              </Link>
            </div>
          </div>
        ) : null}

        <div className="table-wrap">
          <table className="table">
            <tbody>
              <tr>
                <th style={{ width: 160 }}>SKU</th>
                <td>{variant.sku}</td>
              </tr>
              <tr>
                <th>Ingredients</th>
                <td>{product.ingredients}</td>
              </tr>
              {product.servingNotes ? (
                <tr>
                  <th>Guidance</th>
                  <td>{product.servingNotes}</td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
