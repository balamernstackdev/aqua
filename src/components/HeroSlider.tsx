import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Droplets,
  Gauge,
  Layers,
  ShieldCheck,
  Wrench,
  Zap,
} from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { HeroBackground } from './hero/HeroBackground';
import { HeroShowcase } from './hero/HeroShowcase';
import {
  DEFAULT_SLIDES,
  HERO_BANNERS_CACHE_KEY,
  enrichSlide,
  type HeroBannerSlide,
  type HeroFeatureIconKey,
} from './hero/heroSlides';

export { HERO_BANNERS_CACHE_KEY };
export type { HeroBannerSlide };

const AUTOPLAY_INTERVAL_MS = 6000;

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
    return parsed.items.map(enrichSlide);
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

function renderFeatureIcon(key: HeroFeatureIconKey, gradientId: string) {
  const cls = 'h-4 w-4 sm:h-5 sm:w-5 lg:h-8 lg:w-8';
  const props = {
    className: cls,
    strokeWidth: 1.85,
    stroke: `url(#${gradientId})`,
    'aria-hidden': true as const,
  };
  switch (key) {
    case 'shield':
      return <ShieldCheck {...props} />;
    case 'layers':
      return <Layers {...props} />;
    case 'gauge':
      return <Gauge {...props} />;
    case 'building':
      return <Building2 {...props} />;
    case 'droplets':
      return <Droplets {...props} />;
    case 'wrench':
      return <Wrench {...props} />;
    case 'zap':
      return <Zap {...props} />;
    default:
      return <CheckCircle2 {...props} />;
  }
}

