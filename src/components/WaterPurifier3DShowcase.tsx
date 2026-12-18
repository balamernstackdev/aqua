import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowRight, Move3d, Pause, Play } from 'lucide-react';

const PurifierWebGLStage = lazy(() =>
  import('@/components/PurifierWebGLStage').then((m) => ({ default: m.PurifierWebGLStage }))
);

interface ShowcasePhase {
  num: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaHref: string;
  targetProgress: number;
}

const PHASES: ShowcasePhase[] = [
  {
    num: '01',
    eyebrow: 'STAGE 01 // ARCHITECTURAL CHASSIS',
    title: 'Precision-Built Water Purification',
    subtitle: 'Food-grade rounded housing with a digital purity display engineered for modern kitchens.',
    ctaLabel: 'Browse Domestic RO Systems',
    ctaHref: '/categories/domestic-ro-systems',
    targetProgress: 0.08,
  },
  {
    num: '02',
    eyebrow: 'STAGE 02 // FRONT SHROUD CUTAWAY',
    title: 'Engineered Inside & Out',
    subtitle: 'Watch the brushed front fascia glide open in real time to reveal the sealed filtration bay.',
    ctaLabel: 'Explore Purifiers & UV/UF',
    ctaHref: '/categories/water-purifiers',
    targetProgress: 0.34,
  },
  {
    num: '03',
    eyebrow: 'STAGE 03 // EXPLODED 4-STAGE STACK',
    title: 'Sediment · Carbon · RO · UV Mineral',
    subtitle: 'Four independent purification cartridges extract in 3D alignment while pressurized H₂O flows.',
    ctaLabel: 'View Spares & Membranes',
    ctaHref: '/categories/domestic-spares',
    targetProgress: 0.62,
  },
  {
    num: '04',
    eyebrow: 'STAGE 04 // CRYSTAL DISPENSE',
    title: 'Balanced Flow On Demand',
    subtitle: 'Cartridges lock back smoothly as purified water pours continuously into your glass.',
    ctaLabel: 'Filter All Catalogue Systems',
    ctaHref: '/products',
    targetProgress: 0.92,
  },
];

