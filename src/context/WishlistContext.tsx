import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

export interface WishlistItem {
  slug: string;
  name: string;
  sku: string | null;
  categoryName: string;
  brandName: string;
  imageUrl: string;
  imageAlt: string;
  unitPrice: number | null;
}

interface WishlistContextValue {
  items: WishlistItem[];
  totalItems: number;
  isWishlisted: (slug: string) => boolean;
  toggleWishlist: (item: WishlistItem) => void;
  removeFromWishlist: (slug: string) => void;
  clearWishlist: () => void;
}

const STORAGE_KEY = 'auro_water_wishlist_v1';
const WishlistContext = createContext<WishlistContextValue | null>(null);

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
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

  const slugSet = useMemo(() => new Set(items.map((i) => i.slug)), [items]);

  const isWishlisted = useCallback((slug: string) => slugSet.has(slug), [slugSet]);

  const toggleWishlist = useCallback((item: WishlistItem) => {
    setItems((prev) => {
      if (prev.some((i) => i.slug === item.slug)) {
        return prev.filter((i) => i.slug !== item.slug);
      }
      return [...prev, item];
    });
  }, []);

  const removeFromWishlist = useCallback((slug: string) => {
    setItems((prev) => prev.filter((i) => i.slug !== slug));
  }, []);

  const clearWishlist = useCallback(() => {
    setItems([]);
  }, []);

  const value = useMemo<WishlistContextValue>(
    () => ({
      items,
      totalItems: items.length,
      isWishlisted,
      toggleWishlist,
      removeFromWishlist,
      clearWishlist,
    }),
    [items, isWishlisted, toggleWishlist, removeFromWishlist, clearWishlist]
  );

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) {
    throw new Error('useWishlist must be used within WishlistProvider');
  }
  return ctx;
}
