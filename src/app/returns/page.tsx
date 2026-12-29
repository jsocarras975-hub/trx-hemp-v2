import { STORE_CONFIG } from "@/lib/site-config";
import { buildBreadcrumbJsonLd, buildMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";

export const metadata = buildMetadata({
  title: "Returns, Exchanges & Cancellations",
  description:
    "Return, exchange, defect replacement, and unpaid pickup cancellation policy for TRX Hemp Co. in San Antonio, TX.",
  path: "/returns",
});

export default function ReturnsPage() {
  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Returns & Exchanges", path: "/returns" },
        ])}
      />

      <div className="page-header">
        <div className="container">
          <span className="eyebrow">Store Policy · 4518 Walzem Rd</span>
          <h1 className="mt-1">Returns &amp; Exchanges</h1>
          <p>
            Clear rules for cancelling pickup reservations and returning
            unopened or defective items bought in store.
          </p>
        </div>
      </div>

      <section className="section-tight">
        <div className="container">
          <div className="prose">
            <h2>1. Cancelling a Pickup Reservation</h2>
            <p>
              Because no payment is taken online, you may cancel any pickup
              reservation anytime at no cost by calling{" "}
              <a href={STORE_CONFIG.phoneHref} style={{ textDecoration: "underline" }}>
                {STORE_CONFIG.phoneDisplay}
              </a>{" "}
              or emailing{" "}
              <a href={STORE_CONFIG.emailHref} style={{ textDecoration: "underline" }}>
                {STORE_CONFIG.email}
              </a>
              . Unclaimed pickup holds are automatically returned to shelf stock
              at closing time.
            </p>

            <h2>2. Unopened Sealed Items (7 Days)</h2>
            <p>
              Unopened products in original, tamper-evident sealed packaging may
              be returned for an exchange or full refund within{" "}
              <strong>7 calendar days</strong> of purchase with your receipt and
              valid 21+ photo ID.
            </p>

            <h2>3. Opened Consumables</h2>
            <p>
              For health, safety, and Texas regulatory compliance, opened or
              partially consumed hemp edibles, drinks, and botanical hemp
              products cannot be returned or restocked.
            </p>

            <h2>4. Defective Accessories &amp; Quality Issues</h2>
            <p>
              If an accessory arrives defective out of the box (such as a scale
              fault) or a sealed consumable jar shows a packaging defect, bring
              it back within 14 days with your receipt so our counter team can
              replace it or issue store credit.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
