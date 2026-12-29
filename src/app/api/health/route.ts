import { NextResponse } from "next/server";
import { getSyncedMenu } from "@/lib/pos-adapter";
import { getDashboardStats } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const [menu, stats] = await Promise.all([getSyncedMenu(), getDashboardStats()]);
  return NextResponse.json(
    {
      status: stats.zeroStockCategories.length === 0 ? "ok" : "degraded",
      source: menu.source,
      warning: menu.warning ?? null,
      inStockProducts: menu.inStockCount,
      totalProducts: stats.totalProducts,
      inStockVariants: stats.inStockVariants,
      zeroStockCategories: stats.zeroStockCategories,
      activeOrders: stats.activeOrdersCount,
      timestamp: new Date().toISOString(),
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
