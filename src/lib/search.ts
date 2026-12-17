import type { ProductCardItem } from './types';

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
  const useCasesText = (product.useCases || []).join(' ');
  return [
    product.name,
    product.sku || '',
    product.modelNumber || '',
    product.shortDescription || '',
    product.category.name,
    product.brand.name,
    useCasesText,
    product.specificationsSummary || '',
  ].join(' ');
}

export function matchesProductQuery(product: ProductCardItem, rawQuery: string): boolean {
  if (!rawQuery.trim()) return true;
  return matchesTokens(buildProductSearchHaystack(product), rawQuery);
}
