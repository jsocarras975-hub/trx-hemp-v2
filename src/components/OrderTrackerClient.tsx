"use client";

import { useState } from "react";
import { RefreshCw, MapPin, CheckCircle2 } from "lucide-react";
import type { OrderStatus, PickupOrder } from "@/lib/types";
import { STORE_CONFIG, formatMoney, getFullAddress } from "@/lib/site-config";

const STEPS: Array<{ status: OrderStatus; label: string; desc: string }> = [
  { status: "placed", label: "Order Placed", desc: "Received at Walzem Rd" },
  { status: "preparing", label: "Preparing", desc: "Staff pulling items" },
  { status: "ready", label: "Ready for Pickup", desc: "Waiting at counter" },
  { status: "picked_up", label: "Picked Up", desc: "Completed in store" },
];

export function OrderTrackerClient({ initialOrder }: { initialOrder: PickupOrder }) {
  const [order, setOrder] = useState(initialOrder);
  const [refreshing, setRefreshing] = useState(false);

  const refresh = async () => {
    setRefreshing(true);
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(order.orderCode)}`, {
        cache: "no-store",
      });
      if (res.ok) {
        const data = (await res.json()) as { order: PickupOrder };
        if (data.order) setOrder(data.order);
      }
    } finally {
      setRefreshing(false);
    }
  };

  const activeIdx =
    order.status === "cancelled"
      ? -1
      : STEPS.findIndex((s) => s.status === order.status);

  return (
    <div className="split-layout">
      <div className="stack-lg">
        <div className="card stack-md">
          <div className="row-between">
            <div>
              <span className="eyebrow">Pickup Confirmation Code</span>
              <h2 style={{ fontSize: "2.4rem", marginTop: 4 }}>{order.orderCode}</h2>
            </div>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={refresh}
              disabled={refreshing}
            >
              <RefreshCw size={15} aria-hidden="true" />
              <span>{refreshing ? "Refreshing..." : "Refresh status"}</span>
            </button>
          </div>

          {order.status === "cancelled" ? (
            <div className="notice notice-error">
              This unpaid pickup order was cancelled and items were returned to shelf stock.
            </div>
          ) : (
            <div
              className="grid-4"
              style={{ gap: 12, paddingTop: 6 }}
              aria-label="Order fulfillment progress"
            >
              {STEPS.map((step, idx) => {
                const done = idx <= activeIdx;
                return (
                  <div
                    key={step.status}
                    style={{
                      padding: 14,
                      borderRadius: "var(--radius-md)",
                      border: `1px solid ${done ? "rgba(27,107,74,0.35)" : "var(--border-subtle)"}`,
                      background: done ? "var(--status-in-bg)" : "var(--bg-canvas)",
                    }}
                  >
                    <div className="row" style={{ gap: 6, marginBottom: 4 }}>
                      <CheckCircle2
                        size={16}
                        color={done ? "var(--status-in)" : "var(--ink-muted)"}
                        aria-hidden="true"
                      />
                      <strong className="text-sm" style={{ color: done ? "var(--status-in)" : "var(--ink-muted)" }}>
                        {step.label}
                      </strong>
                    </div>
                    <div className="text-xs text-muted">{step.desc}</div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="grid-2 text-sm">
            <div>
              <span className="text-muted">Guest</span>
              <div className="font-semibold">{order.guestName}</div>
            </div>
            <div>
              <span className="text-muted">Pickup window</span>
              <div className="font-semibold">{order.pickupWindow}</div>
            </div>
            {order.driveMinutes ? (
              <div>
                <span className="text-muted">Est. drive time</span>
                <div className="font-semibold">~{order.driveMinutes} min</div>
              </div>
            ) : null}
            {order.pointsAwarded > 0 ? (
              <div>
                <span className="text-muted">Loyalty points awarded</span>
                <div className="font-semibold" style={{ color: "var(--status-in)" }}>
                  +{order.pointsAwarded} pts
                </div>
              </div>
            ) : null}
          </div>
        </div>

        <div className="card stack-md">
          <h3 style={{ fontSize: "1.4rem" }}>Reserved Items</h3>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Qty</th>
                  <th style={{ textAlign: "right" }}>Est. Price</th>
                </tr>
              </thead>
              <tbody>
                {order.items.map((it) => (
                  <tr key={`${it.productId}-${it.variantId}`}>
                    <td>
                      <div className="font-semibold">{it.productName}</div>
                      <div className="text-xs text-muted">{it.variantLabel}</div>
                    </td>
                    <td>{it.quantity}</td>
                    <td style={{ textAlign: "right" }}>{formatMoney(it.lineTotalCents)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="stack-sm text-sm" style={{ maxWidth: 320, marginLeft: "auto", width: "100%" }}>
            <div className="row-between">
              <span className="text-muted">Subtotal</span>
              <span>{formatMoney(order.subtotalCents)}</span>
            </div>
            <div className="row-between">
              <span className="text-muted">Est. TX tax (8.25%)</span>
              <span>{formatMoney(order.estimatedTaxCents)}</span>
            </div>
            <div className="row-between font-semibold" style={{ fontSize: "1.05rem" }}>
              <span>Est. total due in store</span>
              <span>{formatMoney(order.estimatedTotalCents)}</span>
            </div>
          </div>
        </div>
      </div>

      <aside className="card stack-md">
        <h3 style={{ fontSize: "1.45rem" }}>Pickup Instructions</h3>
        <p className="text-sm">
          Bring a <strong>valid government-issued photo ID (21+)</strong> and show
          code <strong>{order.orderCode}</strong> at the counter. Pay with cash
          or card at pickup.
        </p>
        <div className="text-sm text-muted">
          <strong>{STORE_CONFIG.name}</strong>
          <br />
          {getFullAddress()}
          <br />
          {STORE_CONFIG.phoneDisplay}
        </div>
        <div className="stack-sm">
          <a
            href={STORE_CONFIG.googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary btn-block"
          >
            <MapPin size={16} aria-hidden="true" />
            <span>Open in Google Maps</span>
          </a>
          <a
            href={STORE_CONFIG.appleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-secondary btn-block"
          >
            Open in Apple Maps
          </a>
        </div>
      </aside>
    </div>
  );
}
