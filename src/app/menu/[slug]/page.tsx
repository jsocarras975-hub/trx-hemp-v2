import Link from "next/link";
import { notFound } from "next/navigation";
import { getCOAByBatch, getProductBySlug, listProducts } from "@/lib/store";
import { getCategoryMeta } from "@/lib/site-config";
import { buildBreadcrumbJsonLd, buildMetadata, buildProductJsonLd } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import { ProductDetailClient } from "@/components/ProductDetailClient";
import { ProductCard } from "@/components/ProductCard";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) {
    return buildMetadata({
      title: "Product Not Found",
      description: "Browse the live TRX Hemp Co. menu.",
      path: `/menu/${slug}`,
      noindex: true,
    });
  }
  return buildMetadata({
    title: product.name,
    description: `${product.shortTagline}. ${product.description.slice(0, 120)} Available for pickup at 4518 Walzem Rd, San Antonio.`,
    path: `/menu/${product.slug}`,
    image: product.image,
  });
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const [coa, allProducts] = await Promise.all([
    product.coaBatchId ? getCOAByBatch(product.coaBatchId) : Promise.resolve(null),
    listProducts(false),
  ]);

  const catMeta = getCategoryMeta(product.category);
  const related = allProducts
    .filter(
      (p) =>
        p.id !== product.id &&
        p.variants.some((v) => v.stockQty > 0) &&
        (p.category === product.category || p.featured)
    )
    .slice(0, 3);

  return (
    <>
      <JsonLd data={buildProductJsonLd(product, coa)} />
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Menu", path: "/menu" },
          {
            name: catMeta?.label ?? product.category,
            path: `/menu/category/${product.category}`,
          },
          { name: product.name, path: `/menu/${product.slug}` },
        ])}
      />

      <section className="section-tight">
        <div className="container">
          <nav className="breadcrumbs" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span>/</span>
            <Link href="/menu">Menu</Link>
            <span>/</span>
            <Link href={`/menu/category/${product.category}`}>
              {catMeta?.label ?? product.category}
            </Link>
            <span>/</span>
            <span>{product.name}</span>
          </nav>

          <ProductDetailClient product={product} coa={coa} />
        </div>
      </section>

      {related.length > 0 ? (
        <section className="section section-tint">
          <div className="container">
            <div className="section-head section-head-row">
              <h2>Also on the shelf</h2>
              <Link href="/menu" className="btn btn-secondary btn-sm">
                Full menu
              </Link>
            </div>
            <div className="grid-3">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} headingTag="h3" />
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </>
  );
}
