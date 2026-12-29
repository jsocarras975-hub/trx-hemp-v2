import { NextRequest, NextResponse } from "next/server";
import { getStaffSession } from "@/lib/auth";
import { listOrders } from "@/lib/store";
import type { OrderStatus } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const session = await getStaffSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const status = req.nextUrl.searchParams.get("status") as OrderStatus | null;
  const orders = await listOrders(status || undefined);
  return NextResponse.json({ orders }, { headers: { "Cache-Control": "no-store" } });
}
