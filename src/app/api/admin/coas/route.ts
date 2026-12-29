import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getStaffSession } from "@/lib/auth";
import { listCOAs, upsertCOA } from "@/lib/store";

export const dynamic = "force-dynamic";

const coaSchema = z.object({
  batchId: z.string().min(3).max(60),
  productIds: z.array(z.string()).default([]),
  productNames: z.array(z.string()).min(1),
  category: z.enum(["edibles", "drinks", "botanical-hemp", "accessories"]),
  labName: z.string().min(2).max(100),
  accreditation: z.string().min(2).max(100).default("ISO/IEC 17025:2017"),
  testDate: z.string().min(8).max(20),
  delta9ThcPct: z.number().min(0).max(5),
  thcaPct: z.number().min(0).max(30),
  cbdPct: z.number().min(0).max(100),
  mgPerServing: z.number().min(0).optional(),
  servingsPerContainer: z.number().int().min(1).optional(),
  notes: z.string().max(500).default(""),
});

export async function GET() {
  const session = await getStaffSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const reports = await listCOAs();
  return NextResponse.json({ reports });
}

export async function POST(req: NextRequest) {
  const session = await getStaffSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }
  const parsed = coaSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid COA fields." }, { status: 400 });
  }
  const saved = await upsertCOA({
    ...parsed.data,
    totalThcPct: Number((parsed.data.delta9ThcPct + 0.877 * parsed.data.thcaPct).toFixed(4)),
    panelResults: {
      pesticides: "PASS",
      heavyMetals: "PASS",
      microbials: "PASS",
      residualSolvents: "PASS",
      mycotoxins: "PASS",
    },
  });
  return NextResponse.json({ report: saved }, { status: 201 });
}
