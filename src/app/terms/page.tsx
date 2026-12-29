import Link from "next/link";
import { STORE_CONFIG, getFullAddress } from "@/lib/site-config";
import { buildBreadcrumbJsonLd, buildMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";

export const metadata = buildMetadata({
  title: "Terms of Service",
  description:
    "Terms governing website use, 21+ eligibility, lab report disclosures, and in-store pickup reservations at TRX Hemp Co. in San Antonio, TX.",
  path: "/terms",
});

export default function TermsPage() {
  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Terms of Service", path: "/terms" },
        ])}
      />

      <div className="page-header">
        <div className="container">
          <span className="eyebrow">Effective December 27, 2026</span>
          <h1 className="mt-1">Terms of Service</h1>
          <p>
            Terms governing trxhempco.com and pickup orders fulfilled at{" "}
            {getFullAddress()}.
          </p>
        </div>
      </div>

      <section className="section-tight">
        <div className="container">
          <div className="prose">
            <h2>1. Age Requirement &amp; Texas Law</h2>
            <p>
              This website and all pickup reservations are strictly for adults
              21 years of age and older. In accordance with Texas DSHS 25 TAC
              Chapter 300 and Texas Health and Safety Code Chapter 443, a valid
              government-issued photo ID must be presented at pickup. We reserve
              the right to refuse any order if valid identification is not
              provided.
            </p>

            <h2>2. Pickup Reservations &amp; Pricing</h2>
            <p>
              Displayed menu prices reflect current in-store retail prices
              before applicable Texas sales tax (8.25% in San Antonio). Placing
              a reservation holds items temporarily without charging a card
              online; final totals are confirmed and paid in store with cash or
              card. We do not ship orders.
            </p>

            <h2>3. Product Compliance &amp; Non-Medical Notice</h2>
            <p>
              Consumable hemp products are accompanied by third-party ISO/IEC
              17025 Certificates of Analysis linked inside our{" "}
              <Link href="/lab-reports" style={{ textDecoration: "underline" }}>
                Lab Reports
              </Link>{" "}
              hub. Products have not been evaluated by the FDA and are not
              intended to diagnose, treat, cure, or prevent any disease.
              Products are for personal adult use only and are not for resale.
            </p>

            <h2>4. Rewards, Referrals &amp; Accounts</h2>
            <p>
              You are responsible for maintaining the confidentiality of your
              account credentials. Loyalty points are awarded upon verified
              in-store pickup completion and hold no cash value. Referral perks
              and tier benefits may be updated periodically.
            </p>

            <h2>5. Limitation of Liability</h2>
            <p>
              To the fullest extent permitted by applicable Texas law,{" "}
              {STORE_CONFIG.name} shall not be liable for any indirect,
              incidental, special, or consequential damages arising from your
              use of this website, reliance on temporary inventory estimates, or
              delayed pickup fulfillment.
            </p>

            <h2>6. Contact</h2>
            <p>
              Questions regarding these terms may be sent to{" "}
              <a href={STORE_CONFIG.emailHref} style={{ textDecoration: "underline" }}>
                {STORE_CONFIG.email}
              </a>{" "}
              or {STORE_CONFIG.phoneDisplay}.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
