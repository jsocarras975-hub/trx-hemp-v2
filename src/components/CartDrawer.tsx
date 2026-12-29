"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { X, Plus, Minus, Trash2, ShoppingBag } from "lucide-react";
import { useCart } from "./CartProvider";
import { formatMoney } from "@/lib/site-config";

export function CartDrawer() {
  const {
    items,
    drawerOpen,
    closeDrawer,
    updateQty,
    removeItem,
    subtotalCents,
    estimatedTaxCents,
    estimatedTotalCents,
  } = useCart();

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeDrawer();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen, closeDrawer]);

  if (!drawerOpen) return null;

  return (
    <div
      className="overlay-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Pickup bag"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeDrawer();
      }}
    >
      <div className="drawer-panel">
        <div className="drawer-header">
          <div className="row">
            <ShoppingBag size={18} aria-hidden="true" />
            <h2 style={{ fontSize: "1.45rem" }}>Pickup Bag</h2>
          </div>
          <button
            type="button"
            className="icon-btn"
            aria-label="Close pickup bag"
            onClick={closeDrawer}
          >
            <X size={20} />
          </button>
        </div>

        <div className="drawer-body">
          {items.length === 0 ? (
            <div className="stack-md" style={{ textAlign: "center", paddingTop: 48 }}>
              <p className="text-muted">Your pickup bag is currently empty.</p>
              <div>
                <Link
                  href="/menu"
                  className="btn btn-primary"
                  onClick={closeDrawer}
                >
                  Browse live menu
                </Link>
              </div>
            </div>
          ) : (
            <div className="stack-md">
              {items.map((item) => (
                <div
                  key={`${item.productId}-${item.variantId}`}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "68px 1fr",
                    gap: 12,
                    paddingBottom: 14,
                    borderBottom: "1px solid var(--border-subtle)",
                  }}
                >
                  <Image
                    src={item.image}
                    alt={item.productName}
                    width={68}
                    height={68}
                    style={{
                      borderRadius: "var(--radius-sm)",
                      objectFit: "cover",
                      width: 68,
                      height: 68,
                    }}
                  />
                  <div className="stack-sm">
                    <div className="row-between" style={{ alignItems: "flex-start" }}>
                      <div>
                        <Link
                          href={`/menu/${item.productSlug}`}
                          className="font-semibold text-sm"
                          onClick={closeDrawer}
                        >
                          {item.productName}
                        </Link>
                        <div className="text-xs text-muted">{item.variantLabel}</div>
                      </div>
                      <span className="font-semibold text-sm">
                        {formatMoney(item.unitPriceCents * item.quantity)}
                      </span>
                    </div>
                    <div className="row-between">
                      <div className="row" style={{ gap: 4 }}>
                        <button
                          type="button"
                          className="icon-btn"
                          style={{
                            border: "1px solid var(--border-subtle)",
                            minWidth: 40,
                            minHeight: 40,
                          }}
                          aria-label={`Decrease quantity of ${item.productName}`}
                          onClick={() =>
                            updateQty(item.productId, item.variantId, item.quantity - 1)
                          }
                        >
                          <Minus size={14} />
                        </button>
                        <span
                          className="text-sm font-semibold"
                          style={{ minWidth: 24, textAlign: "center" }}
                        >
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          className="icon-btn"
                          style={{
                            border: "1px solid var(--border-subtle)",
                            minWidth: 40,
                            minHeight: 40,
                          }}
                          aria-label={`Increase quantity of ${item.productName}`}
                          onClick={() =>
                            updateQty(item.productId, item.variantId, item.quantity + 1)
                          }
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                      <button
                        type="button"
                        className="icon-btn text-muted"
                        aria-label={`Remove ${item.productName}`}
                        onClick={() => removeItem(item.productId, item.variantId)}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {items.length > 0 ? (
          <div className="drawer-footer">
            <div className="row-between text-sm">
              <span className="text-muted">Subtotal</span>
              <span>{formatMoney(subtotalCents)}</span>
            </div>
            <div className="row-between text-sm">
              <span className="text-muted">Est. San Antonio tax (8.25%)</span>
              <span>{formatMoney(estimatedTaxCents)}</span>
            </div>
            <div className="row-between font-semibold">
              <span>Est. total at pickup</span>
              <span>{formatMoney(estimatedTotalCents)}</span>
            </div>
            <p className="text-xs text-muted">
              No online charge. Pay in store with cash or card (21+ photo ID required).
            </p>
            <Link
              href="/checkout"
              className="btn btn-primary btn-block"
              onClick={closeDrawer}
            >
              Proceed to Pickup Checkout
            </Link>
            <Link
              href="/cart"
              className="btn btn-secondary btn-block btn-sm"
              onClick={closeDrawer}
            >
              View Full Bag
            </Link>
          </div>
        ) : null}
      </div>
    </div>
  );
}
