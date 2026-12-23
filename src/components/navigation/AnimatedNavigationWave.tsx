import React, { useEffect, useState } from 'react';

interface AnimatedNavigationWaveProps {
  compact?: boolean;
}

export function AnimatedNavigationWave({ compact = false }: AnimatedNavigationWaveProps) {
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const onVisChange = () => setPaused(document.hidden);
    document.addEventListener('visibilitychange', onVisChange);
    return () => document.removeEventListener('visibilitychange', onVisChange);
  }, []);

  const heightCls = compact ? 'h-[10px]' : 'h-[15px]';
  const playState: React.CSSProperties = {
    animationPlayState: paused ? 'paused' : 'running',
  };

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-x-0 bottom-0 z-0 overflow-hidden ${heightCls}`}
    >
      {/* Layer 1: Background translucent light-blue wave (16s seamless loop) */}
      <svg
        viewBox="0 0 1200 32"
        preserveAspectRatio="none"
        style={playState}
        className="nav-wave-slow absolute bottom-0 left-0 h-full w-[200%] opacity-40"
      >
        <path
          d="M0,18 C100,4 200,28 300,16 C400,4 500,28 600,18 C700,4 800,28 900,16 C1000,4 1100,28 1200,18 L1200,32 L0,32 Z"
          fill="#38BDF8"
        />
      </svg>

      {/* Layer 2: Main bright cyan liquid wave (11s seamless loop) */}
      <svg
        viewBox="0 0 1200 32"
        preserveAspectRatio="none"
        style={playState}
        className="nav-wave-mid absolute bottom-0 left-0 h-full w-[200%] opacity-65"
      >
        <defs>
          <linearGradient id={compact ? 'navWaveCyanMob' : 'navWaveCyanDesk'} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#00D9FF" stopOpacity="0.25" />
            <stop offset="25%" stopColor="#00D9FF" stopOpacity="0.72" />
            <stop offset="50%" stopColor="#38BDF8" stopOpacity="0.3" />
            <stop offset="75%" stopColor="#00D9FF" stopOpacity="0.72" />
            <stop offset="100%" stopColor="#00D9FF" stopOpacity="0.25" />
          </linearGradient>
        </defs>
        <path
          d="M0,22 C90,10 210,28 300,18 C390,8 510,28 600,22 C690,10 810,28 900,18 C990,8 1110,28 1200,22 L1200,32 L0,32 Z"
          fill={`url(#${compact ? 'navWaveCyanMob' : 'navWaveCyanDesk'})`}
        />
        <path
          d="M0,22 C90,10 210,28 300,18 C390,8 510,28 600,22 C690,10 810,28 900,18 C990,8 1110,28 1200,22"
          fill="none"
          stroke="#83F7FF"
          strokeOpacity="0.55"
          strokeWidth="1.6"
        />
      </svg>

      {/* Layer 3: Thin transparent aqua highlight wave (7s seamless loop) */}
      <svg
        viewBox="0 0 1200 32"
        preserveAspectRatio="none"
        style={playState}
        className="nav-wave-fast absolute bottom-0 left-0 h-full w-[200%] opacity-60"
      >
        <path
          d="M0,25 C110,16 190,30 300,22 C410,14 490,30 600,25 C710,16 790,30 900,22 C1010,14 1090,30 1200,25"
          fill="none"
          stroke="#DCFBFF"
          strokeOpacity="0.65"
          strokeWidth="1.2"
        />
      </svg>
    </div>
  );
}
