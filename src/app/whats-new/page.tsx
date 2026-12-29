import Link from "next/link";
import { listAnnouncements } from "@/lib/store";
import { buildBreadcrumbJsonLd, buildMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import { DropAlertsForm } from "@/components/DropAlertsForm";

export const dynamic = "force-dynamic";

export const metadata = buildMetadata({
  title: "What's New & Restocks",
  description:
    "Latest product drops, restocks, lab report releases, and counter updates from TRX Hemp Co. in San Antonio.",
  path: "/whats-new",
});

export default async function WhatsNewPage() {
  const announcements = await listAnnouncements(true);

  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "What's New", path: "/whats-new" },
        ])}
      />

      <div className="page-header">
        <div className="container">
          <span className="eyebrow">Counter Updates · Walzem Road</span>
          <h1 className="mt-1">What&apos;s New.</h1>
          <p>
            Verified arrivals, seasonal restocks, and shop announcements managed
            directly by the TRX Hemp Co. team.
          </p>
        </div>
      </div>

      <section className="section-tight">
        <div className="container stack-lg">
          <div className="grid-2">
            {announcements.map((ann) => (
              <article key={ann.id} className="card stack-md">
                <div className="row-between">
                  <span className="badge badge-gold">{ann.badge}</span>
                  <span className="text-xs text-muted">{ann.publishedAt}</span>
                </div>
                <h2 style={{ fontSize: "1.7rem" }}>{ann.title}</h2>
                <p className="text-sm">{ann.body}</p>
                <div className="mt-1">
                  <Link href={ann.ctaHref} className="btn btn-primary btn-sm">
                    {ann.ctaLabel}
                  </Link>
                </div>
              </article>
            ))}
          </div>

          <div className="card stack-md" style={{ background: "var(--bg-navy)", color: "var(--ink-on-dark)" }}>
            <span className="eyebrow eyebrow-light">Never Miss a Restock</span>
            <h2 style={{ color: "var(--ink-on-dark)" }}>Get 21+ Drop Alerts</h2>
            <p style={{ color: "var(--ink-on-dark-muted)", maxWidth: "56ch" }}>
              Join our San Antonio list to hear when chilled drinks, seasonal
              gummies, and limited botanical batches hit the counter.
            </p>
            <DropAlertsForm dark />
          </div>
        </div>
      </section>
    </>
  );
}
