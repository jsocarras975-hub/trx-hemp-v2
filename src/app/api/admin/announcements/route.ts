import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getStaffSession } from "@/lib/auth";
import { listAnnouncements, upsertAnnouncement } from "@/lib/store";

export const dynamic = "force-dynamic";

const annSchema = z.object({
  id: z.string().optional(),
  badge: z.string().min(1).max(40),
  title: z.string().min(3).max(120),
  body: z.string().min(4).max(500),
  ctaLabel: z.string().min(2).max(50),
  ctaHref: z.string().min(1).max(160),
  categorySlug: z.enum(["edibles", "drinks", "botanical-hemp", "accessories"]).optional(),
  active: z.boolean().default(true),
  publishedAt: z.string().default(() => new Date().toISOString().slice(0, 10)),
});

export async function GET() {
  const session = await getStaffSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const announcements = await listAnnouncements(false);
  return NextResponse.json({ announcements });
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
  const parsed = annSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid announcement fields." }, { status: 400 });
  }
  const saved = await upsertAnnouncement(parsed.data);
  return NextResponse.json({ announcement: saved }, { status: 201 });
}
