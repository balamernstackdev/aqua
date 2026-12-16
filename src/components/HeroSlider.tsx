import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface HeroSlide {
  image: string;
  imageAlt: string;
  href: string;
  label: string;
  fit: 'cover' | 'framed';
  bgClass?: string;
}

const SLIDES: HeroSlide[] = [
  {
    image: '/images/hero-water.jpg',
    imageAlt: 'Auro Water modern glass and stainless steel water purification systems',
    href: '/products',
    label: 'Browse Auro Water products',
    fit: 'framed',
  },
  {
    image: '/images/cat-domestic.jpg',
    imageAlt: 'Auro Water domestic RO water purifier systems',
    href: '/categories/domestic-ro-systems',
    label: 'Explore Domestic RO Systems',
    fit: 'framed',
  },
  {
    image: '/images/banner-industrial-1920x600.svg',
    imageAlt: 'Auro Water commercial and industrial RO plants',
    href: '/categories/commercial-industrial-ro',
    label: 'Explore Commercial and Industrial RO Plants',
    fit: 'cover',
  },
  {
    image: '/images/banner-spares-1920x600.svg',
    imageAlt: 'Auro Water filtration cartridges, membranes, housings, and pumps',
    href: '/categories/domestic-spares-filters',
    label: 'Explore Filtration Spares and Membranes',
    fit: 'cover',
  },
];

export function HeroSlider() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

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

      <div className="mx-auto max-w-[1440px] px-4 py-4 sm:px-6 lg:px-8">
        <div className="group relative aspect-[16/5] max-h-[600px] min-h-[200px] w-full overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-card">
          {SLIDES.map((slide, idx) => (
            <Link
              key={slide.image}
              to={slide.href}
              aria-label={slide.label}
              aria-hidden={idx !== active}
              tabIndex={idx === active ? 0 : -1}
              className={`absolute inset-0 flex h-full w-full items-center justify-center transition-opacity duration-500 ${
                slide.bgClass || 'bg-white'
              } ${
                idx === active ? 'z-10 opacity-100' : 'pointer-events-none z-0 opacity-0'
              }`}
            >
              <img
                src={slide.image}
                alt={slide.imageAlt}
                className={
                  slide.fit === 'framed'
                    ? 'h-full w-auto max-w-full object-contain'
                    : 'h-full w-full object-cover'
                }
              />
            </Link>
          ))}

          {/* Left / Right Floating Arrows */}
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous slide"
            className="absolute left-3 top-1/2 z-20 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-slate-800 shadow-md backdrop-blur-sm transition-all hover:bg-white hover:text-[#0061FE] sm:left-5 sm:h-11 sm:w-11"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={goNext}
            aria-label="Next slide"
            className="absolute right-3 top-1/2 z-20 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-slate-800 shadow-md backdrop-blur-sm transition-all hover:bg-white hover:text-[#0061FE] sm:right-5 sm:h-11 sm:w-11"
          >
            <ChevronRight className="h-5 w-5" />
          </button>

          {/* Bottom Pill Indicators */}
          <div
            role="tablist"
            aria-label="Banner slides"
            className="absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2 rounded-full bg-slate-950/35 px-3 py-1.5 backdrop-blur-md"
          >
            {SLIDES.map((slide, idx) => (
              <button
                key={slide.image}
                type="button"
                role="tab"
                aria-selected={idx === active}
                aria-label={`Slide ${idx + 1}: ${slide.label}`}
                onClick={() => setActive(idx)}
                className={`h-2 rounded-full transition-all duration-300 ${
                  idx === active ? 'w-7 bg-white' : 'w-2 bg-white/55 hover:bg-white/85'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
