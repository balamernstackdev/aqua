import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface HeroSlide {
  id: string;
  label: string;
  image: string;
  imageAlt: string;
  to: string;
}

const SLIDES: HeroSlide[] = [
  {
    id: 'complete-range',
    label: 'Domestic RO Systems',
    image: '/images/hero-banner-1.webp',
    imageAlt: 'Auro Water domestic RO purifiers and water treatment systems',
    to: '/categories/domestic-ro-systems',
  },
  {
    id: 'commercial-ro',
    label: 'Commercial & Industrial RO Plants',
    image: '/images/hero-banner-2.webp',
    imageAlt: 'Auro Water commercial skid-mounted and stainless steel RO purification plants',
    to: '/categories/commercial-industrial-ro',
  },
  {
    id: 'spares-filters',
    label: 'Standard Filtration Cartridges, Membranes, Pumps & RO Spares',
    image: '/images/hero-banner-4.webp',
    imageAlt: 'Auro Water filtration cartridges, booster pumps, and RO replacement spares',
    to: '/categories/domestic-spares-filters',
  },
  {
    id: 'water-dispensers',
    label: 'Stainless Steel Water Dispensers & Coolers',
    image: '/images/hero-banner-6.webp',
    imageAlt: 'Auro Water stainless steel drinking water coolers and commercial water dispensers',
    to: '/categories/water-dispensers',
  },
  {
    id: 'housings-cartridges',
    label: 'Filter Housings, Pleated Cartridges & Spanner Wrenches',
    image: '/images/hero-banner-9.jpg',
    imageAlt: 'Auro Water pleated sediment cartridges, filter cartridges, housing spanner wrench, and blue filter housing',
    to: '/categories/domestic-spares-filters',
  },
  {
    id: 'connectors-fittings',
    label: 'Quick-Connect Brass & Metal RO Fittings, Elbows & Fasteners',
    image: '/images/hero-banner-10.jpg',
    imageAlt: 'Auro Water metal and brass quick-connect RO connectors, elbow fittings, bolts, and washers',
    to: '/categories/industrial-spares-membranes',
  },
];

export function HeroSlider() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStartX = React.useRef<number | null>(null);

  useEffect(() => {
    if (paused) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const timer = setInterval(() => {
      setActive((prev) => (prev + 1) % SLIDES.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [paused]);

  function goPrev() {
    setActive((prev) => (prev - 1 + SLIDES.length) % SLIDES.length);
  }

  function goNext() {
    setActive((prev) => (prev + 1) % SLIDES.length);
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
      <h1 className="sr-only">
        Auro Water Domestic Purifiers, Commercial RO Plants, Dispensers and Genuine Spares
      </h1>

      <div className="mx-auto max-w-[1440px] px-4 pt-3 sm:px-6 sm:pt-4 lg:px-8">
        <div
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-[#0B1F33] shadow-[0_16px_40px_-20px_rgba(11,31,51,0.35)]"
        >
          {/* Clean Banner Image Layer (no overlay text or CTA buttons) */}
          <div className="relative min-h-[220px] sm:min-h-[380px] lg:min-h-[430px]">
            {SLIDES.map((slide, idx) => {
              const isActive = idx === active;
              return (
                <Link
                  key={slide.id}
                  to={slide.to}
                  tabIndex={isActive ? 0 : -1}
                  aria-hidden={!isActive}
                  aria-label={slide.label}
                  className={`absolute inset-0 block h-full w-full transition-opacity duration-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white ${
                    isActive ? 'opacity-100' : 'pointer-events-none opacity-0'
                  }`}
                >
                  <img
                    src={slide.image}
                    alt={slide.imageAlt}
                    loading={idx === 0 ? 'eager' : 'lazy'}
                    className="h-full w-full object-cover object-center"
                  />
                </Link>
              );
            })}

            {/* Bottom Controls: Slide Tabs + Prev/Next */}
            <div className="absolute bottom-3 right-4 z-20 flex items-center gap-2 sm:bottom-5 sm:right-6">
              <div
                role="tablist"
                aria-label="Banner slides"
                className="flex items-center gap-1.5 rounded-full bg-[#0B1F33]/65 px-2.5 py-1.5 backdrop-blur-sm"
              >
                {SLIDES.map((slide, idx) => (
                  <button
                    key={slide.id}
                    type="button"
                    role="tab"
                    aria-selected={idx === active}
                    aria-label={`Slide ${idx + 1}: ${slide.label}`}
                    onClick={() => setActive(idx)}
                    className={`h-2 rounded-full transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                      idx === active ? 'w-6 bg-white' : 'w-2 bg-white/50 hover:bg-white/80'
                    }`}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous slide"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/25 bg-[#0B1F33]/70 text-white backdrop-blur-sm transition-colors hover:bg-white hover:text-[#0B1F33] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:h-9 sm:w-9"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={goNext}
                aria-label="Next slide"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/25 bg-[#0B1F33]/70 text-white backdrop-blur-sm transition-colors hover:bg-white hover:text-[#0B1F33] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:h-9 sm:w-9"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
