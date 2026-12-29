import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getStaffSession } from "@/lib/auth";
import { deleteProduct, deriveStockStatus, updateProduct } from "@/lib/store";

const patchSchema = z.object({
  name: z.string().min(2).max(120).optional(),
  brand: z.string().min(1).max(80).optional(),
  category: z.enum(["edibles", "drinks", "botanical-hemp", "accessories"]).optional(),
  shortTagline: z.string().max(160).optional(),
  description: z.string().max(1200).optional(),
  potencySummary: z.string().max(120).optional(),
  coaBatchId: z.string().max(60).optional(),
  featured: z.boolean().optional(),
  newDrop: z.boolean().optional(),
  active: z.boolean().optional(),
  variants: z
    .array(
      z.object({
        id: z.string().min(1),
        label: z.string().min(1),
        sku: z.string().min(1),
        priceCents: z.number().int().min(0),
        stockQty: z.number().int().min(0),
        stockStatus: z.enum(["in", "low", "out"]).optional(),
      })
    )
    .optional(),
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
    return NextResponse.json({ error: "Invalid update payload." }, { status: 400 });
  }
  const patch = {
    ...parsed.data,
    variants: parsed.data.variants?.map((v) => ({
      ...v,
      stockStatus: deriveStockStatus(v.stockQty),
    })),
  };
  const updated = await updateProduct(id, patch);
  if (!updated) return NextResponse.json({ error: "Product not found." }, { status: 404 });
  return NextResponse.json({ product: updated });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getStaffSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await context.params;
  const ok = await deleteProduct(id);
  if (!ok) return NextResponse.json({ error: "Product not found." }, { status: 404 });
  return NextResponse.json({ ok: true });
}
