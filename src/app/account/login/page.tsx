"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next") || "/account";
  const { setCustomer } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json()) as {
        customer?: Parameters<typeof setCustomer>[0];
        error?: string;
      };
      if (!res.ok || !data.customer) {
        setError(data.error || "Invalid email or password.");
        setBusy(false);
        return;
      }
      setCustomer(data.customer);
      router.push(next.startsWith("/") ? next : "/account");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setBusy(false);
    }
  };

  return (
    <div className="card stack-md" style={{ maxWidth: 460, margin: "0 auto" }}>
      <span className="eyebrow">TRX Rewards Wallet</span>
      <h1 style={{ fontSize: "2.2rem" }}>Sign in</h1>
      <p className="text-sm text-muted">
        Access points, tier status, QR check-in, and 1-click reorders. Ordering as a guest? No login required on <Link href="/checkout" style={{ textDecoration: "underline" }}>pickup checkout</Link>.
      </p>

      <form onSubmit={handleSubmit} className="stack-md">
        <div className="field">
          <label htmlFor="login-email" className="field-label">Email</label>
          <input
            id="login-email"
            type="email"
            className="input"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
          />
        </div>
        <div className="field">
          <label htmlFor="login-password" className="field-label">Password</label>
          <input
            id="login-password"
            type="password"
            className="input"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
          />
        </div>
        {error ? <div className="notice notice-error text-sm">{error}</div> : null}
        <button type="submit" className="btn btn-primary btn-block" disabled={busy}>
          {busy ? "Signing in..." : "Sign in"}
        </button>
      </form>

      <p className="text-sm text-muted" style={{ textAlign: "center" }}>
        New to TRX Hemp Co.?{" "}
        <Link href="/account/register" style={{ textDecoration: "underline", color: "var(--ink-primary)" }}>
          Create a free account
        </Link>
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <section className="section">
      <div className="container">
        <Suspense fallback={<div className="card" style={{ maxWidth: 460, margin: "0 auto" }}>Loading...</div>}>
          <LoginForm />
        </Suspense>
      </div>
    </section>
  );
}
