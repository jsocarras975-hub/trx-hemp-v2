"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Award, Copy, Check, LogOut, RotateCcw, ShoppingBag } from "lucide-react";
import type { CustomerPublic, PickupOrder } from "@/lib/types";
import { TIER_RULES, formatMoney } from "@/lib/site-config";
import { QrCodeSvg } from "./QrCodeSvg";
import { useCart } from "./CartProvider";
import { useAuth } from "./AuthProvider";

export function AccountClient({
  initialCustomer,
  initialOrders,
}: {
  initialCustomer: CustomerPublic;
  initialOrders: PickupOrder[];
}) {
  const router = useRouter();
  const { addItem } = useCart();
  const { setCustomer } = useAuth();
  const [customer, setLocalCustomer] = useState(initialCustomer);
  const [copied, setCopied] = useState(false);
  const [savingPref, setSavingPref] = useState(false);
  const [prefMessage, setPrefMessage] = useState("");

  const nextTier = TIER_RULES.find((t) => t.minPoints > customer.points);
  const prevMin =
    customer.tier === "Gold" ? 750 : customer.tier === "Silver" ? 250 : 0;
  const pct = nextTier
    ? Math.min(
        100,
        Math.round(
          ((customer.points - prevMin) / (nextTier.minPoints - prevMin)) * 100
        )
      )
    : 100;

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(customer.referralCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard restriction
    }
  };

  const toggleMarketing = async () => {
    setSavingPref(true);
    setPrefMessage("");
    const nextVal = !customer.marketingOptIn;
    try {
      const res = await fetch("/api/auth/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ marketingOptIn: nextVal }),
      });
      if (res.ok) {
        const d = (await res.json()) as { customer: CustomerPublic };
        setLocalCustomer(d.customer);
        setCustomer(d.customer);
        setPrefMessage(nextVal ? "Subscribed to drop updates." : "Unsubscribed from drop updates.");
      }
    } finally {
      setSavingPref(false);
    }
  };

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setCustomer(null);
    router.push("/");
    router.refresh();
  };

  const reorder = (order: PickupOrder) => {
    for (const it of order.items) {
      addItem(
        {
          productId: it.productId,
          productSlug: it.productSlug,
          productName: it.productName,
          brand: "TRX Hemp Co.",
          category: "edibles",
          variantId: it.variantId,
          variantLabel: it.variantLabel,
          unitPriceCents: it.unitPriceCents,
          image: it.image,
          maxQty: 10,
        },
        it.quantity
      );
    }
  };

  return (
    <div className="stack-lg">
      <div className="split-layout">
        <div className="card stack-md" style={{ background: "var(--bg-navy)", color: "var(--ink-on-dark)" }}>
          <div className="row-between">
            <div>
              <span className="eyebrow eyebrow-light">TRX Rewards Wallet</span>
              <h2 style={{ color: "var(--ink-on-dark)", fontSize: "2.1rem", marginTop: 4 }}>
                {customer.name}
              </h2>
              <p className="text-sm" style={{ color: "var(--ink-on-dark-muted)" }}>
                {customer.email} · {customer.phone}
              </p>
            </div>
            <span className="badge badge-gold" style={{ fontSize: "0.86rem", padding: "6px 14px" }}>
              <Award size={14} aria-hidden="true" />
              <span>{customer.tier} Tier</span>
            </span>
          </div>

          <div className="row-between" style={{ paddingTop: 10 }}>
            <div>
              <div style={{ fontFamily: "var(--font-serif)", fontSize: "3.2rem", lineHeight: 1, fontWeight: 600 }}>
                {customer.points}
              </div>
              <div className="text-xs" style={{ color: "var(--ink-on-dark-muted)", letterSpacing: "0.1em", textTransform: "uppercase" }}>
                Available Points
              </div>
            </div>
            <div style={{ textAlign: "right" }}>
              {nextTier ? (
                <div className="text-sm" style={{ color: "var(--ink-on-dark-muted)" }}>
                  <strong style={{ color: "var(--ink-on-dark)" }}>
                    {nextTier.minPoints - customer.points} pts
                  </strong>{" "}
                  to {nextTier.tier}
                </div>
              ) : (
                <div className="text-sm" style={{ color: "var(--accent-gold-soft)" }}>
                  Top tier unlocked
                </div>
              )}
            </div>
          </div>

          <div
            style={{
              height: 10,
              borderRadius: "var(--radius-pill)",
              background: "rgba(246,243,238,0.16)",
              overflow: "hidden",
            }}
            role="progressbar"
            aria-valuenow={pct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Loyalty tier progress"
          >
            <div
              style={{
                width: `${pct}%`,
                height: "100%",
                background: "var(--accent-gold-soft)",
              }}
            />
          </div>

          <div className="row-between" style={{ paddingTop: 8 }}>
            <div>
              <div className="text-xs" style={{ color: "var(--ink-on-dark-muted)" }}>
                Personal Referral Code
              </div>
              <div className="font-semibold" style={{ letterSpacing: "0.08em", fontSize: "1.1rem" }}>
                {customer.referralCode}
              </div>
            </div>
            <div className="row-wrap">
              <button
                type="button"
                className="btn btn-outline-light btn-sm"
                onClick={copyCode}
              >
                {copied ? <Check size={15} /> : <Copy size={15} />}
                <span>{copied ? "Copied" : "Copy code"}</span>
              </button>
              <button
                type="button"
                className="btn btn-outline-light btn-sm"
                onClick={logout}
              >
                <LogOut size={15} />
                <span>Sign out</span>
              </button>
            </div>
          </div>
        </div>

        <div className="card stack-md" style={{ alignItems: "center", textAlign: "center" }}>
          <span className="eyebrow">Counter Check-In QR</span>
          <QrCodeSvg
            value={`trxhempco:member:${customer.referralCode}:${customer.id}`}
            size={168}
            label={`QR check-in code for ${customer.name}`}
          />
          <p className="text-xs text-muted">
            Show this code at 4518 Walzem Rd for quick loyalty lookup on walk-in purchases.
          </p>
          <label className="row text-sm" style={{ cursor: "pointer" }}>
            <input
              type="checkbox"
              checked={customer.marketingOptIn}
              onChange={toggleMarketing}
              disabled={savingPref}
              style={{ width: 18, height: 18 }}
            />
            <span>Receive 21+ drop &amp; restock emails</span>
          </label>
          {prefMessage ? <span className="text-xs text-muted">{prefMessage}</span> : null}
        </div>
      </div>

      <div className="card stack-md">
        <div className="row-between">
          <h2 style={{ fontSize: "1.7rem" }}>Pickup Order History</h2>
          <Link href="/menu" className="btn btn-secondary btn-sm">
            <ShoppingBag size={15} aria-hidden="true" />
            <span>New order</span>
          </Link>
        </div>

        {initialOrders.length === 0 ? (
          <p className="text-muted text-sm">
            No pickup orders linked to this account yet.
          </p>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Items</th>
                  <th>Window</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {initialOrders.map((ord) => (
                  <tr key={ord.orderCode}>
                    <td>
                      <Link href={`/orders/${ord.orderCode}`} className="font-semibold" style={{ textDecoration: "underline" }}>
                        {ord.orderCode}
                      </Link>
                    </td>
                    <td className="text-sm">
                      {ord.items.map((i) => `${i.productName} (${i.quantity})`).join(", ")}
                    </td>
                    <td className="text-sm text-muted">{ord.pickupWindow}</td>
                    <td className="font-semibold">{formatMoney(ord.estimatedTotalCents)}</td>
                    <td>
                      <span
                        className={
                          ord.status === "picked_up" || ord.status === "ready"
                            ? "badge badge-in"
                            : ord.status === "cancelled"
                            ? "badge badge-out"
                            : "badge badge-gold"
                        }
                      >
                        {ord.status.replace("_", " ")}
                      </span>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => reorder(ord)}
                      >
                        <RotateCcw size={14} aria-hidden="true" />
                        <span>Reorder</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
