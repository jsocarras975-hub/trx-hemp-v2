"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MapPin, Navigation, ShieldCheck, Check } from "lucide-react";
import { useCart } from "./CartProvider";
import { useAuth } from "./AuthProvider";
import {
  formatMoney,
  getPickupTimeSlots,
  estimateDriveMinutes,
  ZIP_COORDS,
} from "@/lib/site-config";

export function CheckoutClient() {
  const router = useRouter();
  const {
    items,
    hydrated,
    subtotalCents,
    estimatedTaxCents,
    estimatedTotalCents,
    clearCart,
  } = useCart();
  const { customer } = useAuth();

  const [slots, setSlots] = useState<string[]>([]);
  const [guestName, setGuestName] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [pickupWindow, setPickupWindow] = useState("");
  const [referralCode, setReferralCode] = useState("");
  const [giftRecipient, setGiftRecipient] = useState("");
  const [notes, setNotes] = useState("");
  const [ageOk, setAgeOk] = useState(false);

  const [zipInput, setZipInput] = useState("");
  const [driveMinutes, setDriveMinutes] = useState<number | null>(null);
  const [driveMessage, setDriveMessage] = useState("");
  const [geoBusy, setGeoBusy] = useState(false);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [redirectingCode, setRedirectingCode] = useState<string | null>(null);
  const orderPlacedRef = useRef(false);

  useEffect(() => {
    const computed = getPickupTimeSlots(new Date());
    setSlots(computed);
    setPickupWindow(computed[0] ?? "ASAP (ready in ~20 min)");
  }, []);

  useEffect(() => {
    if (customer) {
      setGuestName((prev) => prev || customer.name);
      setGuestPhone((prev) => prev || customer.phone);
      setGuestEmail((prev) => prev || customer.email);
    }
  }, [customer]);

  // Empty cart redirect guard (never override post-order navigation)
  useEffect(() => {
    if (hydrated && items.length === 0 && !orderPlacedRef.current) {
      router.replace("/cart");
    }
  }, [hydrated, items.length, router]);

  const handleUseLocation = () => {
    setDriveMessage("");
    if (!navigator.geolocation) {
      setDriveMessage("Location lookup is not supported by this browser. Enter a ZIP code instead.");
      return;
    }
    setGeoBusy(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const mins = estimateDriveMinutes(pos.coords.latitude, pos.coords.longitude);
        setDriveMinutes(mins);
        setDriveMessage(`Estimated ~${mins} min drive to 4518 Walzem Rd.`);
        setGeoBusy(false);
      },
      (err) => {
        setGeoBusy(false);
        setDriveMessage(
          err.code === err.PERMISSION_DENIED
            ? "Location access was denied. Enter a San Antonio ZIP code below for a quick estimate."
            : "Could not read location. Enter a San Antonio ZIP code below."
        );
      },
      { timeout: 8000 }
    );
  };

  const handleZipEstimate = () => {
    const z = zipInput.trim();
    const match = ZIP_COORDS[z];
    if (!match) {
      setDriveMessage("Try a local San Antonio ZIP (e.g. 78218, 78239, 78209, 78215, 78233).");
      return;
    }
    const mins = estimateDriveMinutes(match.lat, match.lng);
    setDriveMinutes(mins);
    setDriveMessage(`From ${match.area} (${z}): ~${mins} min drive to Walzem Rd.`);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!guestName.trim() || !guestPhone.trim()) {
      setError("Please enter your name and mobile number for pickup.");
      return;
    }
    if (!ageOk) {
      setError("Please confirm you are 21+ and will bring valid photo ID at pickup.");
      return;
    }

    setBusy(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          guestName: guestName.trim(),
          guestPhone: guestPhone.trim(),
          guestEmail: guestEmail.trim() || undefined,
          pickupWindow,
          driveMinutes: driveMinutes ?? undefined,
          giftRecipient: giftRecipient.trim() || undefined,
          notes: notes.trim() || undefined,
          referralCode: referralCode.trim() || undefined,
          items: items.map((it) => ({
            productId: it.productId,
            variantId: it.variantId,
            quantity: it.quantity,
          })),
        }),
      });
      const data = (await res.json()) as { order?: { orderCode: string }; error?: string };
      if (!res.ok || !data.order) {
        setError(data.error || "Unable to place pickup order.");
        setBusy(false);
        return;
      }
      orderPlacedRef.current = true;
      setRedirectingCode(data.order.orderCode);
      clearCart();
      router.replace(`/orders/${data.order.orderCode}`);
    } catch {
      setError("Network error while submitting your order. Please try again.");
      setBusy(false);
    }
  };

  if (redirectingCode) {
    return (
      <div className="card stack-md" style={{ textAlign: "center", padding: 48 }}>
        <span className="eyebrow">Order Reserved</span>
        <h2>Opening pickup code {redirectingCode}...</h2>
        <p className="text-muted">If you are not redirected automatically, continue below.</p>
        <div>
          <Link href={`/orders/${redirectingCode}`} className="btn btn-primary">
            View Pickup Confirmation
          </Link>
        </div>
      </div>
    );
  }

  if (!hydrated) {
    return (
      <div className="card">
        <p className="text-muted">Loading pickup bag...</p>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="card stack-md" style={{ textAlign: "center", padding: 48 }}>
        <h2>Your pickup bag is empty</h2>
        <p className="text-muted">Add an item from the live menu before reserving a pickup window.</p>
        <div>
          <Link href="/menu" className="btn btn-primary">
            Browse live menu
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="split-layout">
      <form onSubmit={handleSubmit} className="stack-lg">
        {customer ? (
          <div className="notice notice-success row-between">
            <span>
              Signed in as <strong>{customer.name}</strong> ({customer.tier} · {customer.points} pts). You&apos;ll earn ~{Math.max(1, Math.floor(subtotalCents / 100))} pts when picked up.
            </span>
          </div>
        ) : (
          <div className="notice row-between">
            <span className="text-sm">
              <strong>Guest checkout enabled.</strong> No account needed to reserve a pickup bag.
            </span>
            <Link href="/account/login?next=/checkout" className="btn btn-secondary btn-sm">
              Sign in for rewards
            </Link>
          </div>
        )}

        <div className="card stack-md">
          <h2 style={{ fontSize: "1.6rem" }}>1. Pickup Contact</h2>
          <div className="grid-2">
            <div className="field">
              <label htmlFor="chk-name" className="field-label">Full name *</label>
              <input
                id="chk-name"
                type="text"
                className="input"
                required
                placeholder="Matching your 21+ photo ID"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="chk-phone" className="field-label">Mobile phone *</label>
              <input
                id="chk-phone"
                type="tel"
                className="input"
                required
                placeholder="(210) 555-0199"
                value={guestPhone}
                onChange={(e) => setGuestPhone(e.target.value)}
              />
            </div>
          </div>
          <div className="field">
            <label htmlFor="chk-email" className="field-label">Email (optional receipt)</label>
            <input
              id="chk-email"
              type="email"
              className="input"
              placeholder="you@example.com"
              value={guestEmail}
              onChange={(e) => setGuestEmail(e.target.value)}
            />
          </div>
        </div>

        <div className="card stack-md">
          <h2 style={{ fontSize: "1.6rem" }}>2. Pickup Window &amp; Drive Estimate</h2>
          <div className="field">
            <label htmlFor="chk-slot" className="field-label">Preferred pickup time</label>
            <select
              id="chk-slot"
              className="select"
              value={pickupWindow}
              onChange={(e) => setPickupWindow(e.target.value)}
            >
              {slots.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          <div className="stack-sm">
            <span className="field-label">Optional drive-time estimate</span>
            <div className="row-wrap">
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                style={{ minHeight: 44 }}
                onClick={handleUseLocation}
                disabled={geoBusy}
                id="checkout-geolocation-btn"
              >
                <Navigation size={15} aria-hidden="true" />
                <span>{geoBusy ? "Locating..." : "Use my location"}</span>
              </button>
              <div className="row" style={{ gap: 6, flex: "1 1 200px" }}>
                <label htmlFor="chk-zip" className="sr-only">ZIP code</label>
                <input
                  id="chk-zip"
                  type="text"
                  className="input"
                  placeholder="Or San Antonio ZIP (78218)"
                  maxLength={5}
                  value={zipInput}
                  onChange={(e) => setZipInput(e.target.value)}
                />
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  style={{ minHeight: 44 }}
                  onClick={handleZipEstimate}
                >
                  Estimate
                </button>
              </div>
            </div>
            {driveMessage ? (
              <p className="text-sm" style={{ color: "var(--status-in)", display: "flex", alignItems: "center", gap: 6 }}>
                <MapPin size={15} aria-hidden="true" />
                <span>{driveMessage}</span>
              </p>
            ) : null}
          </div>
        </div>

        <div className="card stack-md">
          <h2 style={{ fontSize: "1.6rem" }}>3. Counter Notes &amp; 21+ Confirmation</h2>
          <div className="grid-2">
            <div className="field">
              <label htmlFor="chk-referral" className="field-label">Referral code (optional)</label>
              <input
                id="chk-referral"
                type="text"
                className="input"
                placeholder="e.g. TRX-WALZEM"
                value={referralCode}
                onChange={(e) => setReferralCode(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="chk-gift" className="field-label">Pickup delegate / gift note (21+)</label>
              <input
                id="chk-gift"
                type="text"
                className="input"
                placeholder="Optional name"
                value={giftRecipient}
                onChange={(e) => setGiftRecipient(e.target.value)}
              />
            </div>
          </div>
          <div className="field">
            <label htmlFor="chk-notes" className="field-label">Order note for staff</label>
            <textarea
              id="chk-notes"
              className="textarea"
              placeholder="e.g. Keep drinks chilled, ask about similar flavors..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>
          <label className="row" style={{ cursor: "pointer", alignItems: "flex-start" }}>
            <input
              type="checkbox"
              checked={ageOk}
              onChange={(e) => setAgeOk(e.target.checked)}
              style={{ width: 20, height: 20, marginTop: 2 }}
              id="chk-age-confirm"
            />
            <span className="text-sm">
              I confirm I am 21 years of age or older and will present valid government-issued photo ID and pay in store at pickup (4518 Walzem Rd).
            </span>
          </label>
        </div>

        {error ? <div className="notice notice-error">{error}</div> : null}

        <button
          type="submit"
          className="btn btn-primary btn-block"
          style={{ minHeight: 52, fontSize: "1.02rem" }}
          disabled={busy}
          id="place-pickup-order-btn"
        >
          <Check size={18} aria-hidden="true" />
          <span>{busy ? "Reserving pickup bag..." : `Place Pickup Order · Pay ${formatMoney(estimatedTotalCents)} In Store`}</span>
        </button>
      </form>

      <aside className="card stack-md" aria-label="Order summary">
        <h2 style={{ fontSize: "1.5rem" }}>Order Summary</h2>
        <div className="stack-sm">
          {items.map((it) => (
            <div
              key={`${it.productId}-${it.variantId}`}
              className="row-between text-sm"
              style={{ alignItems: "flex-start", paddingBottom: 10, borderBottom: "1px solid var(--border-subtle)" }}
            >
              <div>
                <div className="font-semibold">{it.productName}</div>
                <div className="text-xs text-muted">
                  {it.variantLabel} × {it.quantity}
                </div>
              </div>
              <span>{formatMoney(it.unitPriceCents * it.quantity)}</span>
            </div>
          ))}
        </div>
        <div className="stack-sm text-sm">
          <div className="row-between">
            <span className="text-muted">Subtotal</span>
            <span>{formatMoney(subtotalCents)}</span>
          </div>
          <div className="row-between">
            <span className="text-muted">Est. TX sales tax (8.25%)</span>
            <span>{formatMoney(estimatedTaxCents)}</span>
          </div>
          <div className="row-between font-semibold" style={{ fontSize: "1.05rem" }}>
            <span>Est. due in store</span>
            <span>{formatMoney(estimatedTotalCents)}</span>
          </div>
        </div>
        <div className="row text-xs text-muted" style={{ alignItems: "flex-start" }}>
          <ShieldCheck size={16} color="var(--status-in)" style={{ flexShrink: 0, marginTop: 1 }} />
          <span>No credit card charged online. Final total confirmed at counter with cash or card.</span>
        </div>
      </aside>
    </div>
  );
}
