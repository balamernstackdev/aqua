import type { ProductCardItem } from '@/lib/types';

export type CapacityBucketId =
  | 'up_to_25'
  | '26_100'
  | '101_500'
  | '501_1000'
  | 'above_1000';

export interface CapacityBucket {
  id: CapacityBucketId;
  label: string;
  min: number;
  max: number;
}

export const CAPACITY_BUCKETS: CapacityBucket[] = [
  { id: 'up_to_25', label: 'Up to 25 LPH', min: 0, max: 25 },
  { id: '26_100', label: '26 – 100 LPH', min: 26, max: 100 },
  { id: '101_500', label: '101 – 500 LPH', min: 101, max: 500 },
  { id: '501_1000', label: '501 – 1000 LPH', min: 501, max: 1000 },
  { id: 'above_1000', label: 'Above 1000 LPH', min: 1001, max: Infinity },
];

export type AvailabilityFilterId = 'in_stock' | 'out_of_stock';

export const AVAILABILITY_OPTIONS: Array<{ id: AvailabilityFilterId; label: string }> = [
  { id: 'in_stock', label: 'In Stock' },
  { id: 'out_of_stock', label: 'Out of Stock' },
];

export type ListingSortOption =
  | 'featured'
  | 'price_asc'
  | 'price_desc'
  | 'name_asc'
  | 'name_desc'
  | 'newest';

export type ListingViewMode = 'grid' | 'list';

const capacityCache = new WeakMap<ProductCardItem, number | null>();

/**
 * Extracts numeric LPH capacity from product metadata (name, modelNumber, shortDescription, specs).
 * Returns null if no explicit LPH figure is present.
 */
export function extractCapacityLph(product: ProductCardItem): number | null {
  if (capacityCache.has(product)) {
    return capacityCache.get(product) ?? null;
  }

  const hay = [
    product.name,
    product.modelNumber || '',
    product.shortDescription || '',
    product.specificationsSummary || '',
  ].join(' ');

  const match = hay.match(/\b(\d{1,3}(?:,\d{3})+|\d+(?:\.\d+)?)\s*lph\b/i);
  const parsed = match ? Number(match[1].replace(/,/g, '')) : NaN;
  const result = Number.isFinite(parsed) && parsed > 0 ? parsed : null;
  capacityCache.set(product, result);
  return result;
}

export function getCapacityBucketId(product: ProductCardItem): CapacityBucketId | null {
  const lph = extractCapacityLph(product);
  if (lph == null) return null;
  for (const bucket of CAPACITY_BUCKETS) {
    if (lph >= bucket.min && lph <= bucket.max) {
      return bucket.id;
    }
  }
  return null;
}

export function getEffectivePrice(product: ProductCardItem): number | null {
  if (product.unitPrice != null && Number.isFinite(product.unitPrice) && product.unitPrice > 0) {
    return product.unitPrice;
  }
  if (
    product.minVariantPrice != null &&
    Number.isFinite(product.minVariantPrice) &&
    product.minVariantPrice > 0
  ) {
    return product.minVariantPrice;
  }
  return null;
}

export function getCatalogPriceBounds(products: ProductCardItem[]): {
  min: number;
  max: number;
  hasPrices: boolean;
} {
  let min = Infinity;
  let max = -Infinity;
  for (const p of products) {
    const price = getEffectivePrice(p);
    if (price != null) {
      if (price < min) min = price;
      if (price > max) max = price;
    }
  }
  if (!Number.isFinite(min) || !Number.isFinite(max) || max <= 0) {
    return { min: 0, max: 0, hasPrices: false };
  }
  const roundedMin = Math.max(0, Math.floor(min / 500) * 500);
  const roundedMax = Math.ceil(max / 1000) * 1000;
  return {
    min: roundedMin,
    max: roundedMax > roundedMin ? roundedMax : roundedMin + 1000,
    hasPrices: true,
  };
}

