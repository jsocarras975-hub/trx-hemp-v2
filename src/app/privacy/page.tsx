import { STORE_CONFIG, getFullAddress } from "@/lib/site-config";
import { buildBreadcrumbJsonLd, buildMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";

export const metadata = buildMetadata({
  title: "Privacy Policy",
  description:
    "How TRX Hemp Co. collects, protects, and uses information for pickup orders, loyalty accounts, and drop alerts on trxhempco.com.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Privacy Policy", path: "/privacy" },
        ])}
      />

      <div className="page-header">
        <div className="container">
          <span className="eyebrow">Effective December 27, 2026</span>
          <h1 className="mt-1">Privacy Policy</h1>
          <p>
            How {STORE_CONFIG.name} ({getFullAddress()}) handles your data across
            trxhempco.com and in-store pickup reservations.
          </p>
        </div>
      </div>

      <section className="section-tight">
        <div className="container">
          <div className="prose">
            <h2>1. Information We Collect</h2>
            <ul>
              <li>
                <strong>Pickup reservations:</strong> Name, mobile number,
                optional email, chosen pickup time slot, optional drive-time
                estimate, and reserved items.
              </li>
              <li>
                <strong>Loyalty accounts (optional):</strong> Name, email, phone
                number, salted-and-hashed password, optional birth month, and
                marketing opt-in preference.
              </li>
              <li>
                <strong>Device storage &amp; cookies:</strong> Your 21+ age-gate
                acknowledgment, pickup bag contents, and signed{" "}
                <code>httpOnly</code> session cookies so scripts cannot access
                authentication tokens.
              </li>
            </ul>

            <h2>2. Payment Privacy</h2>
            <p>
              We do not collect, process, or store credit card, debit card, or
              bank account numbers anywhere on this website. All payments are
              completed in person at our San Antonio counter upon ID verification.
            </p>

            <h2>3. Geolocation Feature</h2>
            <p>
              On the pickup checkout screen, tapping &ldquo;Use my location&rdquo;
              requests temporary browser geolocation strictly to calculate an
              approximate drive time to 4518 Walzem Rd. Coordinates are processed
              in your browser and are never stored or shared with third parties.
            </p>

            <h2>4. Restock &amp; Drop Alerts</h2>
            <p>
              We send restock notifications or drop announcements only when you
              explicitly opt in and confirm you are 21 or older. You can
              withdraw consent anytime via your Account Wallet or by emailing{" "}
              <a href={STORE_CONFIG.emailHref} style={{ textDecoration: "underline" }}>
                {STORE_CONFIG.email}
              </a>
              .
            </p>

            <h2>5. Data Requests &amp; Contact</h2>
            <p>
              To access, correct, or delete account records associated with your
              email or phone number, contact us at{" "}
              <a href={STORE_CONFIG.emailHref} style={{ textDecoration: "underline" }}>
                {STORE_CONFIG.email}
              </a>{" "}
              or call {STORE_CONFIG.phoneDisplay}.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
