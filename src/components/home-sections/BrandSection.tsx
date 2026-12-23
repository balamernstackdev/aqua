import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import type { BrandSummary } from '@/lib/types';
import { AnimatedWaterBackground } from './AnimatedWaterBackground';
import { BrandCarousel } from './BrandCarousel';
import { SectionHeader } from './SectionHeader';

interface BrandSectionProps {
  brands: BrandSummary[];
}

export function BrandSection({ brands }: BrandSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const [revealed, setRevealed] = useState(true);

  const visibleBrands = useMemo(() => {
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

  const updateScrollButtons = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 8);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 8);
  }, []);

  useEffect(() => {
    updateScrollButtons();
    const timer = window.setTimeout(updateScrollButtons, 150);
    window.addEventListener('resize', updateScrollButtons, { passive: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('resize', updateScrollButtons);
    };
  }, [visibleBrands.length, updateScrollButtons]);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof window === 'undefined' || !('IntersectionObserver' in window)) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          el.dataset.inview = entry.isIntersecting ? 'true' : 'false';
          if (entry.isIntersecting) setRevealed(true);
        }
      },
      { threshold: 0.08, rootMargin: '60px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const scrollStrip = (direction: -1 | 1) => {
    const el = scrollerRef.current;
    if (!el) return;
    const step = Math.max(260, Math.round(el.clientWidth * 0.8));
    el.scrollBy({ left: direction * step, behavior: 'smooth' });
  };

  if (visibleBrands.length === 0) return null;

  return (
    <section
      ref={sectionRef}
      id="brands-strip"
      data-inview="true"
      aria-labelledby="home-brands-strip-heading"
      className="scroll-mt-40 mx-auto max-w-[1440px] px-3 pt-5 sm:px-5 sm:pt-6 lg:px-6 xl:px-8"
    >
      <div
        className="relative overflow-hidden rounded-[16px] border border-[#CBE8FA] p-3.5 shadow-[0_12px_32px_-20px_rgba(0,86,214,0.2)] sm:rounded-[20px] sm:p-5 lg:p-6 xl:p-7"
        style={{
          background:
            'linear-gradient(148deg, #F5FBFF 0%, #EAF7FF 52%, #DCF3FF 100%)',
        }}
      >
        <AnimatedWaterBackground variant="brands" />

        <SectionHeader
          id="home-brands-strip-heading"
          eyebrow="Browse by Brand"
          eyebrowTone="green"
          titlePrefix="Trusted Water Purification &"
          titleAccent="Spare Brands"
          rightSlot={
            <>
              <div className="hidden items-center gap-1.5 sm:flex">
                <button
                  type="button"
                  onClick={() => scrollStrip(-1)}
                  disabled={!canScrollLeft}
                  aria-label="Scroll brands left"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#D6E8F5] bg-white text-[#0B2038] shadow-xs transition-all hover:border-[#007BFF] hover:bg-[#EAF7FF] hover:text-[#007BFF] disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007BFF]"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollStrip(1)}
                  disabled={!canScrollRight}
                  aria-label="Scroll brands right"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#D6E8F5] bg-white text-[#0B2038] shadow-xs transition-all hover:border-[#007BFF] hover:bg-[#EAF7FF] hover:text-[#007BFF] disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007BFF]"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <Link
                to="/brands"
                className="group inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-[10px] bg-gradient-to-r from-[#007BFF] to-[#0056D6] px-3.5 text-[13px] font-semibold text-white shadow-[0_6px_16px_-6px_rgba(0,86,214,0.58)] transition-all duration-200 hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007BFF] focus-visible:ring-offset-2 sm:px-4 sm:text-[13.5px]"
              >
                <span>View All Brands</span>
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
            </>
          }
        />

        <BrandCarousel
          brands={visibleBrands}
          scrollerRef={scrollerRef}
          onScroll={updateScrollButtons}
          revealed={revealed}
        />
      </div>
    </section>
  );
}
