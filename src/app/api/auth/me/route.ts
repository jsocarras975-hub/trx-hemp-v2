import { NextResponse } from "next/server";
import { getCustomerSession, sanitizeCustomer } from "@/lib/auth";
import { getCustomerById } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getCustomerSession();
  if (!session) {
    // Always return HTTP 200 to prevent 401 browser console error noise
    return NextResponse.json(
      { authenticated: false, customer: null },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  }
  const customer = await getCustomerById(session.sub);
  if (!customer) {
    return NextResponse.json(
      { authenticated: false, customer: null },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  }
  return NextResponse.json(
    { authenticated: true, customer: sanitizeCustomer(customer) },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}
