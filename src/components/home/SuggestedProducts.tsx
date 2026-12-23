import React from 'react';
import { ProductCard } from '@/components/product-card/ProductCard';
import { ProductCardSkeleton } from '@/components/product-card/ProductCardSkeleton';
import { ProductSectionHeader } from '@/components/product-card/ProductSectionHeader';
import type { ProductCardItem } from '@/lib/types';

interface SuggestedProductsProps {
  products: ProductCardItem[];
  categorySlug: string;
  loading?: boolean;
  onPrefetch?: (slug: string) => void;
}

export function SuggestedProducts({
  products,
  categorySlug,
  loading = false,
  onPrefetch,
}: SuggestedProductsProps) {
  if (!loading && products.length === 0) {
    return null;
  }

  return (
    <div className="relative mt-5 rounded-[14px] border border-slate-200/80 bg-white p-2.5 shadow-[0_6px_22px_-16px_rgba(11,32,56,0.12)] sm:mt-6 sm:rounded-[18px] sm:p-4 lg:p-5">
      <div className="relative z-10">
        <ProductSectionHeader
          id="home-suggested-heading"
          titlePrefix="Suggested Products from"
          titleAccent="Our Catalogue"
          icon="bag"
          viewAllTo={`/categories/${categorySlug}`}
          viewAllLabel="View All Products"
        />

        {loading ? (
          <ProductCardSkeleton count={4} columns={4} />
        ) : (
          <div className="grid grid-cols-2 items-stretch gap-[6px] min-[360px]:gap-2 min-[431px]:gap-2.5 md:grid-cols-3 md:gap-3 lg:grid-cols-4 lg:gap-4 xl:gap-5">
            {products.map((product, idx) => (
              <ProductCard
                key={product.slug}
                product={product}
                index={idx}
                onPrefetch={onPrefetch}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
