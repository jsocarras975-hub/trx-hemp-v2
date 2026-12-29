import Link from "next/link";
import { Award, Gift, QrCode, Users } from "lucide-react";
import { CATEGORIES, TIER_RULES } from "@/lib/site-config";
import { buildBreadcrumbJsonLd, buildMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";

export const metadata = buildMetadata({
  title: "TRX Rewards Program",
  description:
    "Earn 1 point per $1 spent on picked-up orders at TRX Hemp Co. in San Antonio. Unlock Bronze, Silver, and Gold perks, birthday rewards, and referral bonuses. Adults 21+.",
  path: "/rewards",
});

export default function RewardsPage() {
  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Rewards", path: "/rewards" },
        ])}
      />

      <div className="page-header">
        <div className="container">
          <span className="eyebrow">Unified Member Wallet · Adults 21+</span>
          <h1 className="mt-1">TRX Rewards.</h1>
          <p>
            One loyalty wallet directly inside trxhempco.com — no separate
            domains to juggle. Points are added automatically when staff mark
            your pickup order completed at 4518 Walzem Rd.
          </p>
          <div className="row-wrap mt-3">
            <Link href="/account/register" className="btn btn-primary">
              Create Free Account (+25 pts)
            </Link>
            <Link href="/account" className="btn btn-secondary">
              Open Member Wallet
            </Link>
          </div>
        </div>
      </div>

      <section className="section-tight">
        <div className="container stack-lg">
          {/* Real SSR metrics — zero animated 0 counters */}
          <div className="grid-4">
            <div className="card stack-sm">
              <div className="kpi-value">1 pt / $1</div>
              <div className="text-sm text-muted">Earned on every picked-up order</div>
            </div>
            <div className="card stack-sm">
              <div className="kpi-value">3 Tiers</div>
              <div className="text-sm text-muted">Bronze, Silver, and Gold perks</div>
            </div>
            <div className="card stack-sm">
              <div className="kpi-value">{CATEGORIES.length} Depts</div>
              <div className="text-sm text-muted">Eligible across the entire counter</div>
            </div>
            <div className="card stack-sm">
              <div className="kpi-value">21+</div>
              <div className="text-sm text-muted">Free membership with valid ID</div>
            </div>
          </div>

          <div className="grid-3">
            {TIER_RULES.map((tier) => (
              <article
                key={tier.tier}
                className="card stack-md"
                style={
                  tier.tier === "Gold"
                    ? { borderColor: "var(--accent-gold-soft)", background: "var(--accent-gold-tint)" }
                    : undefined
                }
              >
                <div className="row-between">
                  <h2 style={{ fontSize: "1.8rem" }}>{tier.tier}</h2>
                  <span className="badge badge-navy">{tier.multiplier}</span>
                </div>
                <div className="text-sm font-semibold text-muted">
                  {tier.maxPoints === null
                    ? `${tier.minPoints}+ points`
                    : `${tier.minPoints} – ${tier.maxPoints} points`}
                </div>
                <ul style={{ margin: 0, paddingLeft: 18, display: "flex", flexDirection: "column", gap: 8 }}>
                  {tier.perks.map((perk) => (
                    <li key={perk} className="text-sm" style={{ color: "var(--ink-secondary)" }}>
                      {perk}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>

          <div className="grid-3">
            <div className="card stack-sm">
              <Award size={22} color="var(--accent-gold)" aria-hidden="true" />
              <h3 style={{ fontSize: "1.35rem" }}>Automatic Pickup Points</h3>
              <p className="text-sm text-muted">
                Sign in before placing a pickup reservation. Once you pay in store
                and staff mark the order picked up, points post straight to your wallet.
              </p>
            </div>
            <div className="card stack-sm">
              <QrCode size={22} color="var(--accent-gold)" aria-hidden="true" />
              <h3 style={{ fontSize: "1.35rem" }}>QR Counter Check-In</h3>
              <p className="text-sm text-muted">
                Walking in without an online order? Open your wallet and let our
                counter scan your personal QR code to credit in-store visits.
              </p>
            </div>
            <div className="card stack-sm">
              <Users size={22} color="var(--accent-gold)" aria-hidden="true" />
              <h3 style={{ fontSize: "1.35rem" }}>Refer a Friend (21+)</h3>
              <p className="text-sm text-muted">
                Share your personal referral code. When a friend 21+ picks up
                their first order, staff apply a complimentary TRX accessory.
              </p>
            </div>
          </div>

          <div className="card row-between" style={{ background: "var(--bg-tint)" }}>
            <div className="row" style={{ gap: 12 }}>
              <Gift size={24} color="var(--accent-gold)" aria-hidden="true" />
              <div>
                <div className="font-semibold">Birthday Reward Included</div>
                <div className="text-sm text-muted">
                  Set your birth month inside your account wallet and redeem in store on Walzem Road with valid 21+ photo ID.
                </div>
              </div>
            </div>
            <Link href="/account/register" className="btn btn-primary btn-sm">
              Join Free
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