export function HeroSlider() {
  const [slides, setSlides] = useState<HeroBannerSlide[]>(
    () => readCachedBanners() || DEFAULT_SLIDES
  );
  // Start on slide 0 (Domestic RO); users can cycle through all 3 unique slides
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const touchStartX = useRef<number | null>(null);
  const prefersReducedRef = useRef(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    prefersReducedRef.current = mq.matches;
    const onChange = (e: MediaQueryListEvent) => {
      prefersReducedRef.current = e.matches;
      if (e.matches) setParallax({ x: 0, y: 0 });
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    let mounted = true;
    apiFetch('/api/banners', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { items?: HeroBannerSlide[] } | null) => {
        if (!mounted || !data?.items || data.items.length === 0) return;
        const enriched = data.items.map(enrichSlide);
        setSlides(enriched);
        setActive((prev) => (prev >= enriched.length ? 0 : prev));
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

  const goPrev = useCallback(() => {
    setActive((prev) => (prev - 1 + slides.length) % slides.length);
  }, [slides.length]);

  const goNext = useCallback(() => {
    setActive((prev) => (prev + 1) % slides.length);
  }, [slides.length]);

  useEffect(() => {
    if (paused || slides.length <= 1 || prefersReducedRef.current) return;
    const timer = window.setInterval(() => {
      setActive((prev) => (prev + 1) % slides.length);
    }, AUTOPLAY_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [paused, slides.length, active]);

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    if (
      prefersReducedRef.current ||
      (typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches)
    ) {
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    setParallax({
      x: Math.max(-1, Math.min(1, nx)),
      y: Math.max(-1, Math.min(1, ny)),
    });
  }

  function handleMouseLeave() {
    setPaused(false);
    setParallax({ x: 0, y: 0 });
  }

  function handleTouchStart(e: React.TouchEvent<HTMLDivElement>) {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  }

  function handleTouchEnd(e: React.TouchEvent<HTMLDivElement>) {
    const startX = touchStartX.current;
    touchStartX.current = null;
    if (startX == null) return;
    const endX = e.changedTouches[0]?.clientX;
    if (endX == null) return;
    const delta = endX - startX;
    if (Math.abs(delta) > 40) {
      if (delta < 0) goNext();
      else goPrev();
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLElement>) {
    if (slides.length <= 1) return;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goPrev();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      goNext();
    }
  }

  const safeActive = active < slides.length ? active : 0;
  const current = slides[safeActive] || DEFAULT_SLIDES[0];
  const theme = current.theme || DEFAULT_SLIDES[2].theme!;
  const features = current.features || DEFAULT_SLIDES[2].features || [];
  const HeadingTag = safeActive === 0 ? 'h1' : 'h2';
  const iconGradId = 'hero-feat-cyan-green-grad';

  return (
    <section
      aria-roledescription="carousel"
      aria-label="ULTRA GROUPS featured water purification solutions"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onMouseEnter={() => {
        if (typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches) {
          return;
        }
        setPaused(true);
      }}
      onMouseLeave={handleMouseLeave}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      className="relative bg-white outline-none"
    >
      {/* Shared SVG linear gradient definition for green-to-cyan feature outline icons */}
      <svg width="0" height="0" className="absolute" aria-hidden="true">
        <defs>
          <linearGradient id={iconGradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#65D84E" />
            <stop offset="52%" stopColor="#2EE6C5" />
            <stop offset="100%" stopColor="#00D9FF" />
          </linearGradient>
        </defs>
      </svg>

      <div className="mx-auto max-w-[1440px] px-3 pt-2 sm:px-6 lg:px-8">
        <div
          onMouseMove={handleMouseMove}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="relative overflow-hidden rounded-[18px] shadow-[0_18px_42px_-18px_rgba(5,43,80,0.42)] lg:rounded-[28px]"
        >
          <HeroBackground theme={theme} />

          {/* MOBILE / TABLET (< lg): Compact vertical hero on mobile (400–460px target), 2-col on tablet */}
          <div className="relative z-10 px-3.5 pb-10 pt-3.5 sm:px-6 sm:pb-12 sm:pt-5 lg:hidden">
            <div
              key={`${current.id}-mob`}
              className="grid grid-cols-1 items-center gap-2 sm:grid-cols-[minmax(0,0.95fr)_minmax(0,1.15fr)] sm:gap-5"
            >
              <div className="relative z-20 min-w-0">
                <div className="hero-fade-up text-[10px] font-bold uppercase tracking-[0.12em] text-sky-100/95 sm:text-[11px] sm:tracking-[0.14em]">
                  {current.tagline || 'PROFESSIONAL WATER SOLUTIONS'}
                </div>

                <HeadingTag className="hero-fade-up hero-delay-1 mt-1 font-display text-[22px] font-extrabold leading-[1.12] tracking-tight min-[390px]:text-[24px] sm:text-[32px]">
                  <span className="text-white">{current.headlineTop} </span>
                  {current.headlineAccent && (
                    <span className="inline-block bg-gradient-to-r from-[#00D9FF] via-[#67EFFF] to-[#38BDF8] bg-clip-text text-transparent sm:block">
                      {current.headlineAccent}
                    </span>
                  )}
                </HeadingTag>

                {current.description && (
                  <p className="hero-fade-up hero-delay-2 mt-1 max-w-md text-[12px] leading-[1.4] text-[#E0F2FE] min-[390px]:text-[12.5px] sm:mt-2 sm:text-[13.5px]">
                    {current.description}
                  </p>
                )}

                {/* Tablet (sm..md) buttons inline inside text column */}
                <div className="hero-fade-up hero-delay-3 mt-4 hidden flex-wrap items-center gap-2 sm:flex">
                  <Link
                    to={current.primaryCtaTo || '/products'}
                    className="group inline-flex h-[42px] items-center justify-center gap-1.5 rounded-[10px] bg-gradient-to-r from-[#007BFF] to-[#00B4FF] px-4 text-[13px] font-bold text-white shadow-[0_8px_18px_-6px_rgba(0,123,255,0.68)] transition-all hover:brightness-105"
                  >
                    <span>{current.primaryCtaLabel}</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                  {current.secondaryCtaLabel && current.secondaryCtaTo && (
                    <Link
                      to={current.secondaryCtaTo}
                      className="group inline-flex h-[42px] items-center justify-center gap-1.5 rounded-[10px] border border-white/65 bg-white/[0.08] px-3.5 text-[12.5px] font-semibold text-white backdrop-blur-[2px] transition-all hover:bg-white/18"
                    >
                      <span>{current.secondaryCtaLabel}</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  )}
                </div>
              </div>

              {/* Full-width 3D Product Showcase on mobile, right-column showcase on tablet */}
              <div className="relative z-10 min-w-0">
                <HeroShowcase slide={current} slideIndex={safeActive} parallax={{ x: 0, y: 0 }} compact />
              </div>
            </div>

            {/* Mobile (< sm) Action Buttons */}
            <div className="hero-fade-up hero-delay-3 mt-2.5 grid grid-cols-2 gap-2 sm:hidden">
              <Link
                to={current.primaryCtaTo || '/products'}
                className="inline-flex h-[40px] min-h-[40px] items-center justify-center gap-1 whitespace-nowrap rounded-[10px] bg-gradient-to-r from-[#007BFF] to-[#00B4FF] px-2.5 text-[12px] font-bold text-white shadow-[0_8px_18px_-6px_rgba(0,123,255,0.68)] min-[390px]:h-[42px] min-[390px]:text-[12.5px]"
              >
                <span>
                  {current.primaryCtaLabel === 'Explore Commercial RO'
                    ? 'Commercial RO'
                    : current.primaryCtaLabel === 'Explore Industrial RO'
                      ? 'Industrial RO'
                      : current.primaryCtaLabel === 'Explore Domestic RO'
                        ? 'Domestic RO'
                        : current.primaryCtaLabel}
                </span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              </Link>
              {current.secondaryCtaLabel && current.secondaryCtaTo && (
                <Link
                  to={current.secondaryCtaTo}
                  className="inline-flex h-[40px] min-h-[40px] items-center justify-center gap-1 whitespace-nowrap rounded-[10px] border border-white/60 bg-white/[0.08] px-2.5 text-[12px] font-semibold text-white backdrop-blur-[2px] min-[390px]:h-[42px] min-[390px]:text-[12.5px]"
                >
                  <span>
                    {current.secondaryCtaLabel === 'Get Product Guidance'
                      ? 'Get Guidance'
                      : current.secondaryCtaLabel === 'Commercial Solutions'
                        ? 'Commercial'
                        : current.secondaryCtaLabel}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                </Link>
              )}
            </div>

            {/* Compact 4-Item Feature Strip (1 compact row on >=360px, 2x2 on 320px) */}
            {features.length > 0 && (
              <div className="hero-fade-up hero-delay-4 mt-2.5 grid grid-cols-2 gap-y-1.5 rounded-[12px] border border-white/15 bg-white/[0.08] px-1.5 py-2 backdrop-blur-[3px] min-[360px]:grid-cols-4 min-[360px]:gap-y-0 sm:mt-4 sm:py-2.5">
                {features.slice(0, 4).map((feat, idx) => (
                  <div
                    key={feat.label}
                    className={`flex flex-col items-center px-1 text-center ${
                      idx % 2 === 1 ? 'border-l border-white/15' : ''
                    } ${idx === 2 ? 'min-[360px]:border-l min-[360px]:border-white/15' : ''}`}
                  >
                    <div className="mb-1 drop-shadow-[0_2px_6px_rgba(0,217,255,0.28)]">
                      {renderFeatureIcon(feat.icon, iconGradId)}
                    </div>
                    <span className="line-clamp-2 text-[9.5px] font-semibold leading-tight text-white/95 min-[390px]:text-[10px] sm:text-[11px]">
                      {feat.label}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* DESKTOP (lg+): Preserved Exact Two-Column Layout */}
          <div className="relative z-10 hidden items-center gap-6 px-6 pb-14 pt-8 lg:grid lg:min-h-[505px] lg:grid-cols-12 lg:gap-2 lg:px-12 lg:pb-10 lg:pt-8">
            {/* Left Section — 45% (5 cols) */}
            <div key={current.id} className="relative z-20 lg:col-span-5">
              {/* Uppercase Tagline + crisp thin horizontal accent line */}
              <div className="hero-fade-up flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-white/90 sm:text-xs">
                <span>{current.tagline || 'PROFESSIONAL WATER SOLUTIONS'}</span>
                <span aria-hidden="true" className="hidden h-[1.5px] w-12 rounded-full bg-white/75 sm:inline-block" />
              </div>

              {/* Main Heading */}
              <HeadingTag className="hero-fade-up hero-delay-1 mt-3 font-display text-[34px] font-extrabold leading-[1.06] tracking-tight sm:text-[44px] lg:text-[50px]">
                <span className="block text-white">{current.headlineTop}</span>
                {current.headlineAccent && (
                  <span className="relative mt-0.5 inline-block">
                    <span className="bg-gradient-to-r from-[#00D9FF] via-[#4FE8FF] to-[#38BDF8] bg-clip-text text-transparent">
                      {current.headlineAccent}
                    </span>
                    {/* Thin glowing animated underline */}
                    <svg
                      viewBox="0 0 220 10"
                      fill="none"
                      aria-hidden="true"
                      className="mt-1 h-2 w-full overflow-visible"
                    >
                      <defs>
                        <linearGradient id={`ul-${current.id}`} x1="0%" y1="0%" x2="100%" y2="0%">
                          <stop offset="0%" stopColor="#00D9FF" />
                          <stop offset="55%" stopColor="#65D84E" stopOpacity="0.9" />
                          <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.2" />
                        </linearGradient>
                      </defs>
                      <path
                        d="M2 6C65 2 145 2 218 5.5"
                        stroke={`url(#ul-${current.id})`}
                        strokeWidth="3"
                        strokeLinecap="round"
                        className="hero-underline-path"
                      />
                    </svg>
                  </span>
                )}
              </HeadingTag>

              {/* Description */}
              {current.description && (
                <p className="hero-fade-up hero-delay-2 mt-3.5 max-w-md text-sm leading-relaxed text-[#E0F2FE] sm:text-[15.5px]">
                  {current.description}
                </p>
              )}

              {/* CTA Buttons */}
              <div className="hero-fade-up hero-delay-3 mt-6 flex flex-wrap items-center gap-3">
                <Link
                  to={current.primaryCtaTo || '/products'}
                  className="group inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-gradient-to-r from-[#007BFF] to-[#00A8FF] px-6 py-2.5 text-xs font-bold text-white shadow-[0_10px_24px_-6px_rgba(0,123,255,0.7)] transition-all duration-200 hover:-translate-y-0.5 hover:from-[#0A84FF] hover:to-[#00D9FF] hover:shadow-[0_14px_28px_-6px_rgba(0,217,255,0.65)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D9FF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#052B50] sm:text-sm"
                >
                  <span>{current.primaryCtaLabel}</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </Link>

                {current.secondaryCtaLabel && current.secondaryCtaTo && (
                  <Link
                    to={current.secondaryCtaTo}
                    className="group inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-white/75 bg-white/[0.04] px-5 py-2.5 text-xs font-semibold text-white backdrop-blur-[2px] transition-all duration-200 hover:-translate-y-0.5 hover:border-white hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D9FF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#052B50] sm:text-sm"
                  >
                    <span>{current.secondaryCtaLabel}</span>
                    <ArrowRight
                      className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </Link>
                )}
              </div>

              {/* 4 Horizontally Aligned Feature Highlights (Icon stacked above white label + thin vertical separators) */}
              {features.length > 0 && (
                <div className="hero-fade-up hero-delay-4 mt-7 grid grid-cols-2 gap-y-4 sm:grid-cols-4 sm:gap-y-0">
                  {features.slice(0, 4).map((feat, idx) => (
                    <div
                      key={feat.label}
                      className={`flex flex-col items-center px-2 text-center ${
                        idx > 0 ? 'sm:border-l sm:border-white/25' : ''
                      } ${idx % 2 === 1 ? 'border-l border-white/20 sm:border-white/25' : ''}`}
                    >
                      <div className="mb-1.5 drop-shadow-[0_2px_8px_rgba(0,217,255,0.28)]">
                        {renderFeatureIcon(feat.icon, iconGradId)}
                      </div>
                      <span className="max-w-[110px] text-[11px] font-semibold leading-tight text-white/95 sm:text-[11.5px]">
                        {feat.label}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Right Section — 55% (7 cols) Marble Platform + 4 Real Transparent Products */}
            <HeroShowcase slide={current} slideIndex={safeActive} parallax={parallax} />
          </div>

          {/* Bottom-Center Pagination Dots (exact reference position) */}
          {slides.length > 1 && (
            <div
              role="tablist"
              aria-label="Hero banner slides"
              className="absolute bottom-3.5 left-1/2 z-30 flex -translate-x-1/2 items-center gap-2 sm:bottom-4"
            >
              {slides.map((slide, idx) => {
                const isActive = idx === safeActive;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={`Slide ${idx + 1}: ${slide.headlineTop} ${slide.headlineAccent}`.trim()}
                    onClick={() => setActive(idx)}
                    className={`relative h-2.5 overflow-hidden rounded-full transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                      isActive
                        ? 'w-8 bg-white/35 sm:w-9'
                        : 'w-2.5 bg-white/80 hover:bg-white'
                    }`}
                  >
                    {isActive && (
                      <span
                        key={`${slide.id}-${safeActive}`}
                        style={{
                          animationDuration: `${AUTOPLAY_INTERVAL_MS}ms`,
                          animationPlayState: paused ? 'paused' : 'running',
                        }}
                        className="hero-progress-fill block h-full w-full origin-left rounded-full bg-gradient-to-r from-[#007BFF] to-[#00D9FF]"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {/* Bottom-Right Circular White Prev & Blue Next Navigation Buttons */}
          {slides.length > 1 && (
            <div className="absolute bottom-2.5 right-3 z-30 flex items-center gap-1.5 sm:bottom-3.5 sm:right-6 sm:gap-2">
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous slide"
                className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-white text-[#052B50] shadow-[0_6px_16px_rgba(3,20,38,0.28)] transition-all duration-200 hover:scale-105 hover:bg-[#E0F2FE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:h-9 sm:w-9"
              >
                <ChevronLeft className="h-3.5 w-3.5 sm:h-4 sm:w-4" strokeWidth={2.4} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Next slide"
                className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-[#007BFF] to-[#00A8FF] text-white shadow-[0_6px_18px_rgba(0,123,255,0.55)] transition-all duration-200 hover:scale-105 hover:from-[#0A84FF] hover:to-[#00D9FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:h-9 sm:w-9"
              >
                <ChevronRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" strokeWidth={2.4} aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
