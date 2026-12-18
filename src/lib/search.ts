import type { ProductCardItem } from './types';

const haystackCache = new WeakMap<ProductCardItem, string>();

export function tokenizeQuery(rawQuery: string): string[] {
  return rawQuery
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean);
}

/**
 * Returns true if every whitespace-separated token in rawQuery appears in haystack.
 */
export function matchesTokens(haystack: string, rawQuery: string): boolean {
  const tokens = tokenizeQuery(rawQuery);
  if (tokens.length === 0) return true;
  const normalized = haystack.toLowerCase();
  return tokens.every((token) => normalized.includes(token));
}

export function buildProductSearchHaystack(product: ProductCardItem): string {
  const cached = haystackCache.get(product);
  if (cached !== undefined) return cached;

  const useCasesText = (product.useCases || []).join(' ');
  const built = [
    product.name,
    product.sku || '',
    product.modelNumber || '',
    product.shortDescription || '',
    product.category.name,
    product.brand.name,
    useCasesText,
    product.specificationsSummary || '',
  ]
    .join(' ')
    .toLowerCase();

  haystackCache.set(product, built);
  return built;
}

export function matchesProductQuery(product: ProductCardItem, rawQuery: string): boolean {
  const tokens = tokenizeQuery(rawQuery);
  if (tokens.length === 0) return true;
  const haystack = buildProductSearchHaystack(product);
  return tokens.every((token) => haystack.includes(token));
}
