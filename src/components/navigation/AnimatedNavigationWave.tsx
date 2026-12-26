import React, { useEffect, useState } from 'react';

interface AnimatedNavigationWaveProps {
  compact?: boolean;
}

interface NavBubble {
  left: string;
  size: number;
  duration: string;
  delay: string;
  mobile?: boolean;
}

const NAV_BUBBLES: NavBubble[] = [
  { left: '6%', size: 3.5, duration: '4.2s', delay: '0s', mobile: true },
  { left: '19%', size: 2.5, duration: '5.1s', delay: '1.1s' },
  { left: '33%', size: 4, duration: '4.6s', delay: '2.2s', mobile: true },
  { left: '48%', size: 3, duration: '3.9s', delay: '0.6s' },
  { left: '62%', size: 4.5, duration: '5.4s', delay: '1.8s', mobile: true },
  { left: '76%', size: 3, duration: '4.4s', delay: '2.9s' },
  { left: '89%', size: 3.5, duration: '4.9s', delay: '0.9s', mobile: true },
];

export function AnimatedNavigationWave({ compact = false }: AnimatedNavigationWaveProps) {
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const onVisChange = () => setPaused(document.hidden);
    document.addEventListener('visibilitychange', onVisChange);
    return () => document.removeEventListener('visibilitychange', onVisChange);
  }, []);

  const heightCls = compact ? 'h-[16px]' : 'h-[20px]';
  const playState: React.CSSProperties = {
    animationPlayState: paused ? 'paused' : 'running',
  };
  const bubbles = compact ? NAV_BUBBLES.filter((b) => b.mobile) : NAV_BUBBLES;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-x-0 bottom-0 z-[1] overflow-hidden ${heightCls}`}
    >
      {/* Subtle bottom cyan water-surface ambient glow */}
      <div
        className="absolute inset-x-0 bottom-0 h-[10px]"
        style={{
          background:
            'linear-gradient(180deg, rgba(0, 229, 255, 0) 0%, rgba(118, 247, 255, 0.24) 100%)',
        }}
      />

      {/* Layer 1 (Background wave): #00BFFF, 20% opacity, 12s seamless left-to-right flow */}
      <div style={playState} className="nav-wave-bob-1 absolute inset-0">
        <svg
          viewBox="0 0 1440 40"
          preserveAspectRatio="none"
          style={playState}
          className="nav-wave-bg absolute bottom-0 left-0 h-full w-[200%]"
        >
          {/* Exact 720-unit periodic sine-like wave repeated twice (0..720 & 720..1440) for zero-jump looping */}
          <path
            d="M0,18 C90,4 180,4 270,18 C360,32 450,32 540,18 C600,8 660,8 720,18 C810,4 900,4 990,18 C1080,32 1170,32 1260,18 C1320,8 1380,8 1440,18 L1440,40 L0,40 Z"
            fill="#00BFFF"
            fillOpacity="0.20"
          />
        </svg>
      </div>

      {/* Layer 2 (Middle wave): #00E5FF, 35% opacity, 8s seamless left-to-right flow, independent phase */}
      <div style={playState} className="nav-wave-bob-2 absolute inset-0">
        <svg
          viewBox="0 0 1440 40"
          preserveAspectRatio="none"
          style={playState}
          className="nav-wave-mid absolute bottom-0 left-0 h-full w-[200%]"
        >
          <path
            d="M0,24 C60,34 120,34 180,22 C240,10 300,10 360,22 C420,34 480,34 540,22 C600,10 660,12 720,24 C780,34 840,34 900,22 C960,10 1020,10 1080,22 C1140,34 1200,34 1260,22 C1320,10 1380,12 1440,24 L1440,40 L0,40 Z"
            fill="#00E5FF"
            fillOpacity="0.35"
          />
          <path
            d="M0,24 C60,34 120,34 180,22 C240,10 300,10 360,22 C420,34 480,34 540,22 C600,10 660,12 720,24 C780,34 840,34 900,22 C960,10 1020,10 1080,22 C1140,34 1200,34 1260,22 C1320,10 1380,12 1440,24"
            fill="none"
            stroke="#76F7FF"
            strokeOpacity="0.48"
            strokeWidth="1.2"
          />
        </svg>
      </div>

      {/* Layer 3 (Front wave): #76F7FF, 50% opacity, 6s seamless left-to-right flow + luminous cyan crest */}
      <div style={playState} className="nav-wave-bob-3 absolute inset-0">
        <svg
          viewBox="0 0 1440 40"
          preserveAspectRatio="none"
          style={playState}
          className="nav-wave-front absolute bottom-0 left-0 h-full w-[200%] drop-shadow-[0_-1px_4px_rgba(118,247,255,0.55)]"
        >
          <path
            d="M0,26 C45,14 95,14 144,24 C193,34 240,34 288,24 C336,14 384,14 432,24 C480,34 528,34 576,24 C624,14 672,16 720,26 C765,14 815,14 864,24 C913,34 960,34 1008,24 C1056,14 1104,14 1152,24 C1200,34 1248,34 1296,24 C1344,14 1392,16 1440,26 L1440,40 L0,40 Z"
            fill="#76F7FF"
            fillOpacity="0.50"
          />
          <path
            d="M0,26 C45,14 95,14 144,24 C193,34 240,34 288,24 C336,14 384,14 432,24 C480,34 528,34 576,24 C624,14 672,16 720,26 C765,14 815,14 864,24 C913,34 960,34 1008,24 C1056,14 1104,14 1152,24 C1200,34 1248,34 1296,24 C1344,14 1392,16 1440,26"
            fill="none"
            stroke="#E0FFFF"
            strokeOpacity="0.82"
            strokeWidth="1.35"
          />
        </svg>
      </div>

      {/* Small floating water bubbles */}
      {bubbles.map((b, idx) => (
        <span
          key={idx}
          style={{
            left: b.left,
            width: `${b.size}px`,
            height: `${b.size}px`,
            animationDuration: b.duration,
            animationDelay: b.delay,
            animationPlayState: paused ? 'paused' : 'running',
          }}
          className="nav-water-bubble absolute bottom-[2px] rounded-full border border-[#E0FFFF]/85 bg-[#76F7FF]/45 shadow-[0_0_5px_rgba(118,247,255,0.75)]"
        />
      ))}
    </div>
  );
}
