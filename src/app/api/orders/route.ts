import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCustomerSession } from "@/lib/auth";
import { createOrder, listOrdersByCustomer } from "@/lib/store";

export const dynamic = "force-dynamic";

const createOrderSchema = z.object({
  guestName: z.string().min(2).max(100),
  guestPhone: z.string().min(7).max(30),
  guestEmail: z.string().email().optional(),
  pickupWindow: z.string().min(3).max(80),
  driveMinutes: z.number().int().min(1).max(180).optional(),
  giftRecipient: z.string().max(100).optional(),
  notes: z.string().max(500).optional(),
  referralCode: z.string().max(40).optional(),
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        variantId: z.string().min(1),
        quantity: z.number().int().min(1).max(50),
      })
    )
    .min(1)
    .max(30),
});

export async function GET() {
  const session = await getCustomerSession();
  if (!session) {
    return NextResponse.json({ error: "Sign in to view order history." }, { status: 401 });
  }
  const orders = await listOrdersByCustomer(session.sub);
  return NextResponse.json({ orders }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  const parsed = createOrderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please check your name, mobile number, pickup window, and bag items." },
      { status: 400 }
    );
  }
  const session = await getCustomerSession();
  const { order, error } = await createOrder({
    ...parsed.data,
    customerId: session?.sub,
  });
  if (!order) {
    return NextResponse.json({ error: error || "Could not create order." }, { status: 409 });
  }
  return NextResponse.json({ order }, { status: 201 });
}
