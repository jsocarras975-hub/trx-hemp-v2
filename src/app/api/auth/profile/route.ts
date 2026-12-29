import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCustomerSession, sanitizeCustomer } from "@/lib/auth";
import { updateCustomerProfile } from "@/lib/store";

const patchSchema = z.object({
  marketingOptIn: z.boolean().optional(),
  phone: z.string().min(7).max(30).optional(),
  birthdayMonth: z.number().int().min(1).max(12).optional(),
});

export async function PATCH(req: NextRequest) {
  const session = await getCustomerSession();
  if (!session) {
    return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  }
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid profile update." }, { status: 400 });
  }
  const updated = await updateCustomerProfile(session.sub, parsed.data);
  if (!updated) {
    return NextResponse.json({ error: "Customer not found." }, { status: 404 });
  }
  return NextResponse.json({ customer: sanitizeCustomer(updated) });
}
