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
      className="bg-white pb-5 pt-4 lg:pb-10 lg:pt-8"
    >
      <div className="mx-auto max-w-[1440px] px-2 min-[360px]:px-3 sm:px-6 lg:px-8">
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
          <div className="grid grid-cols-2 items-stretch gap-[6px] min-[360px]:gap-2 min-[431px]:gap-2.5 md:grid-cols-3 md:gap-3 lg:grid-cols-4 lg:gap-4 xl:gap-5">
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
