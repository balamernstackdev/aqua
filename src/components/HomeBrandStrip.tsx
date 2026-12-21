import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import type { BrandSummary } from '@/lib/types';
import { BrandLogo } from './BrandLogo';

interface HomeBrandStripProps {
  brands: BrandSummary[];
}

export function HomeBrandStrip({ brands }: HomeBrandStripProps) {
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
  }, [brands.length, updateScrollButtons]);

  function scrollStrip(direction: -1 | 1) {
    const el = scrollerRef.current;
    if (!el) return;
    const step = Math.max(260, Math.round(el.clientWidth * 0.75));
    el.scrollBy({ left: direction * step, behavior: 'smooth' });
  }

  const visibleBrands = React.useMemo(() => {
    return [...brands]
      .filter((b) => b.productCount > 0)
      .sort((a, b) => {
        const aHasLogo = a.logoUrl ? 1 : 0;
        const bHasLogo = b.logoUrl ? 1 : 0;
        if (bHasLogo !== aHasLogo) return bHasLogo - aHasLogo;
        return b.productCount - a.productCount;
      })
      .slice(0, 18);
  }, [brands]);

  if (visibleBrands.length === 0) return null;

  return (
    <section
      id="brands-strip"
      aria-labelledby="home-brands-strip-heading"
      className="scroll-mt-40 bg-white"
    >
      <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 sm:py-9 lg:px-8">
        <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#009B1C]">
              Browse by Brand
            </p>
            <h2
              id="home-brands-strip-heading"
              className="mt-1 font-display text-2xl font-bold tracking-tight text-[#172338] sm:text-3xl"
            >
              Trusted Water Purification &amp; Spare Brands
            </h2>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="hidden items-center gap-1.5 sm:flex">
              <button
                type="button"
                onClick={() => scrollStrip(-1)}
                disabled={!canScrollLeft}
                aria-label="Scroll brands left"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-[#172338] shadow-sm transition-colors hover:border-[#0369A1]/40 hover:bg-[#E0F2FE] hover:text-[#0369A1] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => scrollStrip(1)}
                disabled={!canScrollRight}
                aria-label="Scroll brands right"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-[#172338] shadow-sm transition-colors hover:border-[#0369A1]/40 hover:bg-[#E0F2FE] hover:text-[#0369A1] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <Link
              to="/brands"
              className="inline-flex items-center gap-1.5 rounded-lg text-sm font-semibold text-[#0369A1] transition-colors hover:text-[#075985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1] focus-visible:ring-offset-2"
            >
              <span>View all brands</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div
          ref={scrollerRef}
          onScroll={updateScrollButtons}
          className="no-scrollbar -mx-1 flex snap-x snap-mandatory gap-3.5 overflow-x-auto px-1 pb-2 scroll-smooth"
        >
          {visibleBrands.map((brand) => (
            <Link
              key={brand.slug}
              to={`/brands/${brand.slug}`}
              className="group flex w-[205px] shrink-0 snap-start items-center gap-3 rounded-xl border border-slate-200/90 bg-white p-3 shadow-sm transition-all hover:-translate-y-0.5 hover:border-[#0369A1]/45 hover:shadow-md sm:w-[220px]"
            >
              <BrandLogo
                slug={brand.slug}
                name={brand.name}
                logoUrl={brand.logoUrl}
                logoAlt={brand.logoAlt}
                size="sm"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate font-display text-sm font-bold text-slate-900 group-hover:text-[#0369A1]">
                  {brand.name}
                </p>
                <p className="text-[11px] font-medium text-slate-500">
                  {brand.productCount} {brand.productCount === 1 ? 'product' : 'products'}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
