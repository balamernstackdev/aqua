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
    <div className="relative mt-6 rounded-[18px] border border-slate-200/80 bg-white p-4 shadow-[0_6px_22px_-16px_rgba(11,32,56,0.12)] sm:p-5">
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
          <div className="grid grid-cols-1 items-stretch gap-3 min-[420px]:grid-cols-2 md:grid-cols-3 md:gap-4 xl:grid-cols-4 xl:gap-5">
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
