import React from 'react';
import type { ProductCardItem } from '@/lib/types';
import { ProductCard } from '@/components/product-card/ProductCard';
import { ProductListView } from '@/components/product-card/ProductListView';
import type { ListingViewMode } from './productListingUtils';

interface ProductGridProps {
  products: ProductCardItem[];
  viewMode?: ListingViewMode;
  columns?: 3 | 4;
  cardVariant?: 'default' | 'category';
}

export function ProductGrid({
  products,
  viewMode = 'grid',
  columns = 4,
}: ProductGridProps) {
  if (viewMode === 'list') {
    return (
      <div className="space-y-3 transition-opacity duration-200">
        {products.map((product, idx) => (
          <ProductListView key={product.slug} product={product} index={idx} />
        ))}
      </div>
    );
  }

  return (
    <div
      className={`grid grid-cols-2 items-stretch gap-2 transition-opacity duration-200 min-[431px]:gap-2.5 md:gap-3 ${
        columns === 4
          ? 'md:grid-cols-3 lg:grid-cols-4 lg:gap-4'
          : 'md:grid-cols-3 lg:gap-4'
      }`}
    >
      {products.map((product, idx) => (
        <ProductCard key={product.slug} product={product} index={idx} />
      ))}
    </div>
  );
}
