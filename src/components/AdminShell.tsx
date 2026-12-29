"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  ClipboardList,
  Package,
  FlaskConical,
  Users,
  LogOut,
  ExternalLink,
} from "lucide-react";

const LINKS = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/admin/orders", label: "Pickup Queue", icon: ClipboardList, exact: false },
  { href: "/admin/inventory", label: "Inventory & Pricing", icon: Package, exact: false },
  { href: "/admin/coas", label: "Lab Reports (COAs)", icon: FlaskConical, exact: false },
  { href: "/admin/customers", label: "Loyalty & Alerts", icon: Users, exact: false },
];

export function AdminShell({
  staffEmail,
  children,
}: {
  staffEmail: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  const logout = async () => {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar" aria-label="Staff navigation">
        <div style={{ padding: "4px 10px 16px", borderBottom: "1px solid var(--border-on-dark)", marginBottom: 8 }}>
          <div style={{ fontFamily: "var(--font-serif)", fontSize: "1.4rem", fontWeight: 700, color: "var(--ink-on-dark)" }}>
            TRX Staff &amp; POS
          </div>
          <div className="text-xs" style={{ color: "var(--accent-gold-soft)" }}>
            {staffEmail}
          </div>
        </div>

        {LINKS.map(({ href, label, icon: Icon, exact }) => {
          const active = exact ? pathname === href : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={`admin-nav-link${active ? " admin-nav-link-active" : ""}`}
            >
              <Icon size={18} aria-hidden="true" />
              <span>{label}</span>
            </Link>
          );
        })}

        <hr style={{ border: 0, height: 1, background: "var(--border-on-dark)", margin: "12px 0" }} />

        <Link href="/menu" className="admin-nav-link" target="_blank">
          <ExternalLink size={16} aria-hidden="true" />
          <span>View Live Menu</span>
        </Link>
        <button
          type="button"
          className="admin-nav-link"
          style={{ background: "transparent", border: 0, cursor: "pointer", width: "100%", textAlign: "left" }}
          onClick={logout}
        >
          <LogOut size={16} aria-hidden="true" />
          <span>Sign Out</span>
        </button>
      </aside>
      <div className="admin-main">{children}</div>
    </div>
  );
}
