"use client";

import React, { useState } from "react";
import type { OrderStatus, PickupOrder } from "@/lib/types";
import { formatMoney } from "@/lib/site-config";

export function AdminOrdersClient({ initialOrders }: { initialOrders: PickupOrder[] }) {
  const [orders, setOrders] = useState(initialOrders);
  const [filter, setFilter] = useState<OrderStatus | "all">("all");
  const [busyCode, setBusyCode] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  const setStatus = async (code: string, status: OrderStatus) => {
    setBusyCode(code);
    setMessage("");
    try {
      const res = await fetch(`/api/admin/orders/${encodeURIComponent(code)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        const d = (await res.json()) as { order: PickupOrder };
        setOrders((prev) =>
          prev.map((o) => (o.orderCode === code ? d.order : o))
        );
        if (status === "picked_up" && d.order.pointsAwarded > 0) {
          setMessage(`Order ${code} marked Picked Up (+${d.order.pointsAwarded} loyalty pts awarded).`);
        } else {
          setMessage(`Order ${code} updated to ${status.replace("_", " ")}.`);
        }
      }
    } finally {
      setBusyCode(null);
    }
  };

  const shown =
    filter === "all" ? orders : orders.filter((o) => o.status === filter);

  return (
    <div className="stack-md">
      <div className="filter-row">
        {(["all", "placed", "preparing", "ready", "picked_up", "cancelled"] as const).map((st) => (
          <button
            key={st}
            type="button"
            className={`filter-pill${filter === st ? " filter-pill-active" : ""}`}
            onClick={() => setFilter(st)}
          >
            {st === "all" ? `All (${orders.length})` : st.replace("_", " ")}
          </button>
        ))}
      </div>

      {message ? <div className="notice notice-success text-sm">{message}</div> : null}

      <div className="stack-md">
        {shown.map((o) => (
          <article key={o.orderCode} className="card stack-sm">
            <div className="row-between">
              <div className="row-wrap">
                <h2 style={{ fontSize: "1.55rem" }}>{o.orderCode}</h2>
                <span
                  className={
                    o.status === "ready" || o.status === "picked_up"
                      ? "badge badge-in"
                      : o.status === "cancelled"
                      ? "badge badge-out"
                      : "badge badge-gold"
                  }
                >
                  {o.status.replace("_", " ")}
                </span>
                {o.pointsAwarded > 0 ? (
                  <span className="badge badge-neutral">+{o.pointsAwarded} pts awarded</span>
                ) : null}
              </div>
              <span className="font-semibold" style={{ fontSize: "1.15rem" }}>
                {formatMoney(o.estimatedTotalCents)}
              </span>
            </div>

            <div className="text-sm text-muted">
              <strong>{o.guestName}</strong> · {o.guestPhone} · Pickup: <strong>{o.pickupWindow}</strong>
              {o.driveMinutes ? ` (~${o.driveMinutes} min away)` : ""}
              {o.referralCode ? ` · Ref: ${o.referralCode}` : ""}
            </div>

            <div className="text-sm">
              {o.items.map((it) => (
                <div key={`${it.productId}-${it.variantId}`}>
                  {it.quantity}× {it.productName} ({it.variantLabel}) — {formatMoney(it.lineTotalCents)}
                </div>
              ))}
            </div>

            {o.notes ? (
              <div className="notice text-sm" style={{ padding: "8px 12px" }}>
                Note: {o.notes}
              </div>
            ) : null}

            <div className="row-wrap mt-1">
              {o.status !== "preparing" && o.status !== "picked_up" && o.status !== "cancelled" ? (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  disabled={busyCode === o.orderCode}
                  onClick={() => setStatus(o.orderCode, "preparing")}
                >
                  Mark Preparing
                </button>
              ) : null}
              {o.status !== "ready" && o.status !== "picked_up" && o.status !== "cancelled" ? (
                <button
                  type="button"
                  className="btn btn-gold btn-sm"
                  disabled={busyCode === o.orderCode}
                  onClick={() => setStatus(o.orderCode, "ready")}
                >
                  Mark Ready
                </button>
              ) : null}
              {o.status !== "picked_up" && o.status !== "cancelled" ? (
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  disabled={busyCode === o.orderCode}
                  onClick={() => setStatus(o.orderCode, "picked_up")}
                >
                  Mark Picked Up (Verify 21+ ID)
                </button>
              ) : null}
              {o.status !== "picked_up" && o.status !== "cancelled" ? (
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  disabled={busyCode === o.orderCode}
                  onClick={() => setStatus(o.orderCode, "cancelled")}
                >
                  Cancel &amp; Restock
                </button>
              ) : null}
            </div>
          </article>
        ))}
        {shown.length === 0 ? (
          <div className="card text-muted" style={{ textAlign: "center", padding: 36 }}>
            No orders match this status filter.
          </div>
        ) : null}
      </div>
    </div>
  );
}
