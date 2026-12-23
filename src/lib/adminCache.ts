import { apiFetch } from '@/lib/api';
import type { AdminBrandRow, AdminCategoryRow } from '@/components/admin/types';

export interface CachedTopBarMeta {
  newEnquiriesCount: number;
  pendingOrdersCount: number;
  recentEnquiries: Array<{
    id: number;
    name: string;
    cityArea: string;
    productName: string | null;
    status: string;
    createdAt: string;
  }>;
  recentOrders: Array<{
    id: number;
    orderNumber: string;
    customerName: string;
    orderStatus: string;
    createdAt: string;
  }>;
}

const PRODUCT_TTL_MS = 2 * 60 * 1000;
const TAXONOMY_TTL_MS = 5 * 60 * 1000;
const TOPBAR_TTL_MS = 60 * 1000;

const productCache = new Map<number, { data: any; fetchedAt: number }>();
const inflightProductReqs = new Map<number, Promise<any | null>>();

let taxonomyCache: {
  categories: AdminCategoryRow[];
  brands: AdminBrandRow[];
  fetchedAt: number;
} | null = null;
let inflightTaxonomyReq: Promise<{
  categories: AdminCategoryRow[];
  brands: AdminBrandRow[];
}> | null = null;

let topBarCache: { data: CachedTopBarMeta; fetchedAt: number } | null = null;
let inflightTopBarReq: Promise<CachedTopBarMeta | null> | null = null;

export function getCachedAdminProduct(productId: number): any | null {
  const entry = productCache.get(productId);
  if (!entry) return null;
  return entry.data;
}

export function isAdminProductCacheFresh(productId: number): boolean {
  const entry = productCache.get(productId);
  return Boolean(entry && Date.now() - entry.fetchedAt < PRODUCT_TTL_MS);
}

export function setCachedAdminProduct(productId: number, data: any): void {
  if (!productId || !data) return;
  productCache.set(productId, { data, fetchedAt: Date.now() });
}

export function invalidateAdminProductCache(productId?: number): void {
  if (productId) {
    productCache.delete(productId);
  } else {
    productCache.clear();
  }
}

export async function fetchAdminProductCached(
  productId: number,
  options?: { force?: boolean }
): Promise<{ product: any | null; status: number; error?: string }> {
  if (!options?.force && isAdminProductCacheFresh(productId)) {
    return { product: productCache.get(productId)!.data, status: 200 };
  }

  const existing = inflightProductReqs.get(productId);
  if (existing && !options?.force) {
    const product = await existing;
    return { product, status: product ? 200 : 500 };
  }

  let finalStatus = 200;
  let finalError: string | undefined;

  const reqPromise = apiFetch(`/api/admin/products/${productId}`, { cache: 'no-store' })
    .then(async (res) => {
      finalStatus = res.status;
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.product) {
        finalError = data?.error;
        return null;
      }
      setCachedAdminProduct(productId, data.product);
      return data.product;
    })
    .catch(() => {
      finalStatus = 0;
      finalError = 'Network error while loading product details.';
      return null;
    })
    .finally(() => {
      inflightProductReqs.delete(productId);
    });

  inflightProductReqs.set(productId, reqPromise);
  const product = await reqPromise;
  return { product, status: finalStatus, error: finalError };
}

export function prefetchAdminProductCached(productId: number): void {
  if (!productId || productId <= 0) return;
  if (isAdminProductCacheFresh(productId) || inflightProductReqs.has(productId)) return;
  void fetchAdminProductCached(productId);
}

export function getCachedAdminTaxonomy(): {
  categories: AdminCategoryRow[];
  brands: AdminBrandRow[];
} | null {
  if (!taxonomyCache) return null;
  return {
    categories: taxonomyCache.categories,
    brands: taxonomyCache.brands,
  };
}

export async function fetchAdminTaxonomyCached(options?: { force?: boolean }): Promise<{
  categories: AdminCategoryRow[];
  brands: AdminBrandRow[];
}> {
  if (
    !options?.force &&
    taxonomyCache &&
    Date.now() - taxonomyCache.fetchedAt < TAXONOMY_TTL_MS
  ) {
    return {
      categories: taxonomyCache.categories,
      brands: taxonomyCache.brands,
    };
  }

  if (inflightTaxonomyReq && !options?.force) {
    return inflightTaxonomyReq;
  }

  inflightTaxonomyReq = Promise.all([
    apiFetch('/api/admin/categories', { cache: 'no-store' }),
    apiFetch('/api/admin/brands', { cache: 'no-store' }),
  ])
    .then(async ([catRes, brandRes]) => {
      const nextCategories: AdminCategoryRow[] = catRes.ok
        ? (await catRes.json()).items || []
        : taxonomyCache?.categories || [];
      const nextBrands: AdminBrandRow[] = brandRes.ok
        ? (await brandRes.json()).items || []
        : taxonomyCache?.brands || [];
      if (catRes.ok && brandRes.ok) {
        taxonomyCache = {
          categories: nextCategories,
          brands: nextBrands,
          fetchedAt: Date.now(),
        };
      }
      return { categories: nextCategories, brands: nextBrands };
    })
    .catch(() => ({
      categories: taxonomyCache?.categories || [],
      brands: taxonomyCache?.brands || [],
    }))
    .finally(() => {
      inflightTaxonomyReq = null;
    });

  return inflightTaxonomyReq;
}

export function getCachedAdminTopBarMeta(): CachedTopBarMeta | null {
  return topBarCache?.data ?? null;
}

export function setCachedAdminTopBarMeta(data: CachedTopBarMeta): void {
  topBarCache = { data, fetchedAt: Date.now() };
}

export async function fetchAdminTopBarMetaCached(options?: {
  force?: boolean;
}): Promise<CachedTopBarMeta | null> {
  if (!options?.force && topBarCache && Date.now() - topBarCache.fetchedAt < TOPBAR_TTL_MS) {
    return topBarCache.data;
  }

  if (inflightTopBarReq && !options?.force) {
    return inflightTopBarReq;
  }

  inflightTopBarReq = apiFetch('/api/admin/overview?days=30', { cache: 'no-store' })
    .then(async (res) => {
      if (!res.ok) return topBarCache?.data ?? null;
      const ov = await res.json();
      const meta: CachedTopBarMeta = {
        newEnquiriesCount: Number(ov?.stats?.newEnquiries || 0),
        pendingOrdersCount: Number(ov?.stats?.pendingOrders || 0),
        recentEnquiries: Array.isArray(ov?.recentEnquiries) ? ov.recentEnquiries : [],
        recentOrders: Array.isArray(ov?.recentOrders) ? ov.recentOrders : [],
      };
      topBarCache = { data: meta, fetchedAt: Date.now() };
      return meta;
    })
    .catch(() => topBarCache?.data ?? null)
    .finally(() => {
      inflightTopBarReq = null;
    });

  return inflightTopBarReq;
}
