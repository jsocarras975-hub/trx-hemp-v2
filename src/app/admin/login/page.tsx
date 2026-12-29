"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      if (!res.ok) {
        const d = (await res.json()) as { error?: string };
        setError(d.error || "Invalid credentials.");
        setBusy(false);
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Network error. Try again.");
      setBusy(false);
    }
  };

  return (
    <section className="section">
      <div className="container">
        <div className="card stack-md" style={{ maxWidth: 440, margin: "0 auto" }}>
          <div className="row" style={{ gap: 8, color: "var(--accent-gold)" }}>
            <Lock size={18} aria-hidden="true" />
            <span className="eyebrow">TRX Hemp Co. Operations</span>
          </div>
          <h1 style={{ fontSize: "2.15rem" }}>Staff Sign In</h1>
          <p className="text-sm text-muted">
            Manage pickup orders, live inventory pricing, COA lab reports, store announcements, and loyalty points.
          </p>
          <form onSubmit={submit} className="stack-md">
            <div className="field">
              <label htmlFor="admin-email" className="field-label">Staff email</label>
              <input
                id="admin-email"
                type="email"
                className="input"
                required
                placeholder="staff@trxhempco.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="admin-password" className="field-label">Password</label>
              <input
                id="admin-password"
                type="password"
                className="input"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            {error ? <div className="notice notice-error text-sm">{error}</div> : null}
            <button type="submit" className="btn btn-primary btn-block" disabled={busy}>
              {busy ? "Signing in..." : "Enter Staff Portal"}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
