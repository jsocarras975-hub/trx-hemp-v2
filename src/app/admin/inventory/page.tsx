import { redirect } from "next/navigation";
import { getStaffSession } from "@/lib/auth";
import { listProducts } from "@/lib/store";
import { AdminShell } from "@/components/AdminShell";
import { AdminInventoryClient } from "@/components/AdminInventoryClient";

export const dynamic = "force-dynamic";

export default async function AdminInventoryPage() {
  const session = await getStaffSession();
  if (!session) redirect("/admin/login");
  const products = await listProducts(true);

  return (
    <AdminShell staffEmail={session.email}>
      <div className="stack-lg">
        <div>
          <span className="eyebrow">Live Menu Control</span>
          <h1 style={{ fontSize: "2.35rem", marginTop: 4 }}>Inventory &amp; Pricing</h1>
          <p className="text-sm text-muted">
            Edits update the public /menu, /api/menu, and Product Detail Pages immediately.
          </p>
        </div>
        <AdminInventoryClient initialProducts={products} />
      </div>
    </AdminShell>
  );
}
