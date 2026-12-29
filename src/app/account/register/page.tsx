"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";

export default function RegisterPage() {
  const router = useRouter();
  const { setCustomer } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [birthdayMonth, setBirthdayMonth] = useState("");
  const [marketingOptIn, setMarketingOptIn] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          phone,
          password,
          birthdayMonth: birthdayMonth ? Number(birthdayMonth) : undefined,
          marketingOptIn,
        }),
      });
      const data = (await res.json()) as {
        customer?: Parameters<typeof setCustomer>[0];
        error?: string;
      };
      if (!res.ok || !data.customer) {
        setError(data.error || "Could not create account.");
        setBusy(false);
        return;
      }
      setCustomer(data.customer);
      router.push("/account");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setBusy(false);
    }
  };

  return (
    <section className="section">
      <div className="container">
        <div className="card stack-md" style={{ maxWidth: 480, margin: "0 auto" }}>
          <span className="eyebrow">Join Free · +25 Welcome Points</span>
          <h1 style={{ fontSize: "2.2rem" }}>Create Rewards Account</h1>
          <p className="text-sm text-muted">
            Adults 21+ only. Valid photo ID is checked at pickup in San Antonio.
          </p>

          <form onSubmit={handleSubmit} className="stack-md">
            <div className="field">
              <label htmlFor="reg-name" className="field-label">Full name</label>
              <input id="reg-name" type="text" className="input" required value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="reg-email" className="field-label">Email</label>
              <input id="reg-email" type="email" className="input" required value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div className="grid-2">
              <div className="field">
                <label htmlFor="reg-phone" className="field-label">Mobile phone</label>
                <input id="reg-phone" type="tel" className="input" required placeholder="(210) 555-0199" value={phone} onChange={(e) => setPhone(e.target.value)} />
              </div>
              <div className="field">
                <label htmlFor="reg-bmonth" className="field-label">Birth month</label>
                <select id="reg-bmonth" className="select" value={birthdayMonth} onChange={(e) => setBirthdayMonth(e.target.value)}>
                  <option value="">Optional</option>
                  {["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"].map((m, i) => (
                    <option key={m} value={i + 1}>{m}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="field">
              <label htmlFor="reg-password" className="field-label">Password (8+ characters)</label>
              <input id="reg-password" type="password" className="input" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>
            <label className="row text-sm" style={{ cursor: "pointer" }}>
              <input type="checkbox" checked={marketingOptIn} onChange={(e) => setMarketingOptIn(e.target.checked)} style={{ width: 18, height: 18 }} />
              <span>Email me about new San Antonio drops &amp; restocks (21+).</span>
            </label>
            {error ? <div className="notice notice-error text-sm">{error}</div> : null}
            <button type="submit" className="btn btn-primary btn-block" disabled={busy}>
              {busy ? "Creating account..." : "Create Account"}
            </button>
          </form>

          <p className="text-sm text-muted" style={{ textAlign: "center" }}>
            Already have an account?{" "}
            <Link href="/account/login" style={{ textDecoration: "underline", color: "var(--ink-primary)" }}>
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
