import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useAuth } from '@/context/AuthContext';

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
  toggleWishlist: (item: WishlistItem) => boolean;
  removeFromWishlist: (slug: string) => void;
  clearWishlist: () => void;
}

const STORAGE_KEY_PREFIX = 'auro_water_wishlist_v1_u';
const WishlistContext = createContext<WishlistContextValue | null>(null);

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const { user, loading: authLoading } = useAuth();
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [hydratedKey, setHydratedKey] = useState<string | null>(null);

  const storageKey = user ? `${STORAGE_KEY_PREFIX}${user.id}` : null;

  useEffect(() => {
    if (authLoading) return;
    if (!storageKey) {
      setItems([]);
      setHydratedKey(null);
      return;
    }

    try {
      const saved = window.localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        setItems(Array.isArray(parsed) ? parsed : []);
      } else {
        setItems([]);
      }
    } catch {
      setItems([]);
    } finally {
      setHydratedKey(storageKey);
    }
  }, [authLoading, storageKey]);

  useEffect(() => {
    if (!storageKey || hydratedKey !== storageKey) return;
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(items));
    } catch {
      // ignore storage errors
    }
  }, [items, storageKey, hydratedKey]);

  const slugSet = useMemo(() => new Set(items.map((i) => i.slug)), [items]);

  const isWishlisted = useCallback(
    (slug: string) => (user ? slugSet.has(slug) : false),
    [user, slugSet]
  );

  const toggleWishlist = useCallback(
    (item: WishlistItem) => {
      if (!user) return false;
      setItems((prev) => {
        if (prev.some((i) => i.slug === item.slug)) {
          return prev.filter((i) => i.slug !== item.slug);
        }
        return [...prev, item];
      });
      return true;
    },
    [user]
  );

  const removeFromWishlist = useCallback(
    (slug: string) => {
      if (!user) return;
      setItems((prev) => prev.filter((i) => i.slug !== slug));
    },
    [user]
  );

  const clearWishlist = useCallback(() => {
    if (!user) return;
    setItems([]);
  }, [user]);

  const value = useMemo<WishlistContextValue>(
    () => ({
      items: user ? items : [],
      totalItems: user ? items.length : 0,
      isWishlisted,
      toggleWishlist,
      removeFromWishlist,
      clearWishlist,
    }),
    [user, items, isWishlisted, toggleWishlist, removeFromWishlist, clearWishlist]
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
