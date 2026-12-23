import React from 'react';
import type { BrandSummary } from '@/lib/types';
import { BrandCard } from './BrandCard';

interface BrandCarouselProps {
  brands: BrandSummary[];
  scrollerRef: React.RefObject<HTMLDivElement | null>;
  onScroll: () => void;
  revealed: boolean;
}

export function BrandCarousel({
  brands,
  scrollerRef,
  onScroll,
  revealed,
}: BrandCarouselProps) {
  return (
    <div
      ref={scrollerRef}
      onScroll={onScroll}
      className="no-scrollbar relative z-10 -mx-1 flex snap-x snap-mandatory gap-2.5 overflow-x-auto px-1 pb-2 pt-1 scroll-smooth sm:gap-3 md:gap-4"
      role="region"
      aria-label="Brand carousel"
    >
      {brands.map((brand, idx) => (
        <BrandCard
          key={brand.slug}
          brand={brand}
          index={idx}
          revealed={revealed}
        />
      ))}
    </div>
  );
}
