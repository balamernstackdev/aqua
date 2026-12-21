import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { apiFetch } from '@/lib/api';

export interface HeroBannerSlide {
  id: string;
  headlineTop: string;
  headlineAccent: string;
  description: string;
  imageUrl: string;
  imageAlt: string;
  primaryCtaLabel: string;
  primaryCtaTo: string;
  secondaryCtaLabel: string;
  secondaryCtaTo: string;
  isActive?: boolean;
  displayOrder?: number;
}

export const HERO_BANNERS_CACHE_KEY = 'auro_water_hero_banners_v1';

const DEFAULT_SLIDES: HeroBannerSlide[] = [
  {
    id: 'better-water',
    headlineTop: 'Better Water,',
    headlineAccent: 'Made Simple',
    description:
      'Reliable, high-performance water purifiers for homes, businesses and industry.',
    imageUrl: '/images/hero-banner-1.webp',
    imageAlt: 'Auro Water domestic RO purifiers and water treatment systems',
    primaryCtaLabel: 'Explore Home Purifiers',
    primaryCtaTo: '/categories/domestic-ro-systems',
    secondaryCtaLabel: 'Commercial Solutions',
    secondaryCtaTo: '/categories/commercial-industrial-ro',
  },
  {
    id: 'commercial-ro',
    headlineTop: 'Commercial RO,',
    headlineAccent: 'Built to Scale',
    description:
      'High-capacity 100–8000 LPH RO plants, pre-treatment vessels and industrial membranes.',
    imageUrl: '/images/hero-banner-2.webp',
    imageAlt: 'Auro Water commercial skid-mounted and stainless steel RO purification plants',
    primaryCtaLabel: 'Explore Commercial RO',
    primaryCtaTo: '/categories/commercial-industrial-ro',
    secondaryCtaLabel: 'Get Product Guidance',
    secondaryCtaTo: '/enquiry',
  },
  {
    id: 'spares-filters',
    headlineTop: 'Genuine Spares,',
    headlineAccent: 'Always Ready',
    description:
      'Standard 10" and 20" filter cartridges, housings, RO membranes, pumps and fittings.',
    imageUrl: '/images/hero-banner-9.jpg',
    imageAlt:
      'Auro Water pleated sediment cartridges, filter cartridges, housing spanner wrench, and blue filter housing',
    primaryCtaLabel: 'Shop Spares & Filters',
    primaryCtaTo: '/categories/domestic-spares-filters',
    secondaryCtaLabel: 'Industrial Spares',
    secondaryCtaTo: '/categories/industrial-spares-membranes',
  },
  {
    id: 'water-dispensers',
    headlineTop: 'Drinking Water,',
    headlineAccent: 'On Demand',
    description:
      'Stainless steel water dispensers and coolers for offices, schools, clinics and campuses.',
    imageUrl: '/images/hero-banner-6.webp',
    imageAlt: 'Auro Water stainless steel drinking water coolers and commercial water dispensers',
    primaryCtaLabel: 'Explore Dispensers',
    primaryCtaTo: '/categories/water-dispensers',
    secondaryCtaLabel: 'Get Product Guidance',
    secondaryCtaTo: '/enquiry',
  },
  {
    id: 'connectors-fittings',
    headlineTop: 'Precision Fittings,',
    headlineAccent: 'Built to Last',
    description:
      'Metal and brass quick-connect RO adapters, elbows and mounting hardware for every build.',
    imageUrl: '/images/hero-banner-10.jpg',
    imageAlt:
      'Auro Water metal and brass quick-connect RO connectors, elbow fittings, bolts, and washers',
    primaryCtaLabel: 'Shop Industrial Spares',
    primaryCtaTo: '/categories/industrial-spares-membranes',
    secondaryCtaLabel: 'Browse All Products',
    secondaryCtaTo: '/products',
  },
];

function readCachedBanners(): HeroBannerSlide[] | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(HERO_BANNERS_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { savedAt: number; items: HeroBannerSlide[] };
    if (
      !parsed ||
      !Array.isArray(parsed.items) ||
      parsed.items.length === 0 ||
      Date.now() - parsed.savedAt > 3 * 60 * 1000
    ) {
      return null;
    }
    return parsed.items;
  } catch {
    return null;
  }
}

