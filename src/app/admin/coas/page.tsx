import { redirect } from "next/navigation";
import { getStaffSession } from "@/lib/auth";
import { listCOAs } from "@/lib/store";
import { AdminShell } from "@/components/AdminShell";
import { AdminCoasClient } from "@/components/AdminCoasClient";

export const dynamic = "force-dynamic";

export default async function AdminCoasPage() {
  const session = await getStaffSession();
  if (!session) redirect("/admin/login");
  const coas = await listCOAs();

  return (
    <AdminShell staffEmail={session.email}>
      <div className="stack-lg">
        <div>
          <span className="eyebrow">Compliance Library</span>
          <h1 style={{ fontSize: "2.35rem", marginTop: 4 }}>Lab Reports (COAs)</h1>
          <p className="text-sm text-muted">
            Total THC is automatically computed as Δ9-THC + (0.877 × THCA).
          </p>
        </div>
        <AdminCoasClient initialCoas={coas} />
      </div>
    </AdminShell>
  );
}
