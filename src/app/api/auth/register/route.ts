import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { registerCustomer } from "@/lib/store";
import {
  CUSTOMER_COOKIE,
  createCustomerSessionToken,
  getCookieOptions,
  sanitizeCustomer,
} from "@/lib/auth";

const registerSchema = z.object({
  name: z.string().min(2).max(80),
  email: z.string().email().max(120),
  phone: z.string().min(7).max(30),
  password: z.string().min(8).max(128),
  birthdayMonth: z.number().int().min(1).max(12).optional(),
  marketingOptIn: z.boolean().optional(),
});

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please check your name, email, phone, and 8+ character password." },
      { status: 400 }
    );
  }
  const { customer, error } = await registerCustomer(parsed.data);
  if (!customer) {
    return NextResponse.json({ error: error || "Registration failed." }, { status: 409 });
  }
  const token = createCustomerSessionToken(customer);
  const res = NextResponse.json({ customer: sanitizeCustomer(customer) }, { status: 201 });
  res.cookies.set(CUSTOMER_COOKIE, token, getCookieOptions());
  return res;
}
