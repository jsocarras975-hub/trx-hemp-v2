import { NextResponse } from "next/server";
import { getSyncedMenu } from "@/lib/pos-adapter";
import { CATEGORIES } from "@/lib/site-config";

export const dynamic = "force-dynamic";

export async function GET() {
  const synced = await getSyncedMenu();
  return NextResponse.json(
    {
      source: synced.source,
      syncedAt: synced.syncedAt,
      warning: synced.warning ?? null,
      categories: CATEGORIES.map((c) => ({ slug: c.slug, label: c.label })),
      items: synced.items,
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
