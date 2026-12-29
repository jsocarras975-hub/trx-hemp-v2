"use client";

import React, { useEffect, useState } from "react";
import { ShieldCheck } from "lucide-react";

const AGE_KEY = "trx_age_21_ok";

export function AgeGateModal() {
  const [open, setOpen] = useState(false);
  const [declined, setDeclined] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(AGE_KEY);
      const hasCookie = document.cookie.includes("trx_age_verified=1");
      if (!saved && !hasCookie) {
        setOpen(true);
      }
    } catch {
      setOpen(true);
    }
  }, []);

  const confirmAge = () => {
    try {
      window.localStorage.setItem(AGE_KEY, "ok");
      document.cookie =
        "trx_age_verified=1; path=/; max-age=2592000; SameSite=Lax";
    } catch {
      // ignore storage errors
    }
    setOpen(false);
  };

  if (!open) return null;

  return (
    <div
      className="overlay-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="age-gate-title"
    >
      <div className="modal-card stack-md" style={{ alignItems: "center" }}>
        <div
          style={{
            width: 52,
            height: 52,
            borderRadius: "999px",
            background: "var(--accent-gold-tint)",
            color: "var(--accent-gold)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
          aria-hidden="true"
        >
          <ShieldCheck size={26} />
        </div>
        <span className="eyebrow">Texas 21+ Verification</span>
        <h2 id="age-gate-title" style={{ fontSize: "2rem" }}>
          Are you 21 or older?
        </h2>
        {declined ? (
          <p className="text-sm">
            TRX Hemp Co. serves adults 21 and older only in accordance with Texas
            DSHS consumable hemp regulations. Please close this window.
          </p>
        ) : (
          <p className="text-sm" style={{ maxWidth: "40ch" }}>
            For use by persons 21+. Valid government-issued photo ID is required to
            enter our Walzem Road shop and pick up any order.
          </p>
        )}
        <div className="row-wrap" style={{ justifyContent: "center", width: "100%", marginTop: 6 }}>
          <button
            type="button"
            className="btn btn-primary"
            style={{ flex: "1 1 200px" }}
            onClick={confirmAge}
            id="age-gate-confirm"
          >
            Yes, I am 21 or older
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            style={{ flex: "0 1 120px" }}
            onClick={() => setDeclined(true)}
            id="age-gate-decline"
          >
            No
          </button>
        </div>
      </div>
    </div>
  );
}
