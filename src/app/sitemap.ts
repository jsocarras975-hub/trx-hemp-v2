import type { MetadataRoute } from "next";
import { listProducts } from "@/lib/store";
import { CATEGORIES, STORE_CONFIG } from "@/lib/site-config";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await listProducts(false);
  const now = new Date();

  const staticRoutes: Array<{
    path: string;
    changeFrequency: "daily" | "weekly" | "monthly";
    priority: number;
  }> = [
    { path: "", changeFrequency: "daily", priority: 1.0 },
    { path: "/menu", changeFrequency: "daily", priority: 0.9 },
    { path: "/lab-reports", changeFrequency: "weekly", priority: 0.85 },
    { path: "/visit", changeFrequency: "weekly", priority: 0.8 },
    { path: "/rewards", changeFrequency: "weekly", priority: 0.75 },
    { path: "/whats-new", changeFrequency: "weekly", priority: 0.7 },
    { path: "/about", changeFrequency: "monthly", priority: 0.7 },
    { path: "/faq", changeFrequency: "monthly", priority: 0.7 },
    { path: "/privacy", changeFrequency: "monthly", priority: 0.4 },
    { path: "/terms", changeFrequency: "monthly", priority: 0.4 },
    { path: "/returns", changeFrequency: "monthly", priority: 0.4 },
  ];

  const categoryRoutes: MetadataRoute.Sitemap = CATEGORIES.map((c) => ({
    url: `${STORE_CONFIG.url}/menu/category/${c.slug}`,
    lastModified: now,
    changeFrequency: "daily",
    priority: 0.8,
  }));

  const productRoutes: MetadataRoute.Sitemap = products.map((p) => ({
    url: `${STORE_CONFIG.url}/menu/${p.slug}`,
    lastModified: new Date(p.updatedAt),
    changeFrequency: "daily",
    priority: 0.8,
  }));

  return [
    ...staticRoutes.map((r) => ({
      url: `${STORE_CONFIG.url}${r.path}`,
      lastModified: now,
      changeFrequency: r.changeFrequency,
      priority: r.priority,
    })),
    ...categoryRoutes,
    ...productRoutes,
  ];
}
