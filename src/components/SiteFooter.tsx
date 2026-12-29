import Link from "next/link";
import Image from "next/image";
import { STORE_CONFIG, getFullAddress } from "@/lib/site-config";

export function SiteFooter() {
  const address = getFullAddress();

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="stack-sm">
            <Link href="/" className="row" style={{ gap: 10 }}>
              <Image
                src="/logo.png"
                alt="TRX Hemp Co."
                width={38}
                height={38}
                style={{ borderRadius: 6, background: "#f6f3ee", padding: 2 }}
              />
              <div>
                <div
                  style={{
                    fontFamily: "var(--font-serif)",
                    fontSize: "1.4rem",
                    fontWeight: 700,
                    lineHeight: 1.05,
                  }}
                >
                  {STORE_CONFIG.name}
                </div>
                <div className="text-xs" style={{ color: "var(--accent-gold-soft)", letterSpacing: "0.12em", textTransform: "uppercase" }}>
                  San Antonio · Adults 21+
                </div>
              </div>
            </Link>
            <p className="text-sm" style={{ color: "var(--ink-on-dark-muted)", maxWidth: "34ch", marginTop: 6 }}>
              Lab-tested hemp-derived edibles, sparkling drinks, botanical hemp, and curated accessories. Order ahead for pickup and pay at the counter.
            </p>
            <div className="row-wrap mt-1">
              <a
                href={STORE_CONFIG.googleReviewUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="badge"
                style={{
                  background: "rgba(196,161,90,0.18)",
                  color: "var(--accent-gold-soft)",
                  padding: "6px 12px",
                }}
              >
                {STORE_CONFIG.googleRating} ★ Rated on Google
              </a>
            </div>
          </div>

          <div>
            <div className="footer-heading">Visit the Counter</div>
            <ul className="footer-links">
              <li style={{ color: "var(--ink-on-dark)" }}>{address}</li>
              <li>
                <a href={STORE_CONFIG.phoneHref}>{STORE_CONFIG.phoneDisplay}</a>
              </li>
              <li>
                <a href={STORE_CONFIG.emailHref}>{STORE_CONFIG.email}</a>
              </li>
              <li style={{ color: "var(--ink-on-dark-muted)", fontSize: "0.88rem" }}>
                {STORE_CONFIG.hoursDisplay}
              </li>
              <li>
                <a
                  href={STORE_CONFIG.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Directions in Google Maps
                </a>
              </li>
            </ul>
          </div>

          <div>
            <div className="footer-heading">Explore</div>
            <ul className="footer-links">
              <li><Link href="/menu">Live Menu</Link></li>
              <li><Link href="/lab-reports">Lab Reports (COAs)</Link></li>
              <li><Link href="/rewards">Rewards</Link></li>
              <li><Link href="/whats-new">What&apos;s New</Link></li>
              <li><Link href="/about">About</Link></li>
              <li><Link href="/visit">Hours &amp; Directions</Link></li>
              <li><Link href="/faq">FAQ</Link></li>
            </ul>
          </div>

          <div>
            <div className="footer-heading">Policies &amp; Access</div>
            <ul className="footer-links">
              <li><Link href="/privacy">Privacy Policy</Link></li>
              <li><Link href="/terms">Terms of Service</Link></li>
              <li><Link href="/returns">Returns &amp; Exchanges</Link></li>
              <li><Link href="/account">Member Wallet</Link></li>
              <li><Link href="/admin">Staff Portal</Link></li>
            </ul>
          </div>
        </div>

        <div className="footer-legal">
          <p>
            <strong>21+ Only — Government ID Required:</strong> For use by persons 21 years of age and older in accordance with Texas DSHS 25 TAC Chapter 300 and Texas Health and Safety Code Chapter 443. Valid photo ID is inspected at pickup.
          </p>
          <p>
            Hemp-derived products sold at {STORE_CONFIG.name} contain ≤0.3% total THC where applicable by law, have not been evaluated by the FDA, and are not intended to diagnose, treat, cure, or prevent any disease. Payment is collected in store at pickup. We do not collect card details online and we do not ship.
          </p>
          <p style={{ opacity: 0.88 }}>
            © 2026 {STORE_CONFIG.name} All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
