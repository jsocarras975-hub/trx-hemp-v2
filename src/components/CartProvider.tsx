"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import type { CartItem } from "@/lib/types";
import { STORE_CONFIG } from "@/lib/site-config";

const STORAGE_KEY = "trx_hemp_v2_cart";

interface CartContextValue {
  items: CartItem[];
  itemCount: number;
  subtotalCents: number;
  estimatedTaxCents: number;
  estimatedTotalCents: number;
  drawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  addItem: (item: Omit<CartItem, "quantity">, qty?: number) => void;
  updateQty: (productId: string, variantId: string, qty: number) => void;
  removeItem: (productId: string, variantId: string) => void;
  clearCart: () => void;
  hydrated: boolean;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as CartItem[];
        if (Array.isArray(parsed)) setItems(parsed);
      }
    } catch {
      // ignore storage errors
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore storage errors
    }
  }, [items, hydrated]);

  const addItem = useCallback((item: Omit<CartItem, "quantity">, qty = 1) => {
    setItems((prev) => {
      const idx = prev.findIndex(
        (x) => x.productId === item.productId && x.variantId === item.variantId
      );
      if (idx === -1) {
        const clamped = Math.max(1, Math.min(qty, item.maxQty));
        return [...prev, { ...item, quantity: clamped }];
      }
      const next = [...prev];
      const target = next[idx];
      next[idx] = {
        ...target,
        quantity: Math.min(target.quantity + qty, Math.max(target.maxQty, item.maxQty)),
      };
      return next;
    });
    setDrawerOpen(true);
  }, []);

  const updateQty = useCallback((productId: string, variantId: string, qty: number) => {
    setItems((prev) => {
      if (qty <= 0) {
        return prev.filter(
          (x) => !(x.productId === productId && x.variantId === variantId)
        );
      }
      return prev.map((x) =>
        x.productId === productId && x.variantId === variantId
          ? { ...x, quantity: Math.min(qty, Math.max(1, x.maxQty)) }
          : x
      );
    });
  }, []);

  const removeItem = useCallback((productId: string, variantId: string) => {
    setItems((prev) =>
      prev.filter((x) => !(x.productId === productId && x.variantId === variantId))
    );
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const itemCount = items.reduce((acc, it) => acc + it.quantity, 0);
  const subtotalCents = items.reduce(
    (acc, it) => acc + it.unitPriceCents * it.quantity,
    0
  );
  const estimatedTaxCents = Math.round(subtotalCents * STORE_CONFIG.taxRate);
  const estimatedTotalCents = subtotalCents + estimatedTaxCents;

  return (
    <CartContext.Provider
      value={{
        items,
        itemCount,
        subtotalCents,
        estimatedTaxCents,
        estimatedTotalCents,
        drawerOpen,
        openDrawer: () => setDrawerOpen(true),
        closeDrawer: () => setDrawerOpen(false),
        addItem,
        updateQty,
        removeItem,
        clearCart,
        hydrated,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
