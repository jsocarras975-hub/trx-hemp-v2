import { NextResponse } from "next/server";
import { listCOAs } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const coas = await listCOAs();
  return NextResponse.json(
    { count: coas.length, reports: coas },
    { headers: { "Cache-Control": "no-store" } }
  );
}
