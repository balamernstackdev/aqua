import { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { BrandSummary, CategorySummary } from '@/lib/types';
import { CategoryCard } from './CategoryCard';

interface CategoryCarouselProps {
  categories: CategorySummary[];
  brands: BrandSummary[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
}

export function CategoryCarousel({
  categories,
  brands,
  loading,
  error,
  onRetry,
}: CategoryCarouselProps) {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const totalCards = categories.length + 1; // real categories + Brands card

  function scrollByDirection(dir: -1 | 1) {
    const el = scrollRef.current;
    if (!el) return;
    const step = Math.max(280, Math.round(el.clientWidth * 0.72));
    el.scrollBy({ left: dir * step, behavior: 'smooth' });
  }

  // On desktop: show all 4 cards evenly when <=4 cards, or 5-column carousel when >=5
  const desktopGridClass =
    totalCards <= 4
      ? 'lg:grid lg:grid-cols-4 lg:gap-5 lg:overflow-visible lg:pb-0'
      : 'lg:grid-flow-col lg:auto-cols-[calc(20%-16px)] lg:gap-5';

  return (
    <section
      id="categories-section"
      aria-labelledby="home-categories-heading"
      className="relative mt-8 bg-white py-8 sm:mt-10 sm:py-10"
    >
      <div className="relative z-10 mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        {/* Heading Row */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <h2
                id="home-categories-heading"
                className="font-display text-2xl font-extrabold tracking-tight text-[#0B2038] sm:text-[30px]"
              >
                Shop by{' '}
                <span className="bg-gradient-to-r from-[#0066CC] via-[#007BFF] to-[#00C6FF] bg-clip-text text-transparent">
                  Category
                </span>
              </h2>
              {/* Small decorative water wave beside heading */}
              <svg
                aria-hidden="true"
                viewBox="0 0 64 14"
                fill="none"
                className="mt-1 hidden h-3 w-14 sm:block"
              >
                <defs>
                  <linearGradient id="catWaveAccent" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#007BFF" />
                    <stop offset="100%" stopColor="#00C6FF" />
                  </linearGradient>
                </defs>
                <path
                  d="M2 8 C12 2, 22 13, 32 7 C42 2, 52 13, 62 6"
                  stroke="url(#catWaveAccent)"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              </svg>
            </div>
            <p className="mt-1 text-sm text-[#64748B] sm:text-[15px]">
              Find the right water solution for your home, business, or institution.
            </p>
          </div>

          {/* Circular Prev / Next Carousel Navigation Buttons */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollByDirection(-1)}
              aria-label="Scroll categories left"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200/90 bg-white text-[#64748B] shadow-xs transition-all duration-200 hover:border-[#007BFF]/40 hover:text-[#007BFF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007BFF]"
            >
              <ChevronLeft className="h-4 w-4" strokeWidth={2.3} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => scrollByDirection(1)}
              aria-label="Scroll categories right"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200/90 bg-white text-[#0B2038] shadow-xs transition-all duration-200 hover:border-[#007BFF] hover:bg-[#007BFF] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007BFF]"
            >
              <ChevronRight className="h-4 w-4" strokeWidth={2.3} aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Loading Skeleton */}
        {loading ? (
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
            {[0, 1, 2, 3].map((k) => (
              <div
                key={k}
                className="h-[252px] animate-pulse rounded-[22px] border border-white/80 bg-gradient-to-br from-sky-100/70 via-white/80 to-blue-100/60 sm:h-[268px]"
              />
            ))}
          </div>
        ) : error ? (
          <div className="mt-6 rounded-2xl border border-orange-200 bg-white p-6 text-center text-sm text-slate-700 shadow-xs">
            <p>{error}</p>
            <button
              type="button"
              onClick={onRetry}
              className="mt-3 rounded-lg bg-[#007BFF] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0066CC]"
            >
              Retry
            </button>
          </div>
        ) : (
          <div
            ref={scrollRef}
            className={`no-scrollbar mt-6 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 ${desktopGridClass}`}
          >
            {categories.map((cat, idx) => (
              <div
                key={cat.slug}
                className="w-[82%] shrink-0 snap-start sm:w-[46%] md:w-[32%] lg:w-auto"
              >
                <CategoryCard category={cat} index={idx} />
              </div>
            ))}

            <div className="w-[82%] shrink-0 snap-start sm:w-[46%] md:w-[32%] lg:w-auto">
              <CategoryCard
                variant="brands"
                brands={brands}
                index={categories.length}
              />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
