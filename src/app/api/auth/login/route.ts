import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { authenticateCustomer } from "@/lib/store";
import {
  CUSTOMER_COOKIE,
  createCustomerSessionToken,
  getCookieOptions,
  sanitizeCustomer,
} from "@/lib/auth";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Enter a valid email and password." }, { status: 400 });
  }
  const customer = await authenticateCustomer(parsed.data.email, parsed.data.password);
  if (!customer) {
    return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
  }
  const token = createCustomerSessionToken(customer);
  const res = NextResponse.json({ customer: sanitizeCustomer(customer) });
  res.cookies.set(CUSTOMER_COOKIE, token, getCookieOptions());
  return res;
}
