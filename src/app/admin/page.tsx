import Link from "next/link";
import { redirect } from "next/navigation";
import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { getStaffSession } from "@/lib/auth";
import { getDashboardStats } from "@/lib/store";
import { getSyncedMenu } from "@/lib/pos-adapter";
import { formatMoney } from "@/lib/site-config";
import { AdminShell } from "@/components/AdminShell";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const session = await getStaffSession();
  if (!session) redirect("/admin/login");

  const [stats, sync] = await Promise.all([getDashboardStats(), getSyncedMenu()]);

  return (
    <AdminShell staffEmail={session.email}>
      <div className="stack-lg">
        <div className="row-between">
          <div>
            <span className="eyebrow">Operations Dashboard</span>
            <h1 style={{ fontSize: "2.4rem", marginTop: 4 }}>Counter Overview</h1>
          </div>
          <span className={sync.source === "live-pos" ? "badge badge-in" : "badge badge-neutral"}>
            {sync.source === "live-pos" ? "External POS Connected" : "Storefront DB Active"}
          </span>
        </div>

        {stats.zeroStockCategories.length > 0 ? (
          <div className="notice notice-error row" role="alert">
            <AlertTriangle size={20} />
            <span>
              <strong>Zero-stock alert:</strong> No in-stock SKUs found in{" "}
              {stats.zeroStockCategories.join(", ")}. Restock immediately in Inventory.
            </span>
          </div>
        ) : sync.warning ? (
          <div className="notice notice-warn row">
            <AlertTriangle size={18} />
            <span>{sync.warning}</span>
          </div>
        ) : (
          <div className="notice notice-success row">
            <CheckCircle2 size={18} />
            <span>
              All 4 departments have live in-stock inventory ({stats.inStockVariants}/{stats.totalVariants} SKUs active).
            </span>
          </div>
        )}

        <div className="grid-4">
          <div className="card stack-sm">
            <div className="text-xs text-muted" style={{ textTransform: "uppercase", letterSpacing: "0.08em" }}>
              Active Pickup Queue
            </div>
            <div className="kpi-value">{stats.activeOrdersCount}</div>
            <div className="text-xs text-muted">{stats.readyOrdersCount} ready for counter</div>
          </div>
          <div className="card stack-sm">
            <div className="text-xs text-muted" style={{ textTransform: "uppercase", letterSpacing: "0.08em" }}>
              In-Stock SKUs
            </div>
            <div className="kpi-value">
              {stats.inStockVariants}/{stats.totalVariants}
            </div>
            <div className="text-xs text-muted">
              {stats.lowStockCount} low · {stats.outOfStockCount} out
            </div>
          </div>
          <div className="card stack-sm">
            <div className="text-xs text-muted" style={{ textTransform: "uppercase", letterSpacing: "0.08em" }}>
              Loyalty Members
            </div>
            <div className="kpi-value">{stats.totalCustomers}</div>
            <div className="text-xs text-muted">{stats.totalAlerts} alert subscribers</div>
          </div>
          <div className="card stack-sm">
            <div className="text-xs text-muted" style={{ textTransform: "uppercase", letterSpacing: "0.08em" }}>
              Published COAs
            </div>
            <div className="kpi-value">{stats.totalCoas}</div>
            <div className="text-xs text-muted">ISO/IEC 17025 batches</div>
          </div>
        </div>

        <div className="split-layout">
          <div className="card stack-md">
            <div className="row-between">
              <h2 style={{ fontSize: "1.55rem" }}>Recent Pickup Orders</h2>
              <Link href="/admin/orders" className="btn btn-secondary btn-sm">
                Manage queue
              </Link>
            </div>
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Code</th>
                    <th>Guest</th>
                    <th>Window</th>
                    <th>Est. Total</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.recentOrders.map((o) => (
                    <tr key={o.orderCode}>
                      <td className="font-semibold">{o.orderCode}</td>
                      <td>{o.guestName}</td>
                      <td className="text-sm text-muted">{o.pickupWindow}</td>
                      <td>{formatMoney(o.estimatedTotalCents)}</td>
                      <td>
                        <span
                          className={
                            o.status === "ready" || o.status === "picked_up"
                              ? "badge badge-in"
                              : o.status === "cancelled"
                              ? "badge badge-out"
                              : "badge badge-gold"
                          }
                        >
                          {o.status.replace("_", " ")}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="card stack-md">
            <div className="row-between">
              <h2 style={{ fontSize: "1.55rem" }}>Low &amp; Out Stock</h2>
              <Link href="/admin/inventory" className="btn btn-secondary btn-sm">
                Restock
              </Link>
            </div>
            {stats.lowStockItems.length === 0 ? (
              <p className="text-sm text-muted">Every SKU is comfortably stocked.</p>
            ) : (
              <div className="stack-sm">
                {stats.lowStockItems.map((it) => (
                  <div
                    key={`${it.productId}-${it.variantLabel}`}
                    className="row-between"
                    style={{ padding: "10px 0", borderBottom: "1px solid var(--border-subtle)" }}
                  >
                    <div>
                      <div className="font-semibold text-sm">{it.productName}</div>
                      <div className="text-xs text-muted">{it.variantLabel}</div>
                    </div>
                    <span className={it.stockQty <= 0 ? "badge badge-out" : "badge badge-low"}>
                      {it.stockQty <= 0 ? "OUT" : `${it.stockQty} left`}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
