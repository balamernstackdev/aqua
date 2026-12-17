'use client';

import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

export interface CartItem {
  cartKey?: string;
  slug: string;
  name: string;
  sku: string | null;
  variantId?: number | null;
  variantSku?: string | null;
  variantLabel?: string | null;
  categoryName: string;
  brandName: string;
  imageUrl: string;
  imageAlt: string;
  unitPrice: number | null;
  quantity: number;
}

export function getCartItemKey(item: Pick<CartItem, 'cartKey' | 'slug' | 'variantSku'>): string {
  if (item.cartKey) return item.cartKey;
  return item.variantSku ? `${item.slug}::${item.variantSku}` : item.slug;
}

interface CartContextValue {
  items: CartItem[];
  totalItems: number;
  addItem: (item: Omit<CartItem, 'quantity'>, quantity?: number) => void;
  updateQuantity: (cartKeyOrSlug: string, quantity: number) => void;
  removeItem: (cartKeyOrSlug: string) => void;
  clearCart: () => void;
}

const STORAGE_KEY = 'auro_water_cart_v1';
const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setItems(parsed);
        }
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

  function addItem(item: Omit<CartItem, 'quantity'>, quantity = 1) {
    const qty = Math.max(1, Math.min(500, quantity));
    const key = getCartItemKey(item);
    const normalizedItem: CartItem = { ...item, cartKey: key, quantity: qty };

    setItems((prev) => {
      const existing = prev.find((i) => getCartItemKey(i) === key);
      if (existing) {
        return prev.map((i) =>
          getCartItemKey(i) === key ? { ...i, quantity: Math.min(500, i.quantity + qty) } : i
        );
      }
      return [...prev, normalizedItem];
    });
  }

  function updateQuantity(cartKeyOrSlug: string, quantity: number) {
    if (quantity <= 0) {
      removeItem(cartKeyOrSlug);
      return;
    }
    const qty = Math.min(500, quantity);
    setItems((prev) =>
      prev.map((i) =>
        getCartItemKey(i) === cartKeyOrSlug || i.slug === cartKeyOrSlug
          ? { ...i, quantity: qty }
          : i
      )
    );
  }

  function removeItem(cartKeyOrSlug: string) {
    setItems((prev) =>
      prev.filter((i) => getCartItemKey(i) !== cartKeyOrSlug && i.slug !== cartKeyOrSlug)
    );
  }

  function clearCart() {
    setItems([]);
  }

  const totalItems = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  return (
    <CartContext.Provider
      value={{ items, totalItems, addItem, updateQuantity, removeItem, clearCart }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within CartProvider');
  }
  return ctx;
}
