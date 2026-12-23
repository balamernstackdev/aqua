import React from 'react';
import { ProductCard } from '@/components/product-card/ProductCard';
import { ProductCardSkeleton } from '@/components/product-card/ProductCardSkeleton';
import { ProductSectionHeader } from '@/components/product-card/ProductSectionHeader';
import type { ProductCardItem } from '@/lib/types';

interface PopularProductsProps {
  products: ProductCardItem[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  onPrefetch?: (slug: string) => void;
}

export function PopularProducts({
  products,
  loading,
  error,
  onRetry,
  onPrefetch,
}: PopularProductsProps) {
  return (
    <section
      id="popular-products"
      aria-labelledby="home-popular-heading"
      className="relative overflow-hidden bg-white py-5 lg:py-10"
    >
      <div className="relative z-10 mx-auto max-w-[1440px] px-2 min-[360px]:px-3 sm:px-6 lg:px-8">
        <ProductSectionHeader
          id="home-popular-heading"
          titlePrefix="Popular"
          titleAccent="Products"
          icon="droplet"
          viewAllTo="/products"
          viewAllLabel="View All Products"
        />

        {loading ? (
          <ProductCardSkeleton count={8} columns={4} />
        ) : error ? (
          <div className="rounded-[14px] border border-orange-200 bg-white/95 p-6 text-center text-sm text-slate-700 shadow-xs">
            <p>{error}</p>
            <button
              type="button"
              onClick={onRetry}
              className="mt-3 rounded-[10px] bg-gradient-to-r from-[#0056D6] to-[#007BFF] px-5 py-2 text-xs font-semibold text-white shadow-sm hover:opacity-95"
            >
              Retry
            </button>
          </div>
        ) : products.length === 0 ? (
          <div className="rounded-[14px] border border-[#D6E8F5] bg-white/95 p-10 text-center text-sm text-[#64748B]">
            No products are currently available.
          </div>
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
    </section>
  );
}
