import crypto from "crypto";
import { cookies } from "next/headers";
import type { CustomerAccount, CustomerPublic } from "./types";

const CUSTOMER_COOKIE = "trx_customer_session";
const STAFF_COOKIE = "trx_staff_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

function getSessionSecret(): string {
  return (
    process.env.SESSION_SECRET ||
    "trx-hemp-v2-dev-session-secret-change-in-production-78218"
  );
}

export function hashPassword(password: string): { hash: string; salt: string } {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return { hash, salt };
}

export function verifyPassword(
  password: string,
  expectedHash: string,
  salt: string
): boolean {
  const actual = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHash, "hex");
  if (actual.length !== expected.length) return false;
  return crypto.timingSafeEqual(actual, expected);
}

export function sanitizeCustomer(c: CustomerAccount): CustomerPublic {
  return {
    id: c.id,
    name: c.name,
    email: c.email,
    phone: c.phone,
    points: c.points,
    tier: c.tier,
    referralCode: c.referralCode,
    birthdayMonth: c.birthdayMonth,
    marketingOptIn: c.marketingOptIn,
    createdAt: c.createdAt,
  };
}

interface SessionPayload {
  role: "customer" | "staff";
  sub: string;
  email: string;
  name: string;
  exp: number;
}

function signToken(payload: SessionPayload): string {
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url"
  );
  const sig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

function verifyToken(token: string | undefined): SessionPayload | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expectedSig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(encoded)
    .digest("base64url");
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) return null;
  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as SessionPayload;
    if (Date.now() > parsed.exp * 1000) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function getStaffCredentials(): { email: string; password: string } {
  return {
    email: (process.env.ADMIN_EMAIL || "staff@trxhempco.com").toLowerCase(),
    password: process.env.ADMIN_PASSWORD || "TrxAdmin2026!",
  };
}

export function createCustomerSessionToken(customer: CustomerAccount): string {
  return signToken({
    role: "customer",
    sub: customer.id,
    email: customer.email,
    name: customer.name,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  });
}

export function createStaffSessionToken(email: string): string {
  return signToken({
    role: "staff",
    sub: "staff-admin",
    email,
    name: "TRX Counter Staff",
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  });
}

export function getCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: SESSION_TTL_SECONDS,
  };
}

export { CUSTOMER_COOKIE, STAFF_COOKIE };

export async function getCustomerSession(): Promise<SessionPayload | null> {
  const store = await cookies();
  const token = store.get(CUSTOMER_COOKIE)?.value;
  const payload = verifyToken(token);
  if (!payload || payload.role !== "customer") return null;
  return payload;
}

export async function getStaffSession(): Promise<SessionPayload | null> {
  const store = await cookies();
  const token = store.get(STAFF_COOKIE)?.value;
  const payload = verifyToken(token);
  if (!payload || payload.role !== "staff") return null;
  return payload;
}
