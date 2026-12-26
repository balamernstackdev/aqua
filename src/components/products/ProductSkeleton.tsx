import React from 'react';
import { ProductCardSkeleton } from '@/components/product-card/ProductCardSkeleton';
import type { ListingViewMode } from './productListingUtils';

interface ProductSkeletonProps {
  viewMode?: ListingViewMode;
  count?: number;
  columns?: 3 | 4;
}

export function ProductSkeleton({
  viewMode = 'grid',
  count = 12,
  columns = 4,
}: ProductSkeletonProps) {
  return <ProductCardSkeleton viewMode={viewMode} count={count} columns={columns} />;
}
