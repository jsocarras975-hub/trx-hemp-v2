import { redirect } from "next/navigation";
import { getStaffSession } from "@/lib/auth";
import { listOrders } from "@/lib/store";
import { AdminShell } from "@/components/AdminShell";
import { AdminOrdersClient } from "@/components/AdminOrdersClient";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage() {
  const session = await getStaffSession();
  if (!session) redirect("/admin/login");
  const orders = await listOrders();

  return (
    <AdminShell staffEmail={session.email}>
      <div className="stack-lg">
        <div>
          <span className="eyebrow">Fulfillment Queue</span>
          <h1 style={{ fontSize: "2.35rem", marginTop: 4 }}>Pickup Orders</h1>
          <p className="text-sm text-muted">
            Always verify valid 21+ government photo ID before releasing any bag. Marking an order Picked Up awards loyalty points automatically to signed-in accounts.
          </p>
        </div>
        <AdminOrdersClient initialOrders={orders} />
      </div>
    </AdminShell>
  );
}
