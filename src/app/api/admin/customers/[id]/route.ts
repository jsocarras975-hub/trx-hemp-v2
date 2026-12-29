import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getStaffSession, sanitizeCustomer } from "@/lib/auth";
import { adjustCustomerPoints } from "@/lib/store";

const patchSchema = z.object({
  delta: z.number().int().min(-5000).max(5000),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getStaffSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await context.params;
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Enter a whole-number point adjustment." }, { status: 400 });
  }
  const updated = await adjustCustomerPoints(id, parsed.data.delta);
  if (!updated) return NextResponse.json({ error: "Customer not found." }, { status: 404 });
  return NextResponse.json({ customer: sanitizeCustomer(updated) });
}
