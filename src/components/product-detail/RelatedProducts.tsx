import React from 'react';
import { ProductCard } from '@/components/product-card/ProductCard';
import { ProductSectionHeader } from '@/components/product-card/ProductSectionHeader';
import type { ProductCardItem } from '@/lib/types';

interface RelatedProductsProps {
  products: ProductCardItem[];
  categoryName: string;
  categorySlug: string;
}

export function RelatedProducts({
  products,
  categoryName,
  categorySlug,
}: RelatedProductsProps) {
  if (!products || products.length === 0) return null;

  return (
    <section
      aria-labelledby="pdp-related-heading"
      className="mt-6 border-t border-[#D6E8F5] pt-6 sm:mt-8 sm:pt-7"
    >
      <ProductSectionHeader
        id="pdp-related-heading"
        titlePrefix="Related"
        titleAccent="Products"
        icon="droplet"
        viewAllTo={`/categories/${categorySlug}`}
        viewAllLabel={`View All in ${categoryName}`}
      />

      <div className="grid grid-cols-2 items-stretch gap-[6px] min-[360px]:gap-2 min-[431px]:gap-2.5 md:grid-cols-3 md:gap-3 lg:grid-cols-4 lg:gap-4 xl:gap-5">
        {products.map((rel, idx) => (
          <ProductCard key={rel.slug} product={rel} index={idx} />
        ))}
      </div>
    </section>
  );
}
