import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getSyncedMenu } from "@/lib/pos-adapter";
import { CATEGORIES, getCategoryMeta } from "@/lib/site-config";
import { buildBreadcrumbJsonLd, buildMenuItemListJsonLd, buildMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import { MenuBrowser } from "@/components/MenuBrowser";
import { ProductCard } from "@/components/ProductCard";
import type { CategorySlug } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  const meta = getCategoryMeta(category);
  if (!meta) {
    return buildMetadata({
      title: "Category Not Found",
      description: "Browse the live TRX Hemp Co. San Antonio menu.",
      path: `/menu/category/${category}`,
      noindex: true,
    });
  }
  return buildMetadata({
    title: `${meta.label} in San Antonio`,
    description: `${meta.description} Available for in-store pickup at 4518 Walzem Rd (21+ ID required).`,
    path: `/menu/category/${meta.slug}`,
    image: meta.image,
  });
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  const meta = getCategoryMeta(category);
  if (!meta) notFound();

  const menu = await getSyncedMenu();
  const catProducts = menu.items.filter((p) => p.category === (meta.slug as CategorySlug));

  return (
    <>
      <JsonLd data={buildMenuItemListJsonLd(catProducts)} />
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Menu", path: "/menu" },
          { name: meta.label, path: `/menu/category/${meta.slug}` },
        ])}
      />

      <div className="page-header">
        <div className="container">
          <nav className="breadcrumbs" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span>/</span>
            <Link href="/menu">Menu</Link>
            <span>/</span>
            <span>{meta.label}</span>
          </nav>
          <span className="eyebrow">{catProducts.length} curated items</span>
          <h1 className="mt-1">{meta.label}</h1>
          <p>{meta.description}</p>
          <div className="row-wrap mt-3">
            {CATEGORIES.map((c) => (
              <Link
                key={c.slug}
                href={`/menu/category/${c.slug}`}
                className={`filter-pill${c.slug === meta.slug ? " filter-pill-active" : ""}`}
              >
                {c.shortLabel}
              </Link>
            ))}
          </div>
        </div>
      </div>

      <section className="section-tight">
        <div className="container">
          <Suspense
            fallback={
              <div className="grid-3">
                {catProducts.map((p) => (
                  <ProductCard key={p.id} product={p} headingTag="h2" />
                ))}
              </div>
            }
          >
            <MenuBrowser products={menu.items} initialCategory={meta.slug} />
          </Suspense>
        </div>
      </section>
    </>
  );
}
