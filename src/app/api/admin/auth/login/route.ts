import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  STAFF_COOKIE,
  createStaffSessionToken,
  getCookieOptions,
  getStaffCredentials,
} from "@/lib/auth";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Enter valid staff credentials." }, { status: 400 });
  }
  const expected = getStaffCredentials();
  const emailOk = safeEqual(parsed.data.email.trim().toLowerCase(), expected.email);
  const passOk = safeEqual(parsed.data.password, expected.password);

  if (!emailOk || !passOk) {
    return NextResponse.json({ error: "Invalid staff email or password." }, { status: 401 });
  }
  const token = createStaffSessionToken(expected.email);
  const res = NextResponse.json({ ok: true, email: expected.email });
  res.cookies.set(STAFF_COOKIE, token, getCookieOptions());
  return res;
}
