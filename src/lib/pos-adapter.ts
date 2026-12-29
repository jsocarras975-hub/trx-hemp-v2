import { listProducts, deriveStockStatus } from "./store";
import type { Product } from "./types";

export interface MenuSyncResult {
  source: "local" | "live-pos";
  syncedAt: string;
  items: Product[];
  inStockCount: number;
  warning?: string;
}

interface ExternalPosStockItem {
  sku?: string;
  stockQty?: number;
  priceCents?: number;
}

/**
 * Queries the external POS endpoint when TRX_POS_API_URL is configured.
 * Uses a short 3s timeout and seamlessly falls back to the local store if
 * unreachable or if external inventory returns zero across every SKU.
 */
export async function getSyncedMenu(): Promise<MenuSyncResult> {
  const localProducts = await listProducts(false);
  const posUrl = process.env.TRX_POS_API_URL?.trim();

  if (!posUrl) {
    const inStockCount = localProducts.filter((p) =>
      p.variants.some((v) => v.stockQty > 0)
    ).length;
    return {
      source: "local",
      syncedAt: new Date().toISOString(),
      items: localProducts,
      inStockCount,
    };
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3000);
    const headers: HeadersInit = {};
    if (process.env.TRX_POS_API_KEY) {
      headers["Authorization"] = `Bearer ${process.env.TRX_POS_API_KEY}`;
    }
    const res = await fetch(posUrl, {
      headers,
      signal: controller.signal,
      cache: "no-store",
    });
    clearTimeout(timer);

    if (!res.ok) {
      throw new Error(`POS responded with HTTP ${res.status}`);
    }

    const payload = (await res.json()) as { items?: ExternalPosStockItem[] };
    const stockMap = new Map<string, ExternalPosStockItem>();
    for (const row of payload.items ?? []) {
      if (row.sku) stockMap.set(row.sku.toUpperCase(), row);
    }

    const merged = localProducts.map((product) => ({
      ...product,
      variants: product.variants.map((v) => {
        const remote = stockMap.get(v.sku.toUpperCase());
        if (!remote) return v;
        const qty =
          typeof remote.stockQty === "number" ? Math.max(0, remote.stockQty) : v.stockQty;
        const priceCents =
          typeof remote.priceCents === "number" && remote.priceCents >= 0
            ? remote.priceCents
            : v.priceCents;
        return {
          ...v,
          stockQty: qty,
          stockStatus: deriveStockStatus(qty),
          priceCents,
        };
      }),
    }));

    const inStockCount = merged.filter((p) =>
      p.variants.some((v) => v.stockQty > 0)
    ).length;

    if (inStockCount === 0 && localProducts.some((p) => p.variants.some((v) => v.stockQty > 0))) {
      return {
        source: "local",
        syncedAt: new Date().toISOString(),
        items: localProducts,
        inStockCount: localProducts.filter((p) =>
          p.variants.some((v) => v.stockQty > 0)
        ).length,
        warning:
          "External POS returned 0 in-stock SKUs. Kept local catalog active to prevent accidental storefront outage.",
      };
    }

    return {
      source: "live-pos",
      syncedAt: new Date().toISOString(),
      items: merged,
      inStockCount,
    };
  } catch (err) {
    const inStockCount = localProducts.filter((p) =>
      p.variants.some((v) => v.stockQty > 0)
    ).length;
    return {
      source: "local",
      syncedAt: new Date().toISOString(),
      items: localProducts,
      inStockCount,
      warning:
        err instanceof Error
          ? `POS sync unavailable (${err.message}). Serving verified local catalog.`
          : "POS sync unavailable. Serving verified local catalog.",
    };
  }
}