export function clearHeroBannersCache(): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.removeItem(HERO_BANNERS_CACHE_KEY);
  } catch {
    // ignore storage errors
  }
}

export function HeroSlider() {
  const [slides, setSlides] = useState<HeroBannerSlide[]>(
    () => readCachedBanners() || DEFAULT_SLIDES
  );
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStartX = React.useRef<number | null>(null);

  useEffect(() => {
    let mounted = true;
    apiFetch('/api/banners', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { items?: HeroBannerSlide[] } | null) => {
        if (!mounted || !data?.items || data.items.length === 0) return;
        setSlides(data.items);
        setActive((prev) => (prev >= data.items!.length ? 0 : prev));
        try {
          window.sessionStorage.setItem(
            HERO_BANNERS_CACHE_KEY,
            JSON.stringify({ savedAt: Date.now(), items: data.items })
          );
        } catch {
          // ignore quota errors
        }
      })
      .catch(() => {
        // Keep cached/default slides silently
      });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (paused || slides.length <= 1) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const timer = setInterval(() => {
      setActive((prev) => (prev + 1) % slides.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [paused, slides.length]);

  function goPrev() {
    setActive((prev) => (prev - 1 + slides.length) % slides.length);
  }

  function goNext() {
    setActive((prev) => (prev + 1) % slides.length);
  }

  function handleTouchStart(e: React.TouchEvent<HTMLDivElement>) {
    touchStartX.current = e.touches[0]?.clientX ?? null;
    setPaused(true);
  }

  function handleTouchEnd(e: React.TouchEvent<HTMLDivElement>) {
    const startX = touchStartX.current;
    touchStartX.current = null;
    setPaused(false);
    if (startX == null) return;
    const endX = e.changedTouches[0]?.clientX;
    if (endX == null) return;
    const delta = endX - startX;
    if (Math.abs(delta) > 40) {
      if (delta < 0) goNext();
      else goPrev();
    }
  }

  const safeActive = active < slides.length ? active : 0;
  const current = slides[safeActive] || DEFAULT_SLIDES[0];

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Auro Water featured products"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      className="bg-white"
    >
      <div className="mx-auto max-w-[1440px] px-4 pt-2 sm:px-6 lg:px-8">
        <div
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="relative overflow-hidden rounded-2xl border border-[#CBE7FA] bg-gradient-to-br from-[#DEF4FF] via-[#ECF9FF] to-[#C2EBFF] shadow-[0_14px_34px_-18px_rgba(11,31,51,0.22)] sm:rounded-3xl"
        >
          {/* Subtle aqua water sheen */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_12%_20%,rgba(255,255,255,0.75),transparent_50%),radial-gradient(circle_at_85%_85%,rgba(8,120,209,0.16),transparent_55%)]"
          />

          <div className="relative z-10 grid items-center gap-5 px-5 py-6 sm:px-8 sm:py-7 lg:grid-cols-12 lg:gap-7 lg:px-11 lg:py-8">
            {/* Left Copy & CTAs */}
            <div className="lg:col-span-5">
              {safeActive === 0 ? (
                <h1 className="font-display text-3xl font-extrabold leading-[1.1] tracking-tight text-[#0B1F33] sm:text-4xl lg:text-[44px]">
                  <span className="block">{current.headlineTop}</span>
                  {current.headlineAccent && (
                    <span className="relative inline-block">
                      {current.headlineAccent}
                      <svg
                        viewBox="0 0 180 12"
                        fill="none"
                        aria-hidden="true"
                        className="mt-0.5 h-2.5 w-full text-[#059669]"
                      >
                        <path
                          d="M3 8.5C45 2.5 125 2 177 6.5"
                          stroke="currentColor"
                          strokeWidth="4.2"
                          strokeLinecap="round"
                        />
                      </svg>
                    </span>
                  )}
                </h1>
              ) : (
                <h2 className="font-display text-3xl font-extrabold leading-[1.1] tracking-tight text-[#0B1F33] sm:text-4xl lg:text-[44px]">
                  <span className="block">{current.headlineTop}</span>
                  {current.headlineAccent && (
                    <span className="relative inline-block">
                      {current.headlineAccent}
                      <svg
                        viewBox="0 0 180 12"
                        fill="none"
                        aria-hidden="true"
                        className="mt-0.5 h-2.5 w-full text-[#059669]"
                      >
                        <path
                          d="M3 8.5C45 2.5 125 2 177 6.5"
                          stroke="currentColor"
                          strokeWidth="4.2"
                          strokeLinecap="round"
                        />
                      </svg>
                    </span>
                  )}
                </h2>
              )}

              {current.description && (
                <p className="mt-3 max-w-md text-sm leading-relaxed text-[#1E3A5F] sm:text-base">
                  {current.description}
                </p>
              )}

              <div className="mt-5 flex flex-wrap items-center gap-2.5 sm:mt-6 sm:gap-3">
                <Link
                  to={current.primaryCtaTo || '/products'}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#0878D1] px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#0663AE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0878D1] focus-visible:ring-offset-2 sm:text-sm"
                >
                  <span>{current.primaryCtaLabel}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>

                {current.secondaryCtaLabel && current.secondaryCtaTo && (
                  <Link
                    to={current.secondaryCtaTo}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#0B1F33]/20 bg-white/95 px-5 py-2.5 text-xs font-semibold text-[#0B1F33] shadow-xs transition-colors hover:border-[#0878D1] hover:text-[#0878D1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0878D1] focus-visible:ring-offset-2 sm:text-sm"
                  >
                    <span>{current.secondaryCtaLabel}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                )}
              </div>
            </div>

            {/* Right Full-Visibility Product Banner Frame (object-contain prevents edge cropping) */}
            <div className="relative lg:col-span-7">
              <div className="relative aspect-[3/1] w-full overflow-hidden rounded-2xl border border-white/90 bg-white/80 shadow-[0_14px_32px_-16px_rgba(11,31,51,0.22)]">
                {slides.map((slide, idx) => {
                  const isActive = idx === safeActive;
                  return (
                    <Link
                      key={slide.id}
                      to={slide.primaryCtaTo || '/products'}
                      tabIndex={isActive ? 0 : -1}
                      aria-hidden={!isActive}
                      aria-label={`${slide.headlineTop} ${slide.headlineAccent}`.trim()}
                      className={`absolute inset-0 flex h-full w-full items-center justify-center transition-opacity duration-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0878D1] ${
                        isActive ? 'z-10 opacity-100' : 'pointer-events-none z-0 opacity-0'
                      }`}
                    >
                      <img
                        src={slide.imageUrl}
                        alt={slide.imageAlt || slide.headlineTop}
                        loading={idx === 0 ? 'eager' : 'lazy'}
                        className="h-full w-full object-contain object-center"
                      />
                    </Link>
                  );
                })}
              </div>

              {/* Carousel Controls */}
              {slides.length > 1 && (
                <div className="mt-3 flex items-center justify-between gap-3">
                  <div
                    role="tablist"
                    aria-label="Hero banner slides"
                    className="flex items-center gap-1.5"
                  >
                    {slides.map((slide, idx) => (
                      <button
                        key={slide.id}
                        type="button"
                        role="tab"
                        aria-selected={idx === safeActive}
                        aria-label={`Slide ${idx + 1}: ${slide.headlineTop}`}
                        onClick={() => setActive(idx)}
                        className={`h-2 rounded-full transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0878D1] ${
                          idx === safeActive
                            ? 'w-7 bg-[#0878D1]'
                            : 'w-2 bg-[#0B1F33]/25 hover:bg-[#0B1F33]/50'
                        }`}
                      />
                    ))}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={goPrev}
                      aria-label="Previous slide"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#0B1F33]/15 bg-white/90 text-[#0B1F33] shadow-xs transition-colors hover:border-[#0878D1] hover:text-[#0878D1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0878D1]"
                    >
                      <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={goNext}
                      aria-label="Next slide"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#0B1F33]/15 bg-white/90 text-[#0B1F33] shadow-xs transition-colors hover:border-[#0878D1] hover:text-[#0878D1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0878D1]"
                    >
                      <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
