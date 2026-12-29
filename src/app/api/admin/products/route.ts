import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getStaffSession } from "@/lib/auth";
import { createProduct, listProducts } from "@/lib/store";

export const dynamic = "force-dynamic";

const variantSchema = z.object({
  id: z.string().optional(),
  label: z.string().min(1).max(80),
  sku: z.string().min(1).max(40),
  priceCents: z.number().int().min(0).max(500000),
  stockQty: z.number().int().min(0).max(10000),
  stockStatus: z.enum(["in", "low", "out"]).optional(),
});

const productSchema = z.object({
  name: z.string().min(2).max(120),
  brand: z.string().min(1).max(80),
  category: z.enum(["edibles", "drinks", "botanical-hemp", "accessories"]),
  image: z.string().min(1).default("/images/prod-gummies.jpg"),
  shortTagline: z.string().min(2).max(160),
  description: z.string().min(4).max(1200),
  potencySummary: z.string().min(1).max(120),
  potencyTier: z.enum(["zero-thc", "low-dose", "standard", "high-potency", "non-consumable"]),
  effects: z.array(z.enum(["Relax", "Mellow", "Active", "Social", "Sleep", "Everyday", "Craft"])).default([]),
  ingredients: z.string().max(600).default(""),
  servingNotes: z.string().max(400).optional(),
  coaBatchId: z.string().max(60).optional(),
  featured: z.boolean().default(false),
  newDrop: z.boolean().default(false),
  active: z.boolean().default(true),
  variants: z.array(variantSchema).min(1),
});

export async function GET() {
  const session = await getStaffSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const products = await listProducts(true);
  return NextResponse.json({ products }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(req: NextRequest) {
  const session = await getStaffSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }
  const parsed = productSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid product fields.", details: parsed.error.flatten() }, { status: 400 });
  }
  const created = await createProduct({
    ...parsed.data,
    variants: parsed.data.variants.map((v, i) => ({
      id: v.id || `var_new_${Date.now()}_${i}`,
      label: v.label,
      sku: v.sku,
      priceCents: v.priceCents,
      stockQty: v.stockQty,
      stockStatus: v.stockStatus ?? (v.stockQty <= 0 ? "out" : v.stockQty <= 4 ? "low" : "in"),
    })),
  });
  return NextResponse.json({ product: created }, { status: 201 });
}
