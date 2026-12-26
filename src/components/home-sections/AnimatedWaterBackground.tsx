import React from 'react';

interface AnimatedWaterBackgroundProps {
  variant: 'brands' | 'buying-guide';
}

export function AnimatedWaterBackground({ variant }: AnimatedWaterBackgroundProps) {
  if (variant === 'brands') {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden rounded-[20px]"
      >
        {/* Soft radial light */}
        <div
          className="absolute -left-16 -top-16 h-64 w-64 rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(255,255,255,0.85) 0%, rgba(125,211,252,0.18) 55%, transparent 78%)',
          }}
        />

        {/* Decorative 3D water droplet + concentric ripples (top-right background) */}
        <div className="absolute right-[18%] top-2 hidden h-28 w-44 opacity-70 lg:block">
          <svg viewBox="0 0 180 110" fill="none" className="h-full w-full">
            <ellipse
              cx="92"
              cy="82"
              rx="62"
              ry="16"
              stroke="#7DD3FC"
              strokeWidth="1.6"
              strokeOpacity="0.6"
              className="hsec-ripple"
              style={{ transformOrigin: '92px 82px' }}
            />
            <ellipse
              cx="92"
              cy="82"
              rx="40"
              ry="10"
              stroke="#38BDF8"
              strokeWidth="1.5"
              strokeOpacity="0.65"
              className="hsec-ripple"
              style={{ transformOrigin: '92px 82px', animationDelay: '0.8s' }}
            />
            <ellipse
              cx="92"
              cy="82"
              rx="20"
              ry="5.5"
              stroke="#0088CC"
              strokeWidth="1.5"
              strokeOpacity="0.55"
            />
            <g className="hsec-droplet">
              <path
                d="M92 34 C 92 34, 82 54, 82 64 C 82 69.5, 86.5 74, 92 74 C 97.5 74, 102 69.5, 102 64 C 102 54, 92 34, 92 34 Z"
                fill="url(#brandDropGrad)"
              />
              <ellipse cx="89" cy="59" rx="2.2" ry="4.5" fill="#FFFFFF" fillOpacity="0.7" />
              <circle cx="92" cy="22" r="3.5" fill="#00C6FF" fillOpacity="0.65" />
            </g>
            <defs>
              <linearGradient id="brandDropGrad" x1="92" y1="34" x2="92" y2="74" gradientUnits="userSpaceOnUse">
                <stop stopColor="#00C6FF" />
                <stop offset="1" stopColor="#007BFF" />
              </linearGradient>
            </defs>
          </svg>
        </div>

        {/* Minimal floating green leaf accent (bottom-left edge) */}
        <svg
          viewBox="0 0 36 28"
          className="hsec-leaf absolute bottom-2 left-3 hidden h-4 w-5 opacity-70 sm:block"
        >
          <path
            d="M3 24 C 5 7, 21 2, 33 4 C 30 19, 16 26, 3 24 Z"
            fill="#16A34A"
            fillOpacity="0.85"
          />
          <path
            d="M5 23 C 14 15, 22 10, 31 6"
            stroke="#DCFCE7"
            strokeWidth="1.4"
            strokeLinecap="round"
            fill="none"
          />
        </svg>

        {/* Bottom subtle moving water wave */}
        <svg
          viewBox="0 0 1200 72"
          preserveAspectRatio="none"
          className="hsec-wave absolute inset-x-[-16px] bottom-0 h-14 w-[calc(100%+32px)] opacity-60"
        >
          <path
            d="M0 36 C 220 6, 440 62, 680 32 C 880 10, 1040 48, 1200 24 L 1200 72 L 0 72 Z"
            fill="rgba(255,255,255,0.55)"
          />
          <path
            d="M0 48 C 260 28, 520 68, 800 42 C 980 26, 1100 54, 1200 38 L 1200 72 L 0 72 Z"
            fill="rgba(0,198,255,0.12)"
          />
        </svg>
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden rounded-[20px]"
    >
      {/* Soft radial lighting */}
      <div
        className="absolute -right-12 -top-12 h-64 w-64 rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(0,198,255,0.18) 0%, rgba(125,211,252,0.1) 52%, transparent 76%)',
        }}
      />

      {/* Right-side decorative bubbles */}
      <span
        className="hsec-bubble absolute right-14 top-10 hidden h-3 w-3 rounded-full border border-white/90 bg-white/45 md:block"
        style={{ animationDelay: '0s' }}
      />
      <span
        className="hsec-bubble absolute right-28 top-14 hidden h-2 w-2 rounded-full border border-white/85 bg-[#00C6FF]/30 md:block"
        style={{ animationDelay: '2s' }}
      />
      <span
        className="hsec-bubble absolute right-20 top-20 hidden h-2.5 w-2.5 rounded-full bg-white/60 md:block"
        style={{ animationDelay: '3.6s' }}
      />

      {/* Top seamless feathered water wave (no hard left/right rectangle seam) */}
      <svg
        viewBox="0 0 1200 110"
        preserveAspectRatio="none"
        fill="none"
        className="hsec-wave absolute inset-x-[-16px] top-0 h-20 w-[calc(100%+32px)] opacity-75 sm:h-24"
      >
        <defs>
          <linearGradient id="bgTopWaveFill" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#7DD3FC" stopOpacity="0" />
            <stop offset="45%" stopColor="#7DD3FC" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.24" />
          </linearGradient>
          <linearGradient id="bgTopWaveStroke" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
            <stop offset="40%" stopColor="#FFFFFF" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.85" />
          </linearGradient>
        </defs>
        <path
          d="M0 0 L 1200 0 L 1200 54 C 1020 82, 860 18, 660 56 C 460 94, 240 24, 0 42 Z"
          fill="url(#bgTopWaveFill)"
        />
        <path
          d="M0 54 C 240 34, 460 98, 680 62 C 880 28, 1040 84, 1200 58"
          stroke="url(#bgTopWaveStroke)"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>

      {/* Subtle bottom wave */}
      <svg
        viewBox="0 0 1200 64"
        preserveAspectRatio="none"
        className="hsec-wave absolute inset-x-[-16px] bottom-0 h-12 w-[calc(100%+32px)] opacity-55"
        style={{ animationDelay: '1.2s' }}
      >
        <path
          d="M0 32 C 260 8, 520 58, 780 28 C 960 8, 1090 42, 1200 22 L 1200 64 L 0 64 Z"
          fill="rgba(255,255,255,0.52)"
        />
      </svg>
    </div>
  );
}
