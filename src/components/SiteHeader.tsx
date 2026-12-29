"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Menu, X, ShoppingBag, User } from "lucide-react";
import { useCart } from "./CartProvider";
import { useAuth } from "./AuthProvider";

const NAV_LINKS = [
  { href: "/menu", label: "Menu" },
  { href: "/lab-reports", label: "Lab Reports" },
  { href: "/rewards", label: "Rewards" },
  { href: "/whats-new", label: "What's New" },
  { href: "/about", label: "About" },
  { href: "/visit", label: "Visit" },
  { href: "/faq", label: "FAQ" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const { itemCount, openDrawer } = useCart();
  const { customer } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileOpen]);

  return (
    <>
      <header className="site-header">
        <div className="container header-inner">
          <Link href="/" className="brand-link" aria-label="TRX Hemp Co. home">
            <Image
              src="/logo.png"
              alt="TRX Hemp Co. emblem"
              width={34}
              height={34}
              className="brand-logo"
              priority
            />
            <span className="brand-wordmark">
              <span className="brand-name">TRX Hemp Co.</span>
              <span className="brand-sub">San Antonio · 21+</span>
            </span>
          </Link>

          <nav className="desktop-nav" aria-label="Primary navigation">
            {NAV_LINKS.map((item) => {
              const active =
                pathname === item.href ||
                (item.href !== "/" && pathname.startsWith(item.href + "/"));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`nav-link${active ? " nav-link-active" : ""}`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="header-actions">
            <Link
              href={customer ? "/account" : "/account/login"}
              className="icon-btn account-pill-desktop"
              aria-label={customer ? `Account: ${customer.name}` : "Sign in"}
            >
              <User size={18} aria-hidden="true" />
              <span>
                {customer ? `${customer.points} pts` : "Account"}
              </span>
            </Link>

            <button
              type="button"
              className="icon-btn bag-btn"
              onClick={openDrawer}
              aria-label={`Open pickup bag (${itemCount} items)`}
              id="header-bag-button"
            >
              <ShoppingBag size={18} aria-hidden="true" />
              <span className="bag-count">{itemCount}</span>
            </button>

            <button
              type="button"
              className="icon-btn mobile-menu-btn"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              aria-expanded={mobileOpen}
              id="mobile-menu-toggle"
            >
              <Menu size={22} />
            </button>
          </div>
        </div>
      </header>

      {mobileOpen ? (
        <div
          className="overlay-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileOpen(false);
          }}
        >
          <div className="drawer-panel">
            <div className="drawer-header">
              <span className="brand-name">TRX Hemp Co.</span>
              <button
                type="button"
                className="icon-btn"
                aria-label="Close menu"
                onClick={() => setMobileOpen(false)}
              >
                <X size={22} />
              </button>
            </div>
            <div className="drawer-body stack-sm">
              {NAV_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="btn btn-ghost"
                  style={{ justifyContent: "flex-start", fontSize: "1.05rem" }}
                  onClick={() => setMobileOpen(false)}
                >
                  {item.label}
                </Link>
              ))}
              <hr className="divider" />
              <Link
                href={customer ? "/account" : "/account/login"}
                className="btn btn-primary btn-block"
                onClick={() => setMobileOpen(false)}
              >
                {customer ? `Account (${customer.points} pts)` : "Sign in to Rewards"}
              </Link>
              {!customer ? (
                <Link
                  href="/account/register"
                  className="btn btn-secondary btn-block"
                  onClick={() => setMobileOpen(false)}
                >
                  Create Free Account
                </Link>
              ) : null}
              <Link
                href="/admin"
                className="btn btn-ghost btn-sm"
                style={{ justifyContent: "flex-start", marginTop: 8, color: "var(--ink-muted)" }}
                onClick={() => setMobileOpen(false)}
              >
                Staff Portal
              </Link>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
