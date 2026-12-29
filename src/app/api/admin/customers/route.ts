import { NextResponse } from "next/server";
import { getStaffSession, sanitizeCustomer } from "@/lib/auth";
import { listCustomers } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getStaffSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const customers = await listCustomers();
  return NextResponse.json({ customers: customers.map(sanitizeCustomer) });
}
