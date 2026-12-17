import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';
import type { BrandSummary, CategorySummary, ProductCardItem } from '@/lib/types';

interface CatalogueContextValue {
  categories: CategorySummary[];
  brands: BrandSummary[];
  products: ProductCardItem[];
  loading: boolean;
  error: string | null;
  reload: () => Promise<void>;
}

const CatalogueContext = createContext<CatalogueContextValue | null>(null);

export function CatalogueProvider({ children }: { children: React.ReactNode }) {
  const [categories, setCategories] = useState<CategorySummary[]>([]);
  const [brands, setBrands] = useState<BrandSummary[]>([]);
  const [products, setProducts] = useState<ProductCardItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadCatalogue = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const fetchWithRetry = async (url: string) => {
        const res = await apiFetch(url, { cache: 'no-store' });
        if (res.status === 503) {
          await new Promise((r) => setTimeout(r, 500));
          return apiFetch(url, { cache: 'no-store' });
        }
        return res;
      };

      const [catRes, brandRes, prodRes] = await Promise.all([
        fetchWithRetry('/api/categories'),
        fetchWithRetry('/api/brands'),
        fetchWithRetry('/api/products?limit=1000'),
      ]);

      if (!catRes.ok || !brandRes.ok || !prodRes.ok) {
        throw new Error('Failed to load catalogue from backend API.');
      }

      const [catJson, brandJson, prodJson] = await Promise.all([
        catRes.json() as Promise<{ items?: CategorySummary[] }>,
        brandRes.json() as Promise<{ items?: BrandSummary[] }>,
        prodRes.json() as Promise<{ items?: ProductCardItem[] }>,
      ]);

      setCategories(Array.isArray(catJson.items) ? catJson.items : []);
      setBrands(Array.isArray(brandJson.items) ? brandJson.items : []);
      setProducts(Array.isArray(prodJson.items) ? prodJson.items : []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to reach the backend catalogue service.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCatalogue();
  }, [loadCatalogue]);

  return (
    <CatalogueContext.Provider
      value={{ categories, brands, products, loading, error, reload: loadCatalogue }}
    >
      {children}
    </CatalogueContext.Provider>
  );
}

export function useCatalogue() {
  const ctx = useContext(CatalogueContext);
  if (!ctx) {
    throw new Error('useCatalogue must be used within CatalogueProvider');
  }
  return ctx;
}
