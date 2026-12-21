'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from '@/context/AuthContext';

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
  hydrated: boolean;
  storageError: string | null;
  addItem: (item: Omit<CartItem, 'quantity'>, quantity?: number) => boolean;
  updateQuantity: (cartKeyOrSlug: string, quantity: number) => void;
  removeItem: (cartKeyOrSlug: string) => void;
  clearCart: () => void;
}

const STORAGE_KEY_PREFIX = 'auro_water_cart_v1_u';
const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { user, loading: authLoading } = useAuth();
  const [items, setItems] = useState<CartItem[]>([]);
  const itemsRef = useRef<CartItem[]>([]);
  const [hydratedKey, setHydratedKey] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [storageError, setStorageError] = useState<string | null>(null);

  const storageKey = user ? `${STORAGE_KEY_PREFIX}${user.id}` : null;

  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  useEffect(() => {
    if (authLoading) return;
    if (!storageKey) {
      itemsRef.current = [];
      setItems([]);
      setHydratedKey(null);
      setStorageError(null);
      setHydrated(true);
      return;
    }

    try {
      const saved = window.localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        const loaded = Array.isArray(parsed) ? parsed : [];
        itemsRef.current = loaded;
        setItems(loaded);
      } else {
        itemsRef.current = [];
        setItems([]);
      }
      setStorageError(null);
    } catch {
      itemsRef.current = [];
      setItems([]);
      setStorageError('Unable to read saved cart items from browser storage.');
    } finally {
      setHydratedKey(storageKey);
      setHydrated(true);
    }
  }, [authLoading, storageKey]);

  useEffect(() => {
    if (!storageKey || hydratedKey !== storageKey) return;
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(items));
    } catch {
      setStorageError('Unable to save cart changes in browser storage.');
    }
  }, [items, storageKey, hydratedKey]);

  const addItem = useCallback(
    (item: Omit<CartItem, 'quantity'>, quantity = 1) => {
      if (!user || !storageKey) return false;
      if (!item.slug || !item.name) {
        setStorageError('Product details are incomplete. Please refresh and try again.');
        return false;
      }

      const qty = Math.max(1, Math.min(500, quantity));
      const key = getCartItemKey(item);
      const normalizedItem: CartItem = { ...item, cartKey: key, quantity: qty };

      const prev = itemsRef.current;
      const existing = prev.find((i) => getCartItemKey(i) === key);
      const nextItems = existing
        ? prev.map((i) =>
            getCartItemKey(i) === key ? { ...i, quantity: Math.min(500, i.quantity + qty) } : i
          )
        : [...prev, normalizedItem];

      try {
        window.localStorage.setItem(storageKey, JSON.stringify(nextItems));
      } catch {
        setStorageError('Unable to save item to cart in browser storage.');
        return false;
      }

      itemsRef.current = nextItems;
      setItems(nextItems);
      setStorageError(null);
      return true;
    },
    [user, storageKey]
  );

  const removeItem = useCallback((cartKeyOrSlug: string) => {
    setItems((prev) => {
      const next = prev.filter((i) => getCartItemKey(i) !== cartKeyOrSlug && i.slug !== cartKeyOrSlug);
      itemsRef.current = next;
      return next;
    });
  }, []);

  const updateQuantity = useCallback(
    (cartKeyOrSlug: string, quantity: number) => {
      if (quantity <= 0) {
        removeItem(cartKeyOrSlug);
        return;
      }
      const qty = Math.min(500, quantity);
      setItems((prev) => {
        const next = prev.map((i) =>
          getCartItemKey(i) === cartKeyOrSlug || i.slug === cartKeyOrSlug
            ? { ...i, quantity: qty }
            : i
        );
        itemsRef.current = next;
        return next;
      });
    },
    [removeItem]
  );

  const clearCart = useCallback(() => {
    itemsRef.current = [];
    setItems([]);
  }, []);

  const totalItems = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      totalItems,
      hydrated,
      storageError,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
    }),
    [items, totalItems, hydrated, storageError, addItem, updateQuantity, removeItem, clearCart]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within CartProvider');
  }
  return ctx;
}
