import Link from "next/link";
import Image from "next/image";
import { STORE_CONFIG, getFullAddress } from "@/lib/site-config";
import { buildBreadcrumbJsonLd, buildMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";

export const metadata = buildMetadata({
  title: "About Our San Antonio Shop",
  description:
    "Meet TRX Hemp Co. at 4518 Walzem Rd, San Antonio, TX 78218. A calm, lab-tested hemp apothecary serving adults 21+ with transparent pricing and in-store pickup.",
  path: "/about",
  image: "/images/hero-counter.jpg",
});

export default function AboutPage() {
  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "About", path: "/about" },
        ])}
      />

      <div className="page-header">
        <div className="container">
          <span className="eyebrow">Est. in San Antonio · Adults 21+</span>
          <h1 className="mt-1">A calm counter, not a slogan.</h1>
          <p>
            {STORE_CONFIG.name} sits at {getFullAddress()} near I-35 and
            Windcrest. We built our counter around clear labels, verified batch
            lab reports, and honest conversations for adults 21 and older.
          </p>
        </div>
      </div>

      <section className="section-tight">
        <div className="container stack-lg">
          <div className="split-layout" style={{ alignItems: "center" }}>
            <div className="prose">
              <h2>Curated &amp; transparently tested</h2>
              <p>
                Our shelves focus on four active departments: hemp-derived
                edibles, chilled sparkling drinks, compliant botanical hemp
                reserves, and everyday accessories. Every consumable SKU maps to
                an ISO/IEC 17025 third-party Certificate of Analysis covering
                cannabinoid potency and 5-panel safety screening.
              </p>
              <p>
                We deliberately do not sell cannabinoid vapes or Delta-8
                products, and we keep our catalog aligned with Texas Health and
                Safety Code Chapter 443 and Texas DSHS 25 TAC Chapter 300
                requirements — including strict 21+ government photo ID checks
                on every visit.
              </p>
              <h2>Pickup-only, zero guesswork</h2>
              <p>
                Order ahead online with live pricing and stock status. We do not
                charge cards online and we do not ship. Stop by the Walzem Road
                counter, confirm your bag with a specialist, and pay with cash
                or card.
              </p>
              <p className="text-sm text-muted">
                Nothing sold at {STORE_CONFIG.name} is a medicine. Products
                contain hemp-derived cannabinoids, have not been evaluated by
                the FDA, and are not intended to diagnose, treat, cure, or
                prevent any disease.
              </p>
              <div className="row-wrap">
                <Link href="/menu" className="btn btn-primary">
                  Browse Live Menu
                </Link>
                <Link href="/lab-reports" className="btn btn-secondary">
                  View Lab Reports
                </Link>
              </div>
            </div>

            <div
              style={{
                borderRadius: "var(--radius-xl)",
                overflow: "hidden",
                border: "1px solid var(--border-subtle)",
                boxShadow: "var(--shadow-md)",
              }}
            >
              <Image
                src="/images/hero-counter.jpg"
                alt="Interior counter at TRX Hemp Co. on Walzem Road"
                width={900}
                height={675}
                style={{ width: "100%", height: "auto", objectFit: "cover" }}
              />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
