import React from 'react';
import type { ProductCardItem } from '@/lib/types';
import { ProductCard } from '@/components/product-card/ProductCard';
import type { ListingViewMode } from './productListingUtils';

interface ProductGridProps {
  products: ProductCardItem[];
  viewMode?: ListingViewMode;
  columns?: 3 | 4;
  cardVariant?: 'default' | 'category';
}

export function ProductGrid({
  products,
  columns = 4,
}: ProductGridProps) {
  return (
    <div
      className={`grid grid-cols-2 items-stretch gap-[6px] transition-opacity duration-200 min-[360px]:gap-2 min-[431px]:gap-2.5 md:gap-3 ${
        columns === 4
          ? 'md:grid-cols-3 lg:grid-cols-4 lg:gap-4 xl:gap-5'
          : 'md:grid-cols-3 lg:gap-4'
      }`}
    >
      {products.map((product, idx) => (
        <ProductCard
          key={product.slug}
          product={product}
          index={idx}
        />
      ))}
    </div>
  );
}
