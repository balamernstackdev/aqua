import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { apiFetch } from '@/lib/api';
import type { BrandSummary, CategorySummary, ProductCardItem, ProductDetail } from '@/lib/types';

interface CatalogueContextValue {
  categories: CategorySummary[];
  brands: BrandSummary[];
  products: ProductCardItem[];
  loading: boolean;
  error: string | null;
  reload: () => Promise<void>;
  invalidateCache: () => void;
  getProductSummary: (slug: string) => ProductCardItem | null;
  getCachedProductDetail: (slug: string) => ProductDetail | null;
  fetchProductDetail: (slug: string, force?: boolean) => Promise<ProductDetail | null>;
  prefetchProductDetail: (slug: string) => void;
}

const CATALOGUE_CACHE_KEY = 'auro_water_catalogue_cache_v1';
const CATALOGUE_CACHE_TTL_MS = 5 * 60 * 1000;

interface CachedCatalogueSnapshot {
  savedAt: number;
  categories: CategorySummary[];
  brands: BrandSummary[];
  products: ProductCardItem[];
}

const productDetailCache = new Map<string, ProductDetail>();
const inFlightDetailRequests = new Map<string, Promise<ProductDetail | null>>();
let inFlightCatalogueFetch: Promise<{
  categories: CategorySummary[];
  brands: BrandSummary[];
  products: ProductCardItem[];
}> | null = null;

