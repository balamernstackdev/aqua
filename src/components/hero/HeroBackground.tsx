import type { HeroThemeConfig } from './heroSlides';

interface HeroBackgroundProps {
  theme: HeroThemeConfig;
}

export function HeroBackground({ theme }: HeroBackgroundProps) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Main ocean blue to sky blue gradient (smooth per-slide transition) */}
      <div
        style={{ background: theme.bgGradient }}
        className="absolute inset-0 transition-all duration-700"
      />

      {/* Soft daylight glow & subtle sunlit window caustic reflection on far right */}
      {theme.showWindowGlow && (
        <div className="absolute -right-8 -top-6 h-[78%] w-[36%] opacity-30">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_75%_30%,rgba(255,255,255,0.68)_0%,rgba(147,224,255,0.32)_45%,transparent_76%)] blur-xl" />
          <svg
            viewBox="0 0 260 220"
            className="absolute right-4 top-6 h-[72%] w-[72%] -skew-y-6 opacity-55 blur-[1.5px]"
          >
            <g fill="rgba(224,247,255,0.48)">
              <rect x="20" y="10" width="90" height="82" rx="6" />
              <rect x="122" y="10" width="90" height="82" rx="6" />
              <rect x="20" y="104" width="90" height="82" rx="6" />
              <rect x="122" y="104" width="90" height="82" rx="6" />
            </g>
          </svg>
        </div>
      )}

      {/* Bright studio sky halo behind the right-side product platform */}
      <div className="hero-glow-drift absolute -right-10 top-1/2 h-[480px] w-[58%] -translate-y-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(125,211,252,0.45)_0%,rgba(56,189,248,0.2)_42%,transparent_74%)] blur-2xl" />

      {/* Subtle glossy studio horizon floor reflection on the bottom half */}
      <div className="absolute inset-x-0 bottom-0 h-[34%] bg-[linear-gradient(180deg,rgba(7,92,158,0)_0%,rgba(56,189,248,0.22)_32%,rgba(5,43,80,0.52)_100%)]" />

      {/* Sweeping diagonal glowing curved ribbon (desktop reference divider sweep) */}
      <svg
        viewBox="0 0 1440 520"
        preserveAspectRatio="none"
        className="absolute inset-0 hidden h-full w-full lg:block"
      >
        <defs>
          <linearGradient id="oceanSweepFill" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#052B50" stopOpacity="0.62" />
            <stop offset="55%" stopColor="#075C9E" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#052B50" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="oceanEdgeGlow" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#00D9FF" stopOpacity="0.15" />
            <stop offset="42%" stopColor={theme.waveAccent} stopOpacity="0.85" />
            <stop offset="100%" stopColor="#E0F7FF" stopOpacity="0.25" />
          </linearGradient>
        </defs>

        {/* Left deeper curved overlay */}
        <path
          d="M0,0 L710,0 C550,95 455,215 330,305 C215,388 105,430 0,468 Z"
          fill="url(#oceanSweepFill)"
        />
        {/* Sweeping glowing upper wave edge */}
        <path
          d="M0,468 C150,425 270,360 390,248 C500,145 590,52 712,0"
          fill="none"
          stroke="url(#oceanEdgeGlow)"
          strokeWidth="3.2"
          className="hero-wave-glow-line"
        />
        <path
          d="M0,486 C165,442 292,374 420,256 C532,154 622,58 750,0"
          fill="none"
          stroke="#7DD3FC"
          strokeWidth="1.2"
          opacity="0.35"
        />
      </svg>

      {/* Bottom flowing translucent water wave ribbons */}
      <div className="absolute inset-x-0 bottom-0 h-28 overflow-hidden sm:h-32">
        <svg
          viewBox="0 0 2880 140"
          preserveAspectRatio="none"
          className="hero-wave-layer-1 absolute bottom-0 left-0 h-full w-[200%]"
        >
          <path
            d="M0,92 C240,36 480,126 720,82 C960,36 1200,124 1440,78 C1680,36 1920,126 2160,82 C2400,36 2640,124 2880,78 L2880,140 L0,140 Z"
            fill="rgba(56,189,248,0.22)"
          />
          <path
            d="M0,92 C240,36 480,126 720,82 C960,36 1200,124 1440,78 C1680,36 1920,126 2160,82 C2400,36 2640,124 2880,78"
            fill="none"
            stroke="rgba(165,243,252,0.58)"
            strokeWidth="2.2"
          />
        </svg>
        <svg
          viewBox="0 0 2880 140"
          preserveAspectRatio="none"
          className="hero-wave-layer-2 absolute bottom-0 left-0 h-full w-[200%]"
        >
          <path
            d="M0,108 C290,56 560,136 840,96 C1120,58 1280,132 1440,102 C1730,56 2000,136 2280,96 C2560,58 2720,132 2880,102 L2880,140 L0,140 Z"
            fill="rgba(0,123,255,0.26)"
          />
        </svg>
      </div>

      {/* Subtle corner soft-focus green leaves framing the composition (just like reference) */}
      <div
        style={{ opacity: theme.leafOpacity }}
        className="transition-opacity duration-700"
      >
        {/* Top-right blurred foreground foliage accent */}
        <svg
          viewBox="0 0 180 120"
          className="hero-leaf-float-1 absolute -right-6 -top-5 hidden h-28 w-40 opacity-85 blur-[2.5px] sm:block"
        >
          <defs>
            <linearGradient id="leafGradFg" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#9AF066" />
              <stop offset="55%" stopColor="#65D84E" />
              <stop offset="100%" stopColor="#269A32" />
            </linearGradient>
          </defs>
          <path d="M90,10 C125,0 165,18 175,55 C140,65 105,52 90,10 Z" fill="url(#leafGradFg)" />
          <path d="M60,30 C85,12 128,12 152,38 C122,58 84,56 60,30 Z" fill="url(#leafGradFg)" opacity="0.88" />
          <path d="M118,52 C142,42 174,56 178,90 C148,96 125,80 118,52 Z" fill="url(#leafGradFg)" opacity="0.82" />
        </svg>

        {/* Bottom-right blurred leaf accent */}
        <svg
          viewBox="0 0 150 110"
          className="hero-leaf-float-2 absolute -bottom-6 -right-4 hidden h-24 w-32 opacity-80 blur-[2.5px] sm:block"
        >
          <path d="M135,98 C100,108 56,92 38,54 C76,38 118,58 135,98 Z" fill="url(#leafGradFg)" />
          <path d="M150,72 C125,78 96,62 90,30 C118,22 146,42 150,72 Z" fill="url(#leafGradFg)" opacity="0.82" />
        </svg>

        {/* Crisp mid-stage floating leaves near droplet & left side */}
        <svg
          viewBox="0 0 40 30"
          className="hero-leaf-float-1 absolute left-[46%] top-[14%] hidden h-6 w-8 drop-shadow-[0_4px_10px_rgba(0,0,0,0.2)] sm:block"
        >
          <path d="M4,24 C8,6 24,2 37,6 C32,20 18,28 4,24 Z" fill="url(#leafGradFg)" />
          <path d="M6,23 Q19,14 33,8" fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth="1" />
        </svg>
        <svg
          viewBox="0 0 36 26"
          className="hero-leaf-float-3 absolute left-[42.5%] top-[44%] hidden h-4 w-6 drop-shadow-[0_3px_8px_rgba(0,0,0,0.18)] lg:block"
        >
          <path d="M3,20 C7,5 21,2 33,5 C28,17 16,24 3,20 Z" fill="url(#leafGradFg)" />
        </svg>
      </div>
    </div>
  );
}
