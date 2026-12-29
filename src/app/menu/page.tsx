import { Suspense } from "react";
import { getSyncedMenu } from "@/lib/pos-adapter";
import { buildMetadata, buildMenuItemListJsonLd, buildBreadcrumbJsonLd } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import { MenuBrowser } from "@/components/MenuBrowser";
import { ProductCard } from "@/components/ProductCard";

export const dynamic = "force-dynamic";

export const metadata = buildMetadata({
  title: "Live Pickup Menu",
  description:
    "Browse live in-stock hemp edibles, sparkling drinks, botanical hemp, and accessories at TRX Hemp Co. in San Antonio. Transparent prices, batch COAs, and guest pickup.",
  path: "/menu",
  image: "/images/prod-drinks.jpg",
});

export default async function MenuPage() {
  const menu = await getSyncedMenu();

  return (
    <>
      <JsonLd data={buildMenuItemListJsonLd(menu.items)} />
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Menu", path: "/menu" },
        ])}
      />

      <div className="page-header">
        <div className="container">
          <span className="eyebrow">
            {menu.inStockCount} of {menu.items.length} products in stock · Updated{" "}
            {menu.source === "live-pos" ? "from POS" : "at the counter"}
          </span>
          <h1 className="mt-1">Live Pickup Menu</h1>
          <p>
            Every consumable carries a linked ISO/IEC 17025 Certificate of Analysis.
            Reserve online with zero card charge and pay at 4518 Walzem Rd with cash or card (21+ ID required).
          </p>
        </div>
      </div>

      <section className="section-tight">
        <div className="container">
          <Suspense
            fallback={
              <div className="grid-3">
                {menu.items.map((p) => (
                  <ProductCard key={p.id} product={p} headingTag="h2" />
                ))}
              </div>
            }
          >
            <MenuBrowser products={menu.items} initialCategory="all" />
          </Suspense>
        </div>
      </section>
    </>
  );
}
