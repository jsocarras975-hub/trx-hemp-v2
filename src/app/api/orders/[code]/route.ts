import { NextResponse } from "next/server";
import { getOrderByCode } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  context: { params: Promise<{ code: string }> }
) {
  const { code } = await context.params;
  const order = await getOrderByCode(code);
  if (!order) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }
  // Return sanitized order status (omit full personal email/phone on public code lookup)
  return NextResponse.json(
    {
      order: {
        ...order,
        guestEmail: undefined,
        guestPhone: order.guestPhone.replace(/\d(?=(?:\D*\d){4})/g, "•"),
      },
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
