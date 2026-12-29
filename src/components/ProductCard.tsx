"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { FlaskConical, Bell, Check, ShoppingBag } from "lucide-react";
import type { Product } from "@/lib/types";
import { formatMoney, getCategoryMeta } from "@/lib/site-config";
import { useCart } from "./CartProvider";

export function ProductCard({
  product,
  headingTag = "h2",
}: {
  product: Product;
  headingTag?: "h2" | "h3";
}) {
  const { addItem } = useCart();
  const initialIdx = Math.max(
    0,
    product.variants.findIndex((v) => v.stockQty > 0)
  );
  const [selectedIdx, setSelectedIdx] = useState(initialIdx);
  const [notifyOpen, setNotifyOpen] = useState(false);
  const [alertContact, setAlertContact] = useState("");
  const [alertDone, setAlertDone] = useState(false);
  const [alertBusy, setAlertBusy] = useState(false);
  const [alertError, setAlertError] = useState("");

  const variant = product.variants[selectedIdx] ?? product.variants[0];
  const catMeta = getCategoryMeta(product.category);
  const Heading = headingTag;

  const badgeClass =
    variant.stockStatus === "in"
      ? "badge badge-in"
      : variant.stockStatus === "low"
      ? "badge badge-low"
      : "badge badge-out";
  const badgeText =
    variant.stockStatus === "in"
      ? "In stock"
      : variant.stockStatus === "low"
      ? `Only ${variant.stockQty} left`
      : "Out of stock";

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
      1
    );
  };

  const handleNotifySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAlertError("");
    if (!alertContact.trim()) {
      setAlertError("Enter an email address or 10-digit phone number.");
      return;
    }
    setAlertBusy(true);
    try {
      const channel = alertContact.includes("@") ? "email" : "sms";
      const res = await fetch("/api/alerts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          alertType: "restock",
          contact: alertContact.trim(),
          channel,
          productId: product.id,
          productName: product.name,
          variantLabel: variant.label,
          ageConfirmed: true,
        }),
      });
      if (!res.ok) {
        const d = (await res.json()) as { error?: string };
        setAlertError(d.error || "Could not save alert.");
      } else {
        setAlertDone(true);
      }
    } catch {
      setAlertError("Network error. Please try again.");
    } finally {
      setAlertBusy(false);
    }
  };

  return (
    <article className="product-card" id={`product-${product.slug}`}>
      <Link href={`/menu/${product.slug}`} className="product-media">
        <Image
          src={product.image}
          alt={`${product.name} studio photo`}
          width={600}
          height={600}
          sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 33vw"
        />
        <div className="product-media-badges">
          <span className={badgeClass}>{badgeText}</span>
          {product.newDrop ? (
            <span className="badge badge-gold">New Drop</span>
          ) : null}
        </div>
      </Link>

      <div className="product-body">
        <div className="product-meta-row">
          <span>
            {product.brand} · {catMeta?.shortLabel ?? product.category}
          </span>
          {product.coaBatchId ? (
            <Link
              href={`/lab-reports?batch=${encodeURIComponent(product.coaBatchId)}`}
              className="row"
              style={{ gap: 4, color: "var(--status-in)", textTransform: "none", letterSpacing: 0, fontWeight: 600 }}
              title={`View Lab Report ${product.coaBatchId}`}
            >
              <FlaskConical size={13} aria-hidden="true" />
              <span>COA</span>
            </Link>
          ) : null}
        </div>

        <Heading className="product-title">
          <Link href={`/menu/${product.slug}`}>{product.name}</Link>
        </Heading>

        <p className="text-sm text-muted">{product.shortTagline}</p>

        <div className="row-between">
          <span className="product-price">{formatMoney(variant.priceCents)}</span>
          <span className="text-xs text-muted">{product.potencySummary}</span>
        </div>

        {product.variants.length > 1 ? (
          <div
            className="variant-pills"
            role="radiogroup"
            aria-label={`Select option for ${product.name}`}
          >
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
                  setNotifyOpen(false);
                  setAlertDone(false);
                }}
              >
                {v.label}
              </button>
            ))}
          </div>
        ) : (
          <div className="text-xs text-muted">{variant.label}</div>
        )}

        <div className="product-card-footer">
          {variant.stockQty > 0 ? (
            <div className="row" style={{ gap: 8 }}>
              <button
                type="button"
                className="btn btn-primary"
                style={{ flex: 1 }}
                onClick={handleAdd}
              >
                <ShoppingBag size={16} aria-hidden="true" />
                <span>Add to bag</span>
              </button>
              <Link
                href={`/menu/${product.slug}`}
                className="btn btn-secondary btn-sm"
                style={{ minHeight: 44 }}
              >
                Details
              </Link>
            </div>
          ) : alertDone ? (
            <div className="notice notice-success row" style={{ gap: 6, padding: "10px 12px" }}>
              <Check size={16} />
              <span>Restock alert saved for {variant.label}.</span>
            </div>
          ) : notifyOpen ? (
            <form onSubmit={handleNotifySubmit} className="stack-sm">
              <label className="sr-only" htmlFor={`alert-${variant.id}`}>
                Email or phone for restock alert
              </label>
              <input
                id={`alert-${variant.id}`}
                type="text"
                className="input"
                placeholder="Email or mobile # (21+)"
                value={alertContact}
                onChange={(e) => setAlertContact(e.target.value)}
              />
              {alertError ? (
                <span className="text-xs" style={{ color: "var(--status-out)" }}>
                  {alertError}
                </span>
              ) : null}
              <div className="row" style={{ gap: 6 }}>
                <button
                  type="submit"
                  className="btn btn-gold btn-sm"
                  style={{ flex: 1, minHeight: 44 }}
                  disabled={alertBusy}
                >
                  {alertBusy ? "Saving..." : "Notify me when back"}
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => setNotifyOpen(false)}
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <button
              type="button"
              className="btn btn-secondary btn-block"
              onClick={() => setNotifyOpen(true)}
            >
              <Bell size={16} aria-hidden="true" />
              <span>Notify me when back in stock</span>
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
