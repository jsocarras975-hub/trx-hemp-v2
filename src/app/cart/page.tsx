"use client";

import Link from "next/link";
import Image from "next/image";
import { Plus, Minus, Trash2, ShoppingBag } from "lucide-react";
import { useCart } from "@/components/CartProvider";
import { formatMoney } from "@/lib/site-config";

export default function CartPage() {
  const {
    items,
    hydrated,
    updateQty,
    removeItem,
    subtotalCents,
    estimatedTaxCents,
    estimatedTotalCents,
  } = useCart();

  return (
    <>
      <div className="page-header">
        <div className="container">
          <span className="eyebrow">In-Store Pickup · Pay at Counter</span>
          <h1 className="mt-1">Your Pickup Bag</h1>
          <p>
            Review quantities below. No card is charged online — confirm and pay
            at 4518 Walzem Rd with cash or card (21+ photo ID required).
          </p>
        </div>
      </div>

      <section className="section-tight">
        <div className="container">
          {!hydrated ? (
            <div className="card">Loading pickup bag...</div>
          ) : items.length === 0 ? (
            <div className="card stack-md" style={{ textAlign: "center", padding: "64px 24px" }}>
              <ShoppingBag size={36} style={{ margin: "0 auto", color: "var(--ink-muted)" }} aria-hidden="true" />
              <h2>Your pickup bag is empty.</h2>
              <p className="text-muted">Browse live in-stock edibles, drinks, botanical hemp, and accessories.</p>
              <div>
                <Link href="/menu" className="btn btn-primary">
                  Browse live menu
                </Link>
              </div>
            </div>
          ) : (
            <div className="split-layout">
              <div className="card stack-md">
                {items.map((item) => (
                  <div
                    key={`${item.productId}-${item.variantId}`}
                    style={{
                      display: "grid",
                      gridTemplateColumns: "84px 1fr",
                      gap: 16,
                      paddingBottom: 16,
                      borderBottom: "1px solid var(--border-subtle)",
                    }}
                  >
                    <Image
                      src={item.image}
                      alt={item.productName}
                      width={84}
                      height={84}
                      style={{ borderRadius: "var(--radius-sm)", objectFit: "cover", width: 84, height: 84 }}
                    />
                    <div className="stack-sm">
                      <div className="row-between" style={{ alignItems: "flex-start" }}>
                        <div>
                          <Link href={`/menu/${item.productSlug}`} style={{ fontFamily: "var(--font-serif)", fontSize: "1.3rem", fontWeight: 600 }}>
                            {item.productName}
                          </Link>
                          <div className="text-sm text-muted">
                            {item.variantLabel} · {formatMoney(item.unitPriceCents)} each
                          </div>
                        </div>
                        <span className="font-semibold">
                          {formatMoney(item.unitPriceCents * item.quantity)}
                        </span>
                      </div>
                      <div className="row-between">
                        <div className="row" style={{ gap: 6 }}>
                          <button
                            type="button"
                            className="icon-btn"
                            style={{ border: "1px solid var(--border-strong)" }}
                            aria-label={`Decrease ${item.productName}`}
                            onClick={() => updateQty(item.productId, item.variantId, item.quantity - 1)}
                          >
                            <Minus size={15} />
                          </button>
                          <span className="font-semibold" style={{ minWidth: 26, textAlign: "center" }}>
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            className="icon-btn"
                            style={{ border: "1px solid var(--border-strong)" }}
                            aria-label={`Increase ${item.productName}`}
                            onClick={() => updateQty(item.productId, item.variantId, item.quantity + 1)}
                          >
                            <Plus size={15} />
                          </button>
                        </div>
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          onClick={() => removeItem(item.productId, item.variantId)}
                        >
                          <Trash2 size={15} aria-hidden="true" />
                          <span>Remove</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <aside className="card stack-md">
                <h2 style={{ fontSize: "1.5rem" }}>Summary</h2>
                <div className="stack-sm text-sm">
                  <div className="row-between">
                    <span className="text-muted">Subtotal</span>
                    <span>{formatMoney(subtotalCents)}</span>
                  </div>
                  <div className="row-between">
                    <span className="text-muted">Est. San Antonio tax (8.25%)</span>
                    <span>{formatMoney(estimatedTaxCents)}</span>
                  </div>
                  <hr className="divider" style={{ margin: "6px 0" }} />
                  <div className="row-between font-semibold" style={{ fontSize: "1.1rem" }}>
                    <span>Est. total at pickup</span>
                    <span>{formatMoney(estimatedTotalCents)}</span>
                  </div>
                </div>
                <Link href="/checkout" className="btn btn-primary btn-block">
                  Continue to Pickup Checkout
                </Link>
                <Link href="/menu" className="btn btn-secondary btn-block">
                  Add more items
                </Link>
              </aside>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
