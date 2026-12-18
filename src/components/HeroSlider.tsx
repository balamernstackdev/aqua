import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface HeroSlide {
  image: string;
  imageAlt: string;
  href: string;
  label: string;
}

const SLIDES: HeroSlide[] = [
  {
    image: '/images/hero-banner-1.webp',
    imageAlt: 'Auro Water modern digital countertop and RO water purifiers',
    href: '/categories/domestic-ro-systems',
    label: 'Explore Countertop and Domestic RO Water Purifiers',
  },
  {
    image: '/images/hero-banner-2.webp',
    imageAlt: 'Auro Water commercial skid-mounted and stainless steel RO purification plants',
    href: '/categories/commercial-industrial-ro',
    label: 'Explore Commercial RO Systems and Skid Plants',
  },
  {
    image: '/images/hero-banner-3.webp',
    imageAlt: 'Auro Water translucent cabinet and wall-mounted domestic RO purifiers',
    href: '/categories/domestic-ro-systems',
    label: 'Browse Domestic RO Purifier Models',
  },
  {
    image: '/images/hero-banner-4.webp',
    imageAlt: 'Auro Water filtration cartridges, booster pumps, alkaline mineral balls, and RO spares',
    href: '/categories/domestic-spares-filters',
    label: 'Shop Domestic Spares and Filtration Cartridges',
  },
  {
    image: '/images/hero-banner-5.webp',
    imageAlt: 'Auro Water industrial MS and SS multi-membrane RO water treatment plants',
    href: '/categories/commercial-industrial-ro',
    label: 'Explore Industrial Multi-Membrane RO Plants',
  },
  {
    image: '/images/hero-banner-6.webp',
    imageAlt: 'Auro Water stainless steel drinking water coolers and commercial water dispensers',
    href: '/categories/water-dispensers',
    label: 'Explore Stainless Steel Water Dispensers and Coolers',
  },
  {
    image: '/images/hero-banner-7.webp',
    imageAlt: 'Auro Water copper and translucent wall-mounted domestic RO water purifiers',
    href: '/categories/domestic-ro-systems',
    label: 'Explore Wall-Mounted Copper and RO Water Purifiers',
  },
  {
    image: '/images/hero-banner-8.webp',
    imageAlt: 'Auro Water RO electrical spares including SMPS power supplies, UV lamps, and booster motors',
    href: '/categories/domestic-spares-filters',
    label: 'Shop RO Electrical Spares, Pumps, and UV Lamps',
  },
];

export function HeroSlider() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStartX = React.useRef<number | null>(null);

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      setActive((prev) => (prev + 1) % SLIDES.length);
    }, 5000);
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
      aria-label="Auro Water featured banner"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="bg-white"
    >
      <h1 className="sr-only">
        Auro Water — Domestic, Commercial and Industrial Water Purification Catalogue
      </h1>

      <div className="mx-auto max-w-[1440px] px-4 pt-2 sm:px-6 sm:pt-2.5 lg:px-8">
        <div
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="perspective-stage group relative aspect-[3/1] max-h-[600px] w-full overflow-hidden rounded-xl shadow-[0_18px_40px_-18px_rgba(23,35,56,0.28)] sm:aspect-[16/5] sm:rounded-2xl"
        >
          {SLIDES.map((slide, idx) => {
            const isActive = idx === active;
            const isPrev = idx === (active - 1 + SLIDES.length) % SLIDES.length;
            return (
              <Link
                key={slide.image}
                to={slide.href}
                aria-label={slide.label}
                aria-hidden={!isActive}
                tabIndex={isActive ? 0 : -1}
                style={{
                  transform: isActive
                    ? 'perspective(1400px) rotateY(0deg) scale3d(1, 1, 1)'
                    : isPrev
                      ? 'perspective(1400px) rotateY(-8deg) scale3d(0.96, 0.96, 1)'
                      : 'perspective(1400px) rotateY(8deg) scale3d(0.96, 0.96, 1)',
                }}
                className={`absolute inset-0 block h-full w-full transition-all duration-700 ease-out ${
                  isActive ? 'z-10 opacity-100' : 'pointer-events-none z-0 opacity-0'
                }`}
              >
                <img
                  src={slide.image}
                  alt={slide.imageAlt}
                  className={`h-full w-full object-cover object-center transition-transform duration-[5000ms] ease-out ${
                    isActive ? 'scale-[1.02]' : 'scale-100'
                  }`}
                />
              </Link>
            );
          })}

          {/* Left / Right Floating Arrows */}
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous slide"
            className="absolute left-2 top-1/2 z-20 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-slate-800 shadow-md backdrop-blur-sm transition-all hover:scale-110 hover:bg-white hover:text-[#0369A1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1] sm:left-4 sm:h-10 sm:w-10 lg:left-5 lg:h-11 lg:w-11"
          >
            <ChevronLeft className="h-4 w-4 sm:h-5 sm:w-5" />
          </button>

          <button
            type="button"
            onClick={goNext}
            aria-label="Next slide"
            className="absolute right-2 top-1/2 z-20 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-slate-800 shadow-md backdrop-blur-sm transition-all hover:scale-110 hover:bg-white hover:text-[#0369A1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1] sm:right-4 sm:h-10 sm:w-10 lg:right-5 lg:h-11 lg:w-11"
          >
            <ChevronRight className="h-4 w-4 sm:h-5 sm:w-5" />
          </button>

          {/* Bottom Pill Indicators */}
          <div
            role="tablist"
            aria-label="Banner slides"
            className="absolute bottom-2 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-slate-950/40 px-2 py-1 backdrop-blur-md sm:bottom-4 sm:gap-2 sm:px-3 sm:py-1.5"
          >
            {SLIDES.map((slide, idx) => (
              <button
                key={slide.image}
                type="button"
                role="tab"
                aria-selected={idx === active}
                aria-label={`Slide ${idx + 1}: ${slide.label}`}
                onClick={() => setActive(idx)}
                className={`h-1.5 rounded-full transition-all duration-300 sm:h-2 ${
                  idx === active ? 'w-5 bg-white sm:w-7' : 'w-1.5 bg-white/55 hover:bg-white/85 sm:w-2'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
