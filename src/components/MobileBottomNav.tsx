"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, ShoppingBag, FlaskConical, Award, User } from "lucide-react";

const TABS = [
  { href: "/", label: "Home", icon: Home, exact: true },
  { href: "/menu", label: "Menu", icon: ShoppingBag, exact: false },
  { href: "/lab-reports", label: "Labs", icon: FlaskConical, exact: false },
  { href: "/rewards", label: "Rewards", icon: Award, exact: false },
  { href: "/account", label: "Account", icon: User, exact: false },
];

export function MobileBottomNav() {
  const pathname = usePathname();
  // Hide on admin portal screens
  if (pathname.startsWith("/admin")) return null;

  return (
    <nav className="mobile-bottom-nav" aria-label="Mobile navigation">
      {TABS.map(({ href, label, icon: Icon, exact }) => {
        // Exact match for "/" fixes the bug where /cart falsely highlighted Home
        const active = exact
          ? pathname === "/"
          : pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            className={`mobile-tab${active ? " mobile-tab-active" : ""}`}
            aria-current={active ? "page" : undefined}
          >
            <Icon size={20} strokeWidth={active ? 2.25 : 1.75} aria-hidden="true" />
            <span>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
