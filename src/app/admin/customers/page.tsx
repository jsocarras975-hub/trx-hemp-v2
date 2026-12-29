import { redirect } from "next/navigation";
import { getStaffSession, sanitizeCustomer } from "@/lib/auth";
import { listAnnouncements, listCustomers, listStockAlerts } from "@/lib/store";
import { AdminShell } from "@/components/AdminShell";
import { AdminCustomersClient } from "@/components/AdminCustomersClient";

export const dynamic = "force-dynamic";

export default async function AdminCustomersPage() {
  const session = await getStaffSession();
  if (!session) redirect("/admin/login");

  const [customers, announcements, alerts] = await Promise.all([
    listCustomers(),
    listAnnouncements(false),
    listStockAlerts(),
  ]);

  return (
    <AdminShell staffEmail={session.email}>
      <div className="stack-lg">
        <div>
          <span className="eyebrow">CRM &amp; Storefront Updates</span>
          <h1 style={{ fontSize: "2.35rem", marginTop: 4 }}>Loyalty, Announcements &amp; Alerts</h1>
        </div>
        <AdminCustomersClient
          initialCustomers={customers.map(sanitizeCustomer)}
          initialAnnouncements={announcements}
          initialAlerts={alerts}
        />
      </div>
    </AdminShell>
  );
}