const clamp01 = (v: number) => Math.min(Math.max(v, 0), 1);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export function WaterPurifier3DShowcase() {
  const sectionRef = useRef<HTMLElement>(null);
  const progressRef = useRef(0.08);
  const manualTargetRef = useRef<number | null>(null);

  const [isPlaying, setIsPlaying] = useState(true);
  const [isInView, setIsInView] = useState(true);
  const [uiProgress, setUiProgress] = useState(0.08);
  const [activePhaseIdx, setActivePhaseIdx] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      setReducedMotion(reduced);
      if (reduced) setIsPlaying(false);
    }
  }, []);

  // Pause background auto-tour when offscreen to keep page scrolling effortless
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          setIsInView(entry.isIntersecting);
        }
      },
      { threshold: 0.08 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  // Continuous 60fps Showcase Loop (Auto-Animate OR Smooth Target Easing)
  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - lastTs) / 1000, 0.05);
      lastTs = now;

      if (manualTargetRef.current !== null) {
        const next = lerp(progressRef.current, manualTargetRef.current, 0.09);
        progressRef.current = next;
        if (Math.abs(next - manualTargetRef.current) < 0.002) {
          progressRef.current = manualTargetRef.current;
          manualTargetRef.current = null;
        }
      } else if (isPlaying && isInView && !reducedMotion) {
        // Complete smooth 0 -> 1 -> 0 cycle over ~13 seconds
        progressRef.current = (progressRef.current + dt * 0.075) % 1;
      }

      const p = progressRef.current;
      const nextPhase = p < 0.24 ? 0 : p < 0.48 ? 1 : p < 0.78 ? 2 : 3;
      setActivePhaseIdx((prev) => (prev !== nextPhase ? nextPhase : prev));
      setUiProgress((prev) => (Math.abs(prev - p) > 0.005 ? p : prev));

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, isInView, reducedMotion]);

  const selectStageProgress = (target: number) => {
    manualTargetRef.current = clamp01(target);
    setIsPlaying(false);
  };

  const skipShowcase = () => {
    const el = document.getElementById('categories-section');
    if (el) {
      el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
    }
  };

  const handleTimelineClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const pct = clamp01((e.clientX - rect.left) / Math.max(rect.width, 1));
    selectStageProgress(pct);
  };

  const pctRounded = Math.round(uiProgress * 100);

  return (
    <section
      ref={sectionRef}
      aria-label="Interactive 3D Water Purifier Animation"
      className="relative h-[600px] w-full overflow-hidden bg-[radial-gradient(circle_at_62%_45%,#0b2b40_0%,#061824_48%,#040e16_100%)] sm:h-[650px] lg:h-[700px]"
    >
      {/* Real-Time Three.js 3D WebGL Canvas */}
      <div className="absolute inset-0">
        <Suspense
          fallback={
            <div className="flex h-full w-full items-center justify-center bg-[#040e16] font-mono text-xs tracking-widest text-[#9ED8D1]">
              INITIALIZING 3D PURIFIER ENGINE...
            </div>
          }
        >
          <PurifierWebGLStage progressRef={progressRef} reducedMotion={reducedMotion} />
        </Suspense>
      </div>

      {/* Framerate-style Subtle Scrim + Film Grain (pointer-events-none so 3D canvas stays draggable) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(4,14,22,0.84)_0%,rgba(4,14,22,0.38)_36%,transparent_66%),linear-gradient(180deg,rgba(4,14,22,0.46)_0%,transparent_22%,transparent_80%,rgba(4,14,22,0.7)_100%)]"
      />
      <div aria-hidden="true" className="film-grain-overlay pointer-events-none absolute inset-0 opacity-30" />

      {/* Perimeter HUD Container */}
      <div className="pointer-events-none relative z-10 mx-auto flex h-full max-w-[1440px] flex-col justify-between px-4 py-5 sm:px-6 sm:py-7 lg:px-8">
        {/* Top HUD Row */}
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/10 pb-3">
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#9ED8D1]">
              {PHASES[activePhaseIdx].eyebrow}
            </p>
            <p className="mt-1 hidden font-mono text-[10px] tracking-[0.12em] text-slate-400 sm:block">
              AURO WATER // REAL-TIME 3D PURIFIER ARCHITECTURE
            </p>
          </div>

          <div className="pointer-events-auto flex flex-wrap items-center gap-2">
            <span className="hidden items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-slate-200 backdrop-blur-md md:inline-flex">
              <Move3d className="h-3.5 w-3.5 text-[#38BDF8]" aria-hidden="true" />
              Drag to rotate 3D
            </span>

            <button
              type="button"
              onClick={() => {
                manualTargetRef.current = null;
                setIsPlaying((p) => !p);
              }}
              aria-label={isPlaying ? 'Pause 3D animation' : 'Play 3D animation'}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md transition hover:bg-white hover:text-[#172338] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1]"
            >
              {isPlaying ? (
                <>
                  <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Auto-Play</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={skipShowcase}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md transition hover:bg-white hover:text-[#172338] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1]"
            >
              <span>Skip to Catalogue</span>
              <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Middle Row: Kinetic Phase Headlines + Right Vertical Stage Rail */}
        <div className="my-auto flex items-end justify-between gap-6 sm:items-center">
          <div className="relative min-h-[205px] w-full max-w-lg sm:min-h-[235px]">
            {PHASES.map((phase, idx) => {
              const isActive = idx === activePhaseIdx;
              return (
                <div
                  key={phase.num}
                  aria-hidden={!isActive}
                  style={{
                    transform: isActive
                      ? 'perspective(900px) rotateX(0deg) translateY(0px) scale(1)'
                      : idx < activePhaseIdx
                        ? 'perspective(900px) rotateX(8deg) translateY(-24px) scale(0.96)'
                        : 'perspective(900px) rotateX(-8deg) translateY(24px) scale(0.96)',
                    clipPath: isActive ? 'inset(0 0 0 0)' : 'inset(0 0 100% 0)',
                    filter: isActive ? 'blur(0px)' : 'blur(8px)',
                    transition:
                      'transform 700ms cubic-bezier(0.22, 1, 0.36, 1), opacity 480ms ease, clip-path 700ms cubic-bezier(0.22, 1, 0.36, 1), filter 620ms ease',
                  }}
                  className={`absolute inset-0 flex flex-col justify-end sm:justify-center ${
                    isActive ? 'opacity-100' : 'opacity-0'
                  }`}
                >
                  <span className="font-mono text-xs font-bold tracking-[0.18em] text-[#60A5FA]">
                    PHASE {phase.num} / 04
                  </span>
                  <h2 className="mt-2 font-display text-3xl font-bold leading-[1.04] tracking-[-0.03em] text-white sm:text-5xl">
                    {phase.title}
                  </h2>
                  <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-200/90 sm:text-base">
                    {phase.subtitle}
                  </p>
                  <div className="pointer-events-auto mt-5 w-fit">
                    <Link
                      to={phase.ctaHref}
                      tabIndex={isActive ? 0 : -1}
                      className="beam-border group inline-flex items-center gap-3 rounded-full bg-[#0369A1] px-5 py-2.5 text-sm font-semibold text-white shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:gap-4 hover:bg-[#075985]"
                    >
                      <span>{phase.ctaLabel}</span>
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right Vertical Stage Rail (01 | 04) */}
          <nav
            aria-label="Purifier 3D animation stages"
            className="pointer-events-auto hidden flex-col items-end gap-2.5 sm:flex"
          >
            {PHASES.map((phase, idx) => {
              const isActive = idx === activePhaseIdx;
              return (
                <button
                  key={phase.num}
                  type="button"
                  onClick={() => selectStageProgress(phase.targetProgress)}
                  className={`group flex items-center gap-2.5 rounded-full px-2 py-1 font-mono text-[11px] transition ${
                    isActive ? 'text-white' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <span className={isActive ? 'font-bold text-[#9ED8D1]' : ''}>{phase.num}</span>
                  <span
                    className={`h-0.5 rounded-full transition-all duration-300 ${
                      isActive ? 'w-7 bg-[#0369A1]' : 'w-3 bg-white/30 group-hover:w-5 group-hover:bg-white/60'
                    }`}
                  />
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Interactive Scrub Bar */}
        <div className="pointer-events-auto flex flex-col items-center gap-2 border-t border-white/10 pt-3 sm:flex-row sm:justify-between">
          <div className="flex w-full max-w-md items-center gap-3 font-mono text-[10px] tracking-[0.14em] text-slate-300">
            <span>01</span>
            <div
              onClick={handleTimelineClick}
              role="slider"
              tabIndex={0}
              aria-label="3D animation progress"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={pctRounded}
              onKeyDown={(e) => {
                if (e.key === 'ArrowRight') selectStageProgress(uiProgress + 0.25);
                if (e.key === 'ArrowLeft') selectStageProgress(uiProgress - 0.25);
              }}
              className="relative h-2 flex-1 cursor-pointer overflow-hidden rounded-full bg-white/15"
            >
              <div
                style={{ width: `${pctRounded}%` }}
                className="h-full rounded-full bg-gradient-to-r from-[#0369A1] via-[#38BDF8] to-[#009B1C] transition-[width] duration-75"
              />
            </div>
            <span>04</span>
          </div>

          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#9ED8D1]">
            {String(pctRounded).padStart(2, '0')}% // STAGE {PHASES[activePhaseIdx].num}{' '}
            {isPlaying ? '· LIVE LOOP' : '· MANUAL'}
          </span>
        </div>
      </div>
    </section>
  );
}
