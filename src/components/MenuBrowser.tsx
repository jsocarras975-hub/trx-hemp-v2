"use client";

import React, { useMemo, useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal } from "lucide-react";
import type { CategorySlug, EffectTag, PotencyTier, Product } from "@/lib/types";
import { CATEGORIES } from "@/lib/site-config";
import { ProductCard } from "./ProductCard";

const EFFECTS: EffectTag[] = ["Relax", "Mellow", "Active", "Social", "Sleep", "Craft", "Everyday"];
const POTENCY_OPTIONS: Array<{ value: PotencyTier | "all"; label: string }> = [
  { value: "all", label: "All strengths" },
  { value: "zero-thc", label: "Zero-THC / CBD" },
  { value: "low-dose", label: "Low-Dose (2.5–10 mg)" },
  { value: "standard", label: "Standard (10 mg)" },
  { value: "high-potency", label: "High-Strength (15 mg+)" },
  { value: "non-consumable", label: "Accessories" },
];

type SortOption = "stock" | "price-asc" | "price-desc" | "alpha";

export function MenuBrowser({
  products,
  initialCategory = "all",
}: {
  products: Product[];
  initialCategory?: CategorySlug | "all";
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [query, setQuery] = useState(searchParams.get("q") ?? "");
  const [category, setCategory] = useState<CategorySlug | "all">(
    (searchParams.get("category") as CategorySlug) || initialCategory
  );
  const [effect, setEffect] = useState<EffectTag | "all">(
    (searchParams.get("effect") as EffectTag) || "all"
  );
  const [potency, setPotency] = useState<PotencyTier | "all">(
    (searchParams.get("potency") as PotencyTier) || "all"
  );
  const [inStockOnly, setInStockOnly] = useState(
    searchParams.get("instock") === "1"
  );
  const [sort, setSort] = useState<SortOption>(
    (searchParams.get("sort") as SortOption) || "stock"
  );

  // Sync URL query params for shareable filtered links (only on /menu)
  useEffect(() => {
    if (initialCategory !== "all") return;
    const params = new URLSearchParams();
    if (category !== "all") params.set("category", category);
    if (query.trim()) params.set("q", query.trim());
    if (effect !== "all") params.set("effect", effect);
    if (potency !== "all") params.set("potency", potency);
    if (inStockOnly) params.set("instock", "1");
    if (sort !== "stock") params.set("sort", sort);
    const qs = params.toString();
    router.replace(qs ? `/menu?${qs}` : "/menu", { scroll: false });
  }, [category, query, effect, potency, inStockOnly, sort, router, initialCategory]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = products.filter((p) => {
      if (category !== "all" && p.category !== category) return false;
      if (effect !== "all" && !p.effects.includes(effect)) return false;
      if (potency !== "all" && p.potencyTier !== potency) return false;
      if (inStockOnly && !p.variants.some((v) => v.stockQty > 0)) return false;
      if (q) {
        const hay = `${p.name} ${p.brand} ${p.shortTagline} ${p.description} ${p.effects.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const minPrice = (p: Product) => Math.min(...p.variants.map((v) => v.priceCents));
    const hasStock = (p: Product) => (p.variants.some((v) => v.stockQty > 0) ? 1 : 0);

    return [...list].sort((a, b) => {
      if (sort === "stock") {
        const diff = hasStock(b) - hasStock(a);
        if (diff !== 0) return diff;
        if (a.featured !== b.featured) return a.featured ? -1 : 1;
        return a.name.localeCompare(b.name);
      }
      if (sort === "price-asc") return minPrice(a) - minPrice(b);
      if (sort === "price-desc") return minPrice(b) - minPrice(a);
      return a.name.localeCompare(b.name);
    });
  }, [products, category, effect, potency, inStockOnly, query, sort]);

  const inStockCount = products.filter((p) => p.variants.some((v) => v.stockQty > 0)).length;

  const resetFilters = () => {
    setQuery("");
    setCategory(initialCategory);
    setEffect("all");
    setPotency("all");
    setInStockOnly(false);
    setSort("stock");
  };

  return (
    <div>
      <div className="filter-bar" role="region" aria-label="Menu filters">
        <div className="row-wrap" style={{ gap: 12 }}>
          <div style={{ position: "relative", flex: "1 1 260px" }}>
            <Search
              size={18}
              aria-hidden="true"
              style={{
                position: "absolute",
                left: 14,
                top: "50%",
                transform: "translateY(-50%)",
                color: "var(--ink-muted)",
                pointerEvents: "none",
              }}
            />
            <label htmlFor="menu-search" className="sr-only">
              Search menu products
            </label>
            <input
              id="menu-search"
              type="search"
              className="input"
              placeholder="Search brands, flavors, effects..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              style={{ paddingLeft: 42 }}
            />
          </div>

          <div style={{ minWidth: 190 }}>
            <label htmlFor="menu-potency" className="sr-only">
              Filter by potency
            </label>
            <select
              id="menu-potency"
              className="select"
              value={potency}
              onChange={(e) => setPotency(e.target.value as PotencyTier | "all")}
            >
              {POTENCY_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>

          <div style={{ minWidth: 170 }}>
            <label htmlFor="menu-sort" className="sr-only">
              Sort products
            </label>
            <select
              id="menu-sort"
              className="select"
              value={sort}
              onChange={(e) => setSort(e.target.value as SortOption)}
            >
              <option value="stock">Sort: In Stock First</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="alpha">Name: A to Z</option>
            </select>
          </div>
        </div>

        <div className="filter-row" role="group" aria-label="Category filter">
          <button
            type="button"
            className={`filter-pill${category === "all" ? " filter-pill-active" : ""}`}
            onClick={() => setCategory("all")}
          >
            All ({products.length})
          </button>
          {CATEGORIES.map((c) => {
            const count = products.filter((p) => p.category === c.slug).length;
            return (
              <button
                key={c.slug}
                type="button"
                className={`filter-pill${category === c.slug ? " filter-pill-active" : ""}`}
                onClick={() => setCategory(c.slug)}
              >
                {c.shortLabel} ({count})
              </button>
            );
          })}
        </div>

        <div className="row-between">
          <div className="filter-row" role="group" aria-label="Effect filter">
            <span className="row text-xs text-muted" style={{ gap: 4, marginRight: 4 }}>
              <SlidersHorizontal size={14} aria-hidden="true" />
              <span>Effect:</span>
            </span>
            <button
              type="button"
              className={`filter-pill${effect === "all" ? " filter-pill-active" : ""}`}
              style={{ minHeight: 40, padding: "6px 12px", fontSize: "0.82rem" }}
              onClick={() => setEffect("all")}
            >
              Any
            </button>
            {EFFECTS.map((ef) => (
              <button
                key={ef}
                type="button"
                className={`filter-pill${effect === ef ? " filter-pill-active" : ""}`}
                style={{ minHeight: 40, padding: "6px 12px", fontSize: "0.82rem" }}
                onClick={() => setEffect(ef)}
              >
                {ef}
              </button>
            ))}
          </div>

          <label className="row text-sm" style={{ cursor: "pointer", minHeight: 44 }}>
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={(e) => setInStockOnly(e.target.checked)}
              style={{ width: 18, height: 18 }}
            />
            <span>In stock only ({inStockCount})</span>
          </label>
        </div>
      </div>

      <div className="row-between mb-3">
        <p className="text-sm text-muted">
          Showing <strong>{filtered.length}</strong> of {products.length} products
        </p>
        {(query || category !== initialCategory || effect !== "all" || potency !== "all" || inStockOnly) ? (
          <button type="button" className="btn btn-ghost btn-sm" onClick={resetFilters}>
            Reset filters
          </button>
        ) : null}
      </div>

      {filtered.length === 0 ? (
        <div className="card stack-md" style={{ textAlign: "center", padding: "56px 24px" }}>
          <h3>No matches for that filter combination</h3>
          <p className="text-muted">
            Try clearing a filter or call the Walzem Road counter at (210) 859-4886 for live shelf checks.
          </p>
          <div>
            <button type="button" className="btn btn-primary" onClick={resetFilters}>
              Show all products
            </button>
          </div>
        </div>
      ) : (
        <div className="grid-3">
          {filtered.map((p) => (
            <ProductCard key={p.id} product={p} headingTag="h2" />
          ))}
        </div>
      )}
    </div>
  );
}
