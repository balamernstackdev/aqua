import React from 'react';
import { ProductCard } from '@/components/product-card/ProductCard';
import { ProductCardSkeleton } from '@/components/product-card/ProductCardSkeleton';
import { ProductSectionHeader } from '@/components/product-card/ProductSectionHeader';
import type { ProductCardItem } from '@/lib/types';

interface FeaturedProductsProps {
  products: ProductCardItem[];
  loading: boolean;
  error: string | null;
  onPrefetch?: (slug: string) => void;
}

export function FeaturedProducts({
  products,
  loading,
  error,
  onPrefetch,
}: FeaturedProductsProps) {
  if (!loading && (error || products.length === 0)) {
    return null;
  }

  return (
    <section
      id="featured-products"
      aria-labelledby="home-featured-heading"
      className="bg-white pb-8 pt-6 sm:pb-10 sm:pt-8"
    >
      <div className="mx-auto max-w-[1440px] px-4 md:px-5 lg:px-6 xl:px-8">
        <ProductSectionHeader
          id="home-featured-heading"
          titlePrefix="Featured"
          titleAccent="Products"
          icon="crown"
          viewAllTo="/products?featured=true"
          viewAllLabel="View All Featured"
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
                showFeaturedBadge
                onPrefetch={onPrefetch}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