export function extractStorageCapacity(product: ProductCardItem): string | null {
  const hay = [
    product.name,
    product.shortDescription || '',
    product.specificationsSummary || '',
  ].join(' ');
  const match = hay.match(/\b(\d+(?:\.\d+)?)\s*(?:l|ltr|litre|liter|litres|liters)\b(?:\s*storage|\s*tank)?/i);
  if (!match) return null;
  const num = Number(match[1]);
  if (!Number.isFinite(num) || num <= 0 || num > 5000) return null;
  return `${num} L`;
}

export function extractTechnologies(product: ProductCardItem): string[] {
  const hay = [
    product.name,
    product.shortDescription || '',
    product.specificationsSummary || '',
  ]
    .join(' ')
    .toUpperCase();
  const techs: string[] = [];
  if (/\bRO\b/.test(hay)) techs.push('RO');
  if (/\bUV\b/.test(hay)) techs.push('UV');
  if (/\bUF\b/.test(hay)) techs.push('UF');
  if (/\bALKALINE\b/.test(hay)) techs.push('Alkaline');
  if (/\bCOPPER\b/.test(hay)) techs.push('Copper');
  if (/\bHOT\b/.test(hay) && /\bCOLD\b/.test(hay)) techs.push('Hot & Cold');
  return techs;
}

export interface ProductFilterCriteria {
  query: string;
  categories: string[];
  brands: string[];
  capacities: CapacityBucketId[];
  availability: AvailabilityFilterId[];
  featuredOnly: boolean;
  priceMin: number | null;
  priceMax: number | null;
}

export function matchesProductFilters(
  product: ProductCardItem,
  criteria: ProductFilterCriteria,
  matchesQueryFn: (p: ProductCardItem, q: string) => boolean
): boolean {
  if (criteria.featuredOnly && !product.isFeatured) {
    return false;
  }
  if (criteria.categories.length > 0 && !criteria.categories.includes(product.category.slug)) {
    return false;
  }
  if (criteria.brands.length > 0 && !criteria.brands.includes(product.brand.slug)) {
    return false;
  }
  if (criteria.capacities.length > 0) {
    const bucket = getCapacityBucketId(product);
    if (!bucket || !criteria.capacities.includes(bucket)) {
      return false;
    }
  }
  if (criteria.availability.length > 0) {
    const isOut = product.availabilityStatus === 'out_of_stock';
    const isIn = product.availabilityStatus === 'in_stock';
    const matched =
      (criteria.availability.includes('in_stock') && isIn) ||
      (criteria.availability.includes('out_of_stock') && isOut);
    if (!matched) {
      return false;
    }
  }
  if (criteria.priceMin != null || criteria.priceMax != null) {
    const price = getEffectivePrice(product);
    if (price == null) return false;
    if (criteria.priceMin != null && price < criteria.priceMin) return false;
    if (criteria.priceMax != null && price > criteria.priceMax) return false;
  }
  if (criteria.query.trim() && !matchesQueryFn(product, criteria.query)) {
    return false;
  }
  return true;
}

export function sortProducts(
  list: ProductCardItem[],
  sort: ListingSortOption
): ProductCardItem[] {
  return [...list].sort((a, b) => {
    if (sort === 'name_asc') return a.name.localeCompare(b.name);
    if (sort === 'name_desc') return b.name.localeCompare(a.name);
    if (sort === 'newest') return b.id - a.id;
    if (sort === 'price_asc') {
      const pa = getEffectivePrice(a);
      const pb = getEffectivePrice(b);
      if (pa == null && pb == null) return a.name.localeCompare(b.name);
      if (pa == null) return 1;
      if (pb == null) return -1;
      if (pa !== pb) return pa - pb;
      return a.name.localeCompare(b.name);
    }
    if (sort === 'price_desc') {
      const pa = getEffectivePrice(a);
      const pb = getEffectivePrice(b);
      if (pa == null && pb == null) return a.name.localeCompare(b.name);
      if (pa == null) return 1;
      if (pb == null) return -1;
      if (pa !== pb) return pb - pa;
      return a.name.localeCompare(b.name);
    }
    if (a.isFeatured !== b.isFeatured) return a.isFeatured ? -1 : 1;
    return a.name.localeCompare(b.name);
  });
}
