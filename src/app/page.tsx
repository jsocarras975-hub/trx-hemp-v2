import Link from "next/link";
import Image from "next/image";
import { ArrowRight, FlaskConical, MapPin, Phone, Star, ShieldCheck } from "lucide-react";
import { getSyncedMenu } from "@/lib/pos-adapter";
import { listCOAs } from "@/lib/store";
import {
  CATEGORIES,
  GOOGLE_REVIEWS,
  STORE_CONFIG,
  getFullAddress,
  getStoreStatus,
} from "@/lib/site-config";
import { buildMetadata, buildStoreJsonLd } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import { ProductCard } from "@/components/ProductCard";
import { DropAlertsForm } from "@/components/DropAlertsForm";

export const dynamic = "force-dynamic";

export const metadata = buildMetadata({
  title: "TRX Hemp Co. | San Antonio Hemp Counter on Walzem Road",
  description:
    "Lab-tested hemp-derived edibles, sparkling drinks, botanical hemp, and curated accessories for adults 21+ at 4518 Walzem Rd, San Antonio, TX 78218. Order ahead for pickup and pay in store.",
  path: "/",
  image: "/images/hero-counter.jpg",
});

export default async function HomePage() {
  const [menu, coas] = await Promise.all([getSyncedMenu(), listCOAs()]);
  const status = getStoreStatus();
  const featured = menu.items
    .filter((p) => p.featured && p.variants.some((v) => v.stockQty > 0))
    .slice(0, 4);

  return (
    <>
      <JsonLd data={buildStoreJsonLd()} />

      {/* Hero */}
      <section className="hero">
        <div className="container">
          <div className="hero-grid">
            <div className="hero-copy">
              <span className="eyebrow">
                {STORE_CONFIG.city} · Adults 21+ · {status.label}
              </span>
              <h1>San Antonio&apos;s Counter on Walzem Road.</h1>
              <p className="hero-lead">
                Calm, curated hemp-derived edibles, chilled sparkling drinks,
                botanical hemp reserves, and everyday accessories — every
                consumable linked to an ISO/IEC 17025 lab report. Reserve online
                for fast pickup and pay at the counter.
              </p>
              <div className="hero-actions">
                <Link href="/menu" className="btn btn-primary">
                  <span>Browse Live Menu</span>
                  <ArrowRight size={17} aria-hidden="true" />
                </Link>
                <Link href="/visit" className="btn btn-secondary">
                  <MapPin size={17} aria-hidden="true" />
                  <span>Plan a Visit</span>
                </Link>
              </div>
              <div className="row-wrap text-sm text-muted" style={{ paddingTop: 4 }}>
                <span className="row" style={{ gap: 5 }}>
                  <Star size={16} fill="#c4a15a" color="#c4a15a" aria-hidden="true" />
                  <strong style={{ color: "var(--ink-primary)" }}>{STORE_CONFIG.googleRating} on Google</strong>
                </span>
                <span aria-hidden="true">·</span>
                <span>{getFullAddress()}</span>
              </div>
            </div>

            <div className="hero-media">
              <Image
                src="/images/hero-counter.jpg"
                alt="Sunlit limestone and walnut apothecary counter at TRX Hemp Co."
                width={1200}
                height={900}
                priority
                sizes="(max-width: 959px) 100vw, 48vw"
              />
            </div>
          </div>

          <div className="trust-strip">
            <div>
              <div className="trust-item-title">{menu.inStockCount} Live Items</div>
              <div className="trust-item-sub">Transparent prices &amp; stock</div>
            </div>
            <div>
              <div className="trust-item-title">{coas.length} Batch COAs</div>
              <div className="trust-item-sub">ISO/IEC 17025 lab panels</div>
            </div>
            <div>
              <div className="trust-item-title">Guest Pickup</div>
              <div className="trust-item-sub">No forced account · pay in store</div>
            </div>
            <div>
              <div className="trust-item-title">Texas 21+ Verified</div>
              <div className="trust-item-sub">Valid photo ID checked at pickup</div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured In-Stock Drops */}
      <section className="section section-tint">
        <div className="container">
          <div className="section-head section-head-row">
            <div className="stack-sm">
              <span className="eyebrow">Ready for Pickup Today</span>
              <h2>Featured on the shelf</h2>
            </div>
            <Link href="/menu" className="btn btn-secondary btn-sm">
              View all {menu.items.length} products
            </Link>
          </div>
          <div className="grid-4">
            {featured.map((product) => (
              <ProductCard key={product.id} product={product} headingTag="h3" />
            ))}
          </div>
        </div>
      </section>

      {/* Shop by Category */}
      <section className="section">
        <div className="container">
          <div className="section-head section-head-row">
            <div className="stack-sm">
              <span className="eyebrow">Four Active Departments</span>
              <h2>Shop by category</h2>
            </div>
            <p className="text-muted text-sm" style={{ maxWidth: "42ch" }}>
              Every category listed online matches what is actually stocked behind the Walzem Road counter.
            </p>
          </div>

          <div className="grid-4">
            {CATEGORIES.map((cat) => {
              const count = menu.items.filter((p) => p.category === cat.slug).length;
              return (
                <Link
                  key={cat.slug}
                  href={`/menu/category/${cat.slug}`}
                  className="category-card"
                >
                  <div className="category-img">
                    <Image
                      src={cat.image}
                      alt={cat.label}
                      width={640}
                      height={480}
                      sizes="(max-width: 559px) 100vw, (max-width: 1023px) 50vw, 25vw"
                    />
                  </div>
                  <div className="category-body">
                    <div className="row-between">
                      <h3 style={{ fontSize: "1.45rem" }}>{cat.label}</h3>
                      <span className="badge badge-neutral">{count}</span>
                    </div>
                    <p className="text-sm text-muted">{cat.description}</p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Lab-Tested Transparency Band */}
      <section className="section section-navy">
        <div className="container">
          <div className="split-layout" style={{ alignItems: "center" }}>
            <div className="stack-md">
              <span className="eyebrow eyebrow-light">Quality &amp; Texas Compliance</span>
              <h2>Verify every batch before you drive over.</h2>
              <p style={{ maxWidth: "56ch" }}>
                Every consumable item in our case carries a batch-specific
                Certificate of Analysis from an ISO/IEC 17025 accredited lab —
                covering potency, total THC compliance, pesticides, heavy
                metals, microbials, residual solvents, and mycotoxins. We do not
                carry cannabinoid vapes or Delta-8 products.
              </p>
              <div className="row-wrap mt-1">
                <Link href="/lab-reports" className="btn btn-gold">
                  <FlaskConical size={17} aria-hidden="true" />
                  <span>Open Lab Reports Hub</span>
                </Link>
                <Link href="/faq" className="btn btn-outline-light">
                  Read compliance FAQ
                </Link>
              </div>
            </div>

            <div
              className="stack-sm"
              style={{
                background: "var(--bg-navy-elevated)",
                border: "1px solid var(--border-on-dark)",
                borderRadius: "var(--radius-xl)",
                padding: 28,
              }}
            >
              <div className="row" style={{ color: "var(--accent-gold-soft)", fontWeight: 600 }}>
                <ShieldCheck size={20} aria-hidden="true" />
                <span>TRX Counter Standards</span>
              </div>
              <hr style={{ border: 0, height: 1, background: "var(--border-on-dark)", margin: "6px 0" }} />
              <div className="row-between text-sm">
                <span style={{ color: "var(--ink-on-dark-muted)" }}>Active Batch COAs</span>
                <strong>{coas.length} Published</strong>
              </div>
              <div className="row-between text-sm">
                <span style={{ color: "var(--ink-on-dark-muted)" }}>Contaminant Screen</span>
                <strong style={{ color: "#7be0b4" }}>5-Panel PASS</strong>
              </div>
              <div className="row-between text-sm">
                <span style={{ color: "var(--ink-on-dark-muted)" }}>Age Gate &amp; ID Check</span>
                <strong>21+ Mandatory</strong>
              </div>
              <div className="row-between text-sm">
                <span style={{ color: "var(--ink-on-dark-muted)" }}>Fulfillment</span>
                <strong>In-Store Pickup Only</strong>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Google Reviews Band */}
      <section className="section">
        <div className="container">
          <div className="section-head section-head-row">
            <div className="stack-sm">
              <span className="eyebrow">San Antonio Social Proof</span>
              <h2>{STORE_CONFIG.googleRating} ★ on Google</h2>
            </div>
            <a
              href={STORE_CONFIG.googleReviewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-secondary btn-sm"
            >
              Read or leave a Google review
            </a>
          </div>

          <div className="grid-3">
            {GOOGLE_REVIEWS.map((rev) => (
              <blockquote
                key={rev.author}
                className="card stack-sm"
                style={{ margin: 0 }}
              >
                <div className="row" style={{ gap: 3 }} aria-label={`${rev.rating} out of 5 stars`}>
                  {Array.from({ length: rev.rating }).map((_, i) => (
                    <Star
                      key={i}
                      size={15}
                      fill="#c4a15a"
                      color="#c4a15a"
                      aria-hidden="true"
                    />
                  ))}
                </div>
                <p style={{ fontSize: "1rem", color: "var(--ink-primary)", flex: 1 }}>
                  &ldquo;{rev.quote}&rdquo;
                </p>
                <footer className="text-xs text-muted">
                  <strong style={{ color: "var(--ink-primary)" }}>{rev.author}</strong> · {rev.neighborhood} · {rev.dateLabel}
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* Visit + Drop Alerts */}
      <section className="section section-tint">
        <div className="container">
          <div className="split-layout">
            <div className="card stack-md">
              <span className="eyebrow">Walzem Road · Northeast San Antonio</span>
              <h2>Come see us at the counter</h2>
              <p>
                {getFullAddress()}. {STORE_CONFIG.parkingNote}
              </p>
              <div className="stack-sm text-sm">
                <div>
                  <strong>Hours:</strong> {STORE_CONFIG.hoursDisplay}
                </div>
                <div>
                  <strong>Status right now:</strong> {status.label} ({status.detail})
                </div>
              </div>
              <div className="row-wrap mt-1">
                <a
                  href={STORE_CONFIG.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary btn-sm"
                >
                  <MapPin size={16} aria-hidden="true" />
                  <span>Google Maps</span>
                </a>
                <a
                  href={STORE_CONFIG.appleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-secondary btn-sm"
                >
                  Apple Maps
                </a>
                <a href={STORE_CONFIG.phoneHref} className="btn btn-secondary btn-sm">
                  <Phone size={15} aria-hidden="true" />
                  <span>{STORE_CONFIG.phoneDisplay}</span>
                </a>
              </div>
            </div>

            <div className="card stack-md" style={{ background: "var(--bg-navy)", color: "var(--ink-on-dark)" }}>
              <span className="eyebrow eyebrow-light">21+ Drop Alerts</span>
              <h2 style={{ color: "var(--ink-on-dark)", fontSize: "2rem" }}>
                First word on fresh drops &amp; restocks
              </h2>
              <p style={{ color: "var(--ink-on-dark-muted)" }}>
                Leave your email or mobile number for occasional alerts when new
                edibles, cold hemp drinks, or botanical batches land in San Antonio.
              </p>
              <DropAlertsForm dark />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
