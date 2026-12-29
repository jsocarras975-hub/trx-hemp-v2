"use client";

import React, { useState } from "react";
import { Plus, Save, Trash2 } from "lucide-react";
import type { CategorySlug, PotencyTier, Product } from "@/lib/types";
import { CATEGORIES } from "@/lib/site-config";

export function AdminInventoryClient({ initialProducts }: { initialProducts: Product[] }) {
  const [products, setProducts] = useState(initialProducts);
  const [query, setQuery] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const [showNew, setShowNew] = useState(false);

  const [newName, setNewName] = useState("");
  const [newBrand, setNewBrand] = useState("");
  const [newCategory, setNewCategory] = useState<CategorySlug>("edibles");
  const [newTagline, setNewTagline] = useState("");
  const [newPrice, setNewPrice] = useState("24.00");
  const [newQty, setNewQty] = useState("10");
  const [newSku, setNewSku] = useState("");
  const [newPotencyTier, setNewPotencyTier] = useState<PotencyTier>("standard");

  const updateVariantField = (
    productId: string,
    variantId: string,
    field: "priceCents" | "stockQty",
    val: number
  ) => {
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id !== productId) return p;
        return {
          ...p,
          variants: p.variants.map((v) =>
            v.id === variantId
              ? {
                  ...v,
                  [field]: val,
                  stockStatus:
                    field === "stockQty"
                      ? val <= 0
                        ? "out"
                        : val <= 4
                        ? "low"
                        : "in"
                      : v.stockStatus,
                }
              : v
          ),
        };
      })
    );
  };

  const saveProduct = async (product: Product) => {
    setBusyId(product.id);
    setNotice("");
    try {
      const res = await fetch(`/api/admin/products/${product.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          variants: product.variants,
          featured: product.featured,
          newDrop: product.newDrop,
        }),
      });
      if (res.ok) {
        const d = (await res.json()) as { product: Product };
        setProducts((prev) => prev.map((p) => (p.id === product.id ? d.product : p)));
        setNotice(`Saved live pricing & stock for "${product.name}".`);
      }
    } finally {
      setBusyId(null);
    }
  };

  const removeProduct = async (product: Product) => {
    if (!window.confirm(`Delete "${product.name}" from the catalog?`)) return;
    setBusyId(product.id);
    const res = await fetch(`/api/admin/products/${product.id}`, { method: "DELETE" });
    if (res.ok) {
      setProducts((prev) => prev.filter((p) => p.id !== product.id));
      setNotice(`Removed "${product.name}".`);
    }
    setBusyId(null);
  };

  const createNew = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice("");
    const priceCents = Math.max(0, Math.round(parseFloat(newPrice || "0") * 100));
    const stockQty = Math.max(0, parseInt(newQty || "0", 10));
    const imgByCat: Record<CategorySlug, string> = {
      edibles: "/images/prod-gummies.jpg",
      drinks: "/images/prod-drinks.jpg",
      "botanical-hemp": "/images/prod-botanical.jpg",
      accessories: "/images/prod-accessories.jpg",
    };

    const res = await fetch("/api/admin/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: newName,
        brand: newBrand,
        category: newCategory,
        image: imgByCat[newCategory],
        shortTagline: newTagline || "Lab-tested San Antonio shelf arrival",
        description: newTagline || "Available for in-store pickup at 4518 Walzem Rd (21+ photo ID required).",
        potencySummary: "See batch COA for profile",
        potencyTier: newPotencyTier,
        effects: ["Everyday"],
        ingredients: "See package label & COA.",
        featured: false,
        newDrop: true,
        active: true,
        variants: [
          {
            label: "Standard",
            sku: newSku.trim() || `TRX-${Date.now().toString().slice(-4)}`,
            priceCents,
            stockQty,
          },
        ],
      }),
    });
    if (res.ok) {
      const d = (await res.json()) as { product: Product };
      setProducts((prev) => [d.product, ...prev]);
      setNewName("");
      setNewBrand("");
      setNewTagline("");
      setNewSku("");
      setShowNew(false);
      setNotice(`Added "${d.product.name}" to the live storefront.`);
    }
  };

  const shown = products.filter((p) =>
    `${p.name} ${p.brand} ${p.category}`.toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <div className="stack-md">
      <div className="row-between">
        <input
          type="search"
          className="input"
          placeholder="Search products..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          style={{ maxWidth: 340 }}
        />
        <button type="button" className="btn btn-primary btn-sm" onClick={() => setShowNew((s) => !s)}>
          <Plus size={16} aria-hidden="true" />
          <span>{showNew ? "Close Form" : "New Product"}</span>
        </button>
      </div>

      {notice ? <div className="notice notice-success text-sm">{notice}</div> : null}

      {showNew ? (
        <form onSubmit={createNew} className="card stack-md">
          <h2 style={{ fontSize: "1.5rem" }}>Add New Product</h2>
          <div className="grid-3">
            <div className="field">
              <label className="field-label" htmlFor="np-name">Product name</label>
              <input id="np-name" className="input" required value={newName} onChange={(e) => setNewName(e.target.value)} />
            </div>
            <div className="field">
              <label className="field-label" htmlFor="np-brand">Brand</label>
              <input id="np-brand" className="input" required value={newBrand} onChange={(e) => setNewBrand(e.target.value)} />
            </div>
            <div className="field">
              <label className="field-label" htmlFor="np-cat">Category</label>
              <select id="np-cat" className="select" value={newCategory} onChange={(e) => setNewCategory(e.target.value as CategorySlug)}>
                {CATEGORIES.map((c) => <option key={c.slug} value={c.slug}>{c.label}</option>)}
              </select>
            </div>
            <div className="field">
              <label className="field-label" htmlFor="np-price">Price ($)</label>
              <input id="np-price" type="number" step="0.50" min="0" className="input" required value={newPrice} onChange={(e) => setNewPrice(e.target.value)} />
            </div>
            <div className="field">
              <label className="field-label" htmlFor="np-qty">Initial stock qty</label>
              <input id="np-qty" type="number" min="0" className="input" required value={newQty} onChange={(e) => setNewQty(e.target.value)} />
            </div>
            <div className="field">
              <label className="field-label" htmlFor="np-sku">SKU</label>
              <input id="np-sku" className="input" placeholder="Auto if blank" value={newSku} onChange={(e) => setNewSku(e.target.value)} />
            </div>
          </div>
          <div className="grid-2">
            <div className="field">
              <label className="field-label" htmlFor="np-tag">Short tagline</label>
              <input id="np-tag" className="input" required placeholder="e.g. 5 mg citrus sparkling water" value={newTagline} onChange={(e) => setNewTagline(e.target.value)} />
            </div>
            <div className="field">
              <label className="field-label" htmlFor="np-pot">Potency tier</label>
              <select id="np-pot" className="select" value={newPotencyTier} onChange={(e) => setNewPotencyTier(e.target.value as PotencyTier)}>
                <option value="zero-thc">Zero-THC / CBD</option>
                <option value="low-dose">Low-Dose</option>
                <option value="standard">Standard</option>
                <option value="high-potency">High-Strength</option>
                <option value="non-consumable">Accessory</option>
              </select>
            </div>
          </div>
          <div>
            <button type="submit" className="btn btn-primary">Create Product</button>
          </div>
        </form>
      ) : null}

      <div className="stack-md">
        {shown.map((product) => (
          <article key={product.id} className="card stack-sm">
            <div className="row-between">
              <div>
                <div className="text-xs text-muted" style={{ textTransform: "uppercase" }}>
                  {product.brand} · {product.category}
                  {product.coaBatchId ? ` · COA ${product.coaBatchId}` : ""}
                </div>
                <h2 style={{ fontSize: "1.45rem" }}>{product.name}</h2>
              </div>
              <div className="row-wrap">
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  disabled={busyId === product.id}
                  onClick={() => saveProduct(product)}
                >
                  <Save size={14} aria-hidden="true" />
                  <span>{busyId === product.id ? "Saving..." : "Save Changes"}</span>
                </button>
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  aria-label={`Delete ${product.name}`}
                  onClick={() => removeProduct(product)}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>

            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Option</th>
                    <th>SKU</th>
                    <th>Price ($)</th>
                    <th>Qty</th>
                    <th>Badge</th>
                  </tr>
                </thead>
                <tbody>
                  {product.variants.map((v) => (
                    <tr key={v.id}>
                      <td className="font-semibold">{v.label}</td>
                      <td className="text-xs text-muted">{v.sku}</td>
                      <td style={{ width: 130 }}>
                        <input
                          type="number"
                          step="0.50"
                          min="0"
                          aria-label={`Price for ${product.name} ${v.label}`}
                          className="input"
                          style={{ minHeight: 38, padding: "4px 8px" }}
                          value={(v.priceCents / 100).toFixed(2)}
                          onChange={(e) =>
                            updateVariantField(
                              product.id,
                              v.id,
                              "priceCents",
                              Math.max(0, Math.round(parseFloat(e.target.value || "0") * 100))
                            )
                          }
                        />
                      </td>
                      <td style={{ width: 100 }}>
                        <input
                          type="number"
                          min="0"
                          aria-label={`Stock qty for ${product.name} ${v.label}`}
                          className="input"
                          style={{ minHeight: 38, padding: "4px 8px" }}
                          value={v.stockQty}
                          onChange={(e) =>
                            updateVariantField(
                              product.id,
                              v.id,
                              "stockQty",
                              Math.max(0, parseInt(e.target.value || "0", 10))
                            )
                          }
                        />
                      </td>
                      <td>
                        <span
                          className={
                            v.stockStatus === "in"
                              ? "badge badge-in"
                              : v.stockStatus === "low"
                              ? "badge badge-low"
                              : "badge badge-out"
                          }
                        >
                          {v.stockStatus === "in" ? "In stock" : v.stockStatus === "low" ? "Low" : "Out"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
