"use client";

import React, { useState } from "react";
import { Trash2 } from "lucide-react";
import type { Announcement, CustomerPublic, StockAlertSubscription } from "@/lib/types";

export function AdminCustomersClient({
  initialCustomers,
  initialAnnouncements,
  initialAlerts,
}: {
  initialCustomers: CustomerPublic[];
  initialAnnouncements: Announcement[];
  initialAlerts: StockAlertSubscription[];
}) {
  const [customers, setCustomers] = useState(initialCustomers);
  const [announcements, setAnnouncements] = useState(initialAnnouncements);
  const [notice, setNotice] = useState("");

  const [annBadge, setAnnBadge] = useState("New Drop");
  const [annTitle, setAnnTitle] = useState("");
  const [annBody, setAnnBody] = useState("");
  const [annCta, setAnnCta] = useState("Shop menu");
  const [annHref, setAnnHref] = useState("/menu");

  const grantPoints = async (id: string, delta: number) => {
    const res = await fetch(`/api/admin/customers/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ delta }),
    });
    if (res.ok) {
      const d = (await res.json()) as { customer: CustomerPublic };
      setCustomers((prev) => prev.map((c) => (c.id === id ? d.customer : c)));
      setNotice(`Adjusted ${d.customer.name} by ${delta > 0 ? `+${delta}` : delta} pts.`);
    }
  };

  const addAnn = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/announcements", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        badge: annBadge,
        title: annTitle,
        body: annBody,
        ctaLabel: annCta,
        ctaHref: annHref,
        active: true,
      }),
    });
    if (res.ok) {
      const d = (await res.json()) as { announcement: Announcement };
      setAnnouncements((prev) => [d.announcement, ...prev]);
      setAnnTitle("");
      setAnnBody("");
      setNotice("Published live announcement to top bar & /whats-new.");
    }
  };

  const deleteAnn = async (id: string) => {
    const res = await fetch(`/api/admin/announcements/${id}`, { method: "DELETE" });
    if (res.ok) {
      setAnnouncements((prev) => prev.filter((a) => a.id !== id));
      setNotice("Announcement removed.");
    }
  };

  return (
    <div className="stack-lg">
      {notice ? <div className="notice notice-success text-sm">{notice}</div> : null}

      <div className="card stack-md">
        <h2 style={{ fontSize: "1.55rem" }}>Loyalty Members ({customers.length})</h2>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Member</th>
                <th>Referral</th>
                <th>Tier</th>
                <th>Points</th>
                <th>Quick Adjust</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((c) => (
                <tr key={c.id}>
                  <td>
                    <div className="font-semibold">{c.name}</div>
                    <div className="text-xs text-muted">{c.email} · {c.phone}</div>
                  </td>
                  <td className="text-sm">{c.referralCode}</td>
                  <td><span className="badge badge-gold">{c.tier}</span></td>
                  <td className="font-semibold">{c.points}</td>
                  <td>
                    <div className="row" style={{ gap: 6 }}>
                      <button type="button" className="btn btn-secondary btn-sm" onClick={() => grantPoints(c.id, 25)}>+25</button>
                      <button type="button" className="btn btn-secondary btn-sm" onClick={() => grantPoints(c.id, 50)}>+50</button>
                      <button type="button" className="btn btn-ghost btn-sm" onClick={() => grantPoints(c.id, -25)}>-25</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card stack-md">
        <h2 style={{ fontSize: "1.55rem" }}>Store Announcements</h2>
        <form onSubmit={addAnn} className="stack-sm">
          <div className="grid-3">
            <input className="input" placeholder="Badge (New Drop)" value={annBadge} onChange={(e) => setAnnBadge(e.target.value)} required />
            <input className="input" placeholder="Announcement title" value={annTitle} onChange={(e) => setAnnTitle(e.target.value)} required />
            <input className="input" placeholder="CTA label" value={annCta} onChange={(e) => setAnnCta(e.target.value)} required />
          </div>
          <div className="grid-2">
            <input className="input" placeholder="Details" value={annBody} onChange={(e) => setAnnBody(e.target.value)} required />
            <input className="input" placeholder="/menu" value={annHref} onChange={(e) => setAnnHref(e.target.value)} required />
          </div>
          <div>
            <button type="submit" className="btn btn-primary btn-sm">Publish Announcement</button>
          </div>
        </form>
        <div className="stack-sm">
          {announcements.map((a) => (
            <div key={a.id} className="row-between" style={{ padding: "10px 0", borderBottom: "1px solid var(--border-subtle)" }}>
              <div>
                <span className="badge badge-gold" style={{ marginRight: 8 }}>{a.badge}</span>
                <strong>{a.title}</strong>
                <div className="text-xs text-muted">{a.body}</div>
              </div>
              <button type="button" className="btn btn-danger btn-sm" aria-label={`Delete ${a.title}`} onClick={() => deleteAnn(a.id)}>
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="card stack-md">
        <h2 style={{ fontSize: "1.55rem" }}>21+ Restock &amp; Drop Alert Subscribers ({initialAlerts.length})</h2>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Contact</th>
                <th>Type</th>
                <th>Channel</th>
                <th>Product</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {initialAlerts.map((a) => (
                <tr key={a.id}>
                  <td className="font-semibold">{a.contact}</td>
                  <td><span className="badge badge-neutral">{a.alertType}</span></td>
                  <td className="text-sm">{a.channel}</td>
                  <td className="text-sm text-muted">{a.productName ? `${a.productName} (${a.variantLabel ?? ""})` : "All drops"}</td>
                  <td className="text-xs text-muted">{a.createdAt.slice(0, 10)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
