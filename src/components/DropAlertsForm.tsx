"use client";

import React, { useState } from "react";
import { Bell, Check } from "lucide-react";

export function DropAlertsForm({ dark = false }: { dark?: boolean }) {
  const [contact, setContact] = useState("");
  const [ageConfirmed, setAgeConfirmed] = useState(true);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!contact.trim()) {
      setError("Please enter an email address or phone number.");
      return;
    }
    if (!ageConfirmed) {
      setError("Please confirm you are 21 or older.");
      return;
    }
    setBusy(true);
    try {
      const channel = contact.includes("@") ? "email" : "sms";
      const res = await fetch("/api/alerts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          alertType: "new-drop",
          contact: contact.trim(),
          channel,
          ageConfirmed: true,
        }),
      });
      if (!res.ok) {
        const d = (await res.json()) as { error?: string };
        setError(d.error || "Unable to save subscription.");
      } else {
        setDone(true);
        setContact("");
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  if (done) {
    return (
      <div className="notice notice-success row" style={{ maxWidth: 480 }}>
        <Check size={18} />
        <span>You&apos;re on the 21+ drop list for Walzem Road restocks.</span>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="stack-sm" style={{ maxWidth: 480 }}>
      <div className="row-wrap" style={{ gap: 10 }}>
        <label htmlFor="drop-alert-input" className="sr-only">
          Email or mobile number for drop alerts
        </label>
        <input
          id="drop-alert-input"
          type="text"
          className="input"
          placeholder="Email or San Antonio mobile #"
          value={contact}
          onChange={(e) => setContact(e.target.value)}
          style={{
            flex: "1 1 240px",
            background: dark ? "rgba(255,255,255,0.96)" : undefined,
          }}
        />
        <button
          type="submit"
          className={dark ? "btn btn-gold" : "btn btn-primary"}
          disabled={busy}
        >
          <Bell size={16} aria-hidden="true" />
          <span>{busy ? "Joining..." : "Join Drop Alerts"}</span>
        </button>
      </div>
      <label
        className="row text-xs"
        style={{
          color: dark ? "var(--ink-on-dark-muted)" : "var(--ink-muted)",
          cursor: "pointer",
        }}
      >
        <input
          type="checkbox"
          checked={ageConfirmed}
          onChange={(e) => setAgeConfirmed(e.target.checked)}
          style={{ width: 16, height: 16 }}
        />
        <span>I confirm I am 21+ and agree to occasional restock notifications.</span>
      </label>
      {error ? (
        <span
          className="text-xs"
          style={{ color: dark ? "#f5b4b4" : "var(--status-out)" }}
        >
          {error}
        </span>
      ) : null}
    </form>
  );
}
