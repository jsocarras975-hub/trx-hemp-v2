import Link from "next/link";
import { MapPin, Phone, Mail, Clock } from "lucide-react";
import {
  STORE_CONFIG,
  WEEKLY_HOURS,
  getFullAddress,
  getStoreStatus,
} from "@/lib/site-config";
import { buildBreadcrumbJsonLd, buildMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";

export const dynamic = "force-dynamic";

export const metadata = buildMetadata({
  title: "Visit, Hours & Directions",
  description:
    "Visit TRX Hemp Co. at 4518 Walzem Rd, San Antonio, TX 78218 near I-35 & Windcrest. Open Mon–Sat 10 AM – 10 PM, Sun 12 PM – 6 PM. Adults 21+ with valid ID.",
  path: "/visit",
});

export default function VisitPage() {
  const status = getStoreStatus();
  const address = getFullAddress();

  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Visit", path: "/visit" },
        ])}
      />

      <div className="page-header">
        <div className="container">
          <span className="eyebrow">
            {status.label} · {status.detail}
          </span>
          <h1 className="mt-1">Visit {STORE_CONFIG.street}.</h1>
          <p>
            San Antonio, Texas 78218 — right off I-35 near Windcrest. Free plaza
            parking out front. Adults 21+ with valid government-issued photo ID.
          </p>
        </div>
      </div>

      <section className="section-tight">
        <div className="container">
          <div className="split-layout">
            <div className="stack-lg">
              <div className="card stack-md">
                <div className="row font-semibold">
                  <MapPin size={18} color="var(--accent-gold)" aria-hidden="true" />
                  <span>Location &amp; Parking</span>
                </div>
                <p style={{ fontSize: "1.1rem", color: "var(--ink-primary)" }}>{address}</p>
                <p className="text-sm text-muted">{STORE_CONFIG.parkingNote}</p>
                <div className="row-wrap">
                  <a
                    href={STORE_CONFIG.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-primary btn-sm"
                  >
                    Google Maps Directions
                  </a>
                  <a
                    href={STORE_CONFIG.appleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-secondary btn-sm"
                  >
                    Apple Maps
                  </a>
                </div>
              </div>

              <div className="card stack-md">
                <div className="row font-semibold">
                  <Clock size={18} color="var(--accent-gold)" aria-hidden="true" />
                  <span>Store Hours (Central Time)</span>
                </div>
                <div className="table-wrap">
                  <table className="table">
                    <tbody>
                      {WEEKLY_HOURS.map((day) => {
                        const isToday = day.dayIndex === status.dayIndex;
                        return (
                          <tr
                            key={day.label}
                            style={
                              isToday
                                ? { background: "var(--accent-gold-tint)", fontWeight: 600 }
                                : undefined
                            }
                          >
                            <td>
                              {day.label} {isToday ? <span className="badge badge-gold" style={{ marginLeft: 6 }}>Today</span> : null}
                            </td>
                            <td style={{ textAlign: "right" }}>{day.display}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="grid-2">
                <a href={STORE_CONFIG.phoneHref} className="card stack-sm">
                  <div className="row font-semibold">
                    <Phone size={17} color="var(--accent-gold)" aria-hidden="true" />
                    <span>Call the Counter</span>
                  </div>
                  <div style={{ fontSize: "1.15rem" }}>{STORE_CONFIG.phoneDisplay}</div>
                </a>
                <a href={STORE_CONFIG.emailHref} className="card stack-sm">
                  <div className="row font-semibold">
                    <Mail size={17} color="var(--accent-gold)" aria-hidden="true" />
                    <span>Email Us</span>
                  </div>
                  <div style={{ fontSize: "1.05rem" }}>{STORE_CONFIG.email}</div>
                </a>
              </div>
            </div>

            <div className="stack-md">
              <div
                style={{
                  borderRadius: "var(--radius-xl)",
                  overflow: "hidden",
                  border: "1px solid var(--border-subtle)",
                  boxShadow: "var(--shadow-sm)",
                  height: 440,
                  background: "var(--bg-tint)",
                }}
              >
                <iframe
                  title="Map showing TRX Hemp Co. at 4518 Walzem Rd, San Antonio, TX 78218"
                  src="https://maps.google.com/maps?q=4518%20Walzem%20Rd,%20San%20Antonio,%20TX%2078218&t=&z=14&ie=UTF8&iwloc=&output=embed"
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
              <div className="card stack-sm">
                <h2 style={{ fontSize: "1.4rem" }}>Order before you drive</h2>
                <p className="text-sm text-muted">
                  Save your bag ahead of time so it is packed and ready at pickup.
                </p>
                <Link href="/menu" className="btn btn-primary btn-block">
                  Browse Live Menu
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