function readCatalogueSnapshot(): CachedCatalogueSnapshot | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(CATALOGUE_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedCatalogueSnapshot;
    if (
      !parsed ||
      typeof parsed.savedAt !== 'number' ||
      Date.now() - parsed.savedAt > CATALOGUE_CACHE_TTL_MS ||
      !Array.isArray(parsed.products)
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function writeCatalogueSnapshot(snapshot: Omit<CachedCatalogueSnapshot, 'savedAt'>) {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(
      CATALOGUE_CACHE_KEY,
      JSON.stringify({ savedAt: Date.now(), ...snapshot })
    );
  } catch {
    // ignore storage quota errors
  }
}

const CatalogueContext = createContext<CatalogueContextValue | null>(null);

export function CatalogueProvider({ children }: { children: React.ReactNode }) {
  const initialSnapshot = useMemo(() => readCatalogueSnapshot(), []);

  const [categories, setCategories] = useState<CategorySummary[]>(
    () => initialSnapshot?.categories || []
  );
  const [brands, setBrands] = useState<BrandSummary[]>(
    () => initialSnapshot?.brands || []
  );
  const [products, setProducts] = useState<ProductCardItem[]>(
    () => initialSnapshot?.products || []
  );
  const [loading, setLoading] = useState<boolean>(() => !initialSnapshot);
  const [error, setError] = useState<string | null>(null);

  const loadCatalogue = useCallback(async (forceFresh = true) => {
    if (forceFresh && !readCatalogueSnapshot()) {
      setLoading(true);
    }
    setError(null);
    try {
      const fetchInit: RequestInit = forceFresh ? { cache: 'no-store' } : {};
      const retryDelaysMs = [1000, 2500];
      const requestTimeoutMs = 20000;

      const fetchWithTimeout = async (url: string): Promise<Response> => {
        const controller = new AbortController();
        const timer = window.setTimeout(() => controller.abort(), requestTimeoutMs);
        try {
          return await apiFetch(url, { ...fetchInit, signal: controller.signal });
        } finally {
          window.clearTimeout(timer);
        }
      };

      const fetchWithRetry = async (url: string): Promise<Response> => {
        let lastError: unknown = null;
        for (let attempt = 0; attempt <= retryDelaysMs.length; attempt += 1) {
          try {
            const res = await fetchWithTimeout(url);
            const isTransientStatus = res.status === 502 || res.status === 503 || res.status === 504;
            if (!isTransientStatus || attempt === retryDelaysMs.length) {
              return res;
            }
          } catch (err) {
            lastError = err;
            if (attempt === retryDelaysMs.length) {
              throw err;
            }
          }
          await new Promise((r) => setTimeout(r, retryDelaysMs[attempt]));
        }
        throw lastError instanceof Error ? lastError : new Error('Backend request timed out.');
      };

      if (!forceFresh && inFlightCatalogueFetch) {
        const shared = await inFlightCatalogueFetch;
        setCategories(shared.categories);
        setBrands(shared.brands);
        setProducts(shared.products);
        return;
      }

      const loadPromise = (async () => {
        const [catRes, brandRes, prodRes] = await Promise.all([
          fetchWithRetry('/api/categories'),
          fetchWithRetry('/api/brands'),
          fetchWithRetry('/api/products?limit=1000'),
        ]);

        if (!catRes.ok || !brandRes.ok || !prodRes.ok) {
          throw new Error(
            'Unable to load catalogue right now. The backend server may be waking up — please tap Retry.'
          );
        }

        const [catJson, brandJson, prodJson] = await Promise.all([
          catRes.json() as Promise<{ items?: CategorySummary[] }>,
          brandRes.json() as Promise<{ items?: BrandSummary[] }>,
          prodRes.json() as Promise<{ items?: ProductCardItem[] }>,
        ]);

        return {
          categories: Array.isArray(catJson.items) ? catJson.items : [],
          brands: Array.isArray(brandJson.items) ? brandJson.items : [],
          products: Array.isArray(prodJson.items) ? prodJson.items : [],
        };
      })();

      inFlightCatalogueFetch = loadPromise;
      const {
        categories: nextCategories,
        brands: nextBrands,
        products: nextProducts,
      } = await loadPromise.finally(() => {
        if (inFlightCatalogueFetch === loadPromise) {
          inFlightCatalogueFetch = null;
        }
      });

      setCategories(nextCategories);
      setBrands(nextBrands);
      setProducts(nextProducts);

      writeCatalogueSnapshot({
        categories: nextCategories,
        brands: nextBrands,
        products: nextProducts,
      });
    } catch (err) {
      const isAbort = err instanceof Error && err.name === 'AbortError';
      setError(
        isAbort
          ? 'Backend server is taking longer than expected to wake up. Please tap Retry.'
          : err instanceof Error
            ? err.message
            : 'Unable to reach the backend catalogue service.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialSnapshot && Date.now() - initialSnapshot.savedAt < 3 * 60 * 1000) {
      return;
    }
    void loadCatalogue(false);
  }, [initialSnapshot, loadCatalogue]);

  const productBySlug = useMemo(() => {
    const map = new Map<string, ProductCardItem>();
    for (const p of products) {
      map.set(p.slug, p);
    }
    return map;
  }, [products]);

  const getProductSummary = useCallback(
    (slug: string) => productBySlug.get(slug) || null,
    [productBySlug]
  );

  const getCachedProductDetail = useCallback((slug: string) => {
    return productDetailCache.get(slug) || null;
  }, []);

  const fetchProductDetail = useCallback(
    async (slug: string, force = false): Promise<ProductDetail | null> => {
      if (!slug) return null;
      if (!force) {
        const cached = productDetailCache.get(slug);
        if (cached) return cached;
        const inflight = inFlightDetailRequests.get(slug);
        if (inflight) return inflight;
      }

      const reqPromise = apiFetch(`/api/products/${encodeURIComponent(slug)}`, {
        cache: force ? 'no-store' : 'default',
      })
        .then(async (res) => {
          if (res.status === 404) return null;
          if (!res.ok) throw new Error('Failed to load product details from backend.');
          const detail = (await res.json()) as ProductDetail;
          if (detail?.slug) {
            productDetailCache.set(detail.slug, detail);
          }
          return detail;
        })
        .finally(() => {
          inFlightDetailRequests.delete(slug);
        });

      inFlightDetailRequests.set(slug, reqPromise);
      return reqPromise;
    },
    []
  );

  const prefetchProductDetail = useCallback(
    (slug: string) => {
      if (!slug || productDetailCache.has(slug) || inFlightDetailRequests.has(slug)) {
        return;
      }
      void fetchProductDetail(slug).catch(() => {
        // ignore silent prefetch errors
      });
    },
    [fetchProductDetail]
  );

  const reload = useCallback(async () => {
    productDetailCache.clear();
    await loadCatalogue(true);
  }, [loadCatalogue]);

  const invalidateCache = useCallback(() => {
    productDetailCache.clear();
    if (typeof window !== 'undefined') {
      try {
        window.sessionStorage.removeItem(CATALOGUE_CACHE_KEY);
      } catch {
        // ignore storage errors
      }
    }
  }, []);

  const contextValue = useMemo<CatalogueContextValue>(
    () => ({
      categories,
      brands,
      products,
      loading,
      error,
      reload,
      invalidateCache,
      getProductSummary,
      getCachedProductDetail,
      fetchProductDetail,
      prefetchProductDetail,
    }),
    [
      categories,
      brands,
      products,
      loading,
      error,
      reload,
      invalidateCache,
      getProductSummary,
      getCachedProductDetail,
      fetchProductDetail,
      prefetchProductDetail,
    ]
  );

  return (
    <CatalogueContext.Provider value={contextValue}>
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
