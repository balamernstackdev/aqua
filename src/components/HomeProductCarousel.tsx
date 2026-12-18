import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import type { ProductCardItem } from '@/lib/types';
import { ProductCard } from './ProductCard';

interface HomeProductCarouselProps {
  id?: string;
  eyebrow: string;
  title: string;
  viewAllTo: string;
  viewAllLabel?: string;
  products: ProductCardItem[];
}

export function HomeProductCarousel({
  id,
  eyebrow,
  title,
  viewAllTo,
  viewAllLabel = 'View all',
  products,
}: HomeProductCarouselProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateScrollButtons = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 8);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 8);
  }, []);

  useEffect(() => {
    updateScrollButtons();
    window.addEventListener('resize', updateScrollButtons, { passive: true });
    return () => window.removeEventListener('resize', updateScrollButtons);
  }, [products.length, updateScrollButtons]);

  function scrollByCards(direction: -1 | 1) {
    const el = scrollerRef.current;
    if (!el) return;
    const step = Math.max(280, Math.round(el.clientWidth * 0.78));
    el.scrollBy({ left: direction * step, behavior: 'smooth' });
  }

  if (products.length === 0) return null;

  return (
    <section id={id} className="scroll-mt-40 mx-auto max-w-[1440px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#0369A1]">{eyebrow}</p>
          <h2 className="mt-1 font-display text-lg font-bold tracking-tight text-slate-800 sm:text-2xl sm:text-[#0F172A]">
            {title}
          </h2>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="hidden items-center gap-1.5 sm:flex">
            <button
              type="button"
              onClick={() => scrollByCards(-1)}
              disabled={!canScrollLeft}
              aria-label={`Scroll ${title} left`}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-[#172338] shadow-sm transition-colors hover:border-[#0369A1]/40 hover:bg-[#E0F2FE] hover:text-[#0369A1] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => scrollByCards(1)}
              disabled={!canScrollRight}
              aria-label={`Scroll ${title} right`}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-[#172338] shadow-sm transition-colors hover:border-[#0369A1]/40 hover:bg-[#E0F2FE] hover:text-[#0369A1] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <Link
            to={viewAllTo}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#0369A1]/25 bg-[#F7FBFF] px-3.5 py-2 text-xs font-semibold text-[#0369A1] transition-colors hover:bg-[#0369A1] hover:text-white sm:text-sm"
          >
            <span>{viewAllLabel}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>

      <div
        ref={scrollerRef}
        onScroll={updateScrollButtons}
        className="no-scrollbar -mx-1 flex snap-x snap-mandatory gap-4 overflow-x-auto px-1 pb-2 scroll-smooth"
      >
        {products.map((product) => (
          <div key={product.slug} className="w-[172px] shrink-0 snap-start sm:w-[270px]">
            <ProductCard product={product} />
          </div>
        ))}
      </div>
    </section>
  );
}
