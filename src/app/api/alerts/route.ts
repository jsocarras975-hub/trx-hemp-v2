import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { addStockAlert } from "@/lib/store";

const alertSchema = z.object({
  alertType: z.enum(["restock", "new-drop"]),
  contact: z.string().min(5).max(120),
  channel: z.enum(["email", "sms"]),
  productId: z.string().optional(),
  productName: z.string().optional(),
  variantLabel: z.string().optional(),
  ageConfirmed: z.literal(true),
});

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }
  const parsed = alertSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please provide a valid email or phone number and confirm 21+." },
      { status: 400 }
    );
  }
  const alert = await addStockAlert(parsed.data);
  return NextResponse.json({ alert }, { status: 201 });
}
