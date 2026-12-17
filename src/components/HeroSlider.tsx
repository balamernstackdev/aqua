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
    image: '/images/banner-3.jpg',
    imageAlt: 'Auro Water complete range of domestic RO purifiers, under-sink systems, commercial RO plants, and dispensers',
    href: '/products',
    label: 'Browse Auro Water Products',
  },
  {
    image: '/images/banner-1.jpg',
    imageAlt: 'Auro Water multi-stage pre-filtration, water softeners, UV sterilizers, and drinking water stations',
    href: '/products',
    label: 'Explore Water Softeners and Treatment Systems',
  },
  {
    image: '/images/banner-2.jpg',
    imageAlt: 'Auro Water hot, normal, and cold stainless steel dispensers and domestic RO water purifiers',
    href: '/categories/domestic-ro-systems',
    label: 'Explore Domestic RO Systems and Dispensers',
  },
  {
    image: '/images/banner-4.jpg',
    imageAlt: 'Auro Water gravity filter pitchers, tap purifiers, wall-mount purifiers, and countertop hot and cold dispensers',
    href: '/categories/domestic-ro-systems',
    label: 'Explore Domestic Water Purifiers and Countertop Dispensers',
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

      <div className="mx-auto max-w-[1440px] px-3 pt-3 sm:px-6 sm:pt-4 lg:px-8">
        <div
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="group relative aspect-[3/1] max-h-[600px] w-full overflow-hidden rounded-xl shadow-card sm:aspect-[16/5] sm:rounded-2xl"
        >
          {SLIDES.map((slide, idx) => (
            <Link
              key={slide.image}
              to={slide.href}
              aria-label={slide.label}
              aria-hidden={idx !== active}
              tabIndex={idx === active ? 0 : -1}
              className={`absolute inset-0 block h-full w-full transition-opacity duration-500 ${
                idx === active ? 'z-10 opacity-100' : 'pointer-events-none z-0 opacity-0'
              }`}
            >
              <img
                src={slide.image}
                alt={slide.imageAlt}
                className="h-full w-full object-cover object-center"
              />
            </Link>
          ))}

          {/* Left / Right Floating Arrows */}
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous slide"
            className="absolute left-2 top-1/2 z-20 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-slate-800 shadow-md backdrop-blur-sm transition-all hover:bg-white hover:text-[#0061FE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0061FE] sm:left-4 sm:h-10 sm:w-10 lg:left-5 lg:h-11 lg:w-11"
          >
            <ChevronLeft className="h-4 w-4 sm:h-5 sm:w-5" />
          </button>

          <button
            type="button"
            onClick={goNext}
            aria-label="Next slide"
            className="absolute right-2 top-1/2 z-20 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-slate-800 shadow-md backdrop-blur-sm transition-all hover:bg-white hover:text-[#0061FE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0061FE] sm:right-4 sm:h-10 sm:w-10 lg:right-5 lg:h-11 lg:w-11"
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
