import Link from "next/link";
import { STORE_CONFIG, STORE_FAQS } from "@/lib/site-config";
import { buildBreadcrumbJsonLd, buildFaqJsonLd, buildMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";

export const metadata = buildMetadata({
  title: "FAQ & Texas Compliance",
  description:
    "Answers to common questions about TRX Hemp Co. in San Antonio: 21+ ID rules, batch lab reports (COAs), guest pickup checkout, payment, and Texas 2026 hemp compliance.",
  path: "/faq",
});

export default function FaqPage() {
  return (
    <>
      <JsonLd data={buildFaqJsonLd(STORE_FAQS)} />
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "FAQ", path: "/faq" },
        ])}
      />

      <div className="page-header">
        <div className="container">
          <span className="eyebrow">Straight Answers</span>
          <h1 className="mt-1">Before you come in.</h1>
          <p>
            Need a batch question answered directly? Call{" "}
            <a href={STORE_CONFIG.phoneHref} style={{ textDecoration: "underline" }}>
              {STORE_CONFIG.phoneDisplay}
            </a>{" "}
            or email{" "}
            <a href={STORE_CONFIG.emailHref} style={{ textDecoration: "underline" }}>
              {STORE_CONFIG.email}
            </a>
            .
          </p>
        </div>
      </div>

      <section className="section-tight">
        <div className="container" style={{ maxWidth: 860 }}>
          <div className="stack-md">
            {STORE_FAQS.map((item) => (
              <details
                key={item.question}
                className="card"
                open
                style={{ cursor: "pointer" }}
              >
                <summary
                  style={{
                    fontFamily: "var(--font-serif)",
                    fontSize: "1.45rem",
                    fontWeight: 600,
                    listStyle: "none",
                    cursor: "pointer",
                  }}
                >
                  {item.question}
                </summary>
                <p className="mt-2" style={{ fontSize: "0.98rem" }}>
                  {item.answer}
                </p>
              </details>
            ))}
          </div>

          <div className="card row-between mt-4" style={{ background: "var(--bg-tint)" }}>
            <span className="text-sm">Ready to check batch lab reports or browse live stock?</span>
            <div className="row-wrap">
              <Link href="/lab-reports" className="btn btn-secondary btn-sm">
                Lab Reports
              </Link>
              <Link href="/menu" className="btn btn-primary btn-sm">
                Live Menu
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
