import React, { useRef, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { AnimatedCounter } from './AnimatedCounter';

type StatTone = 'blue' | 'red' | 'green';

interface AccountStatisticsCardProps {
  label: string;
  mobileLabel?: string;
  count: number;
  tone: StatTone;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  delayMs?: number;
  onClick: () => void;
}

const TONE_STYLES: Record<
  StatTone,
  {
    iconWrap: string;
    hoverBorder: string;
    arrowHover: string;
    glow: string;
  }
> = {
  blue: {
    iconWrap: 'bg-[#EAF7FF] text-[#007BFF]',
    hoverBorder: 'hover:border-[#7DD3FC]',
    arrowHover: 'group-hover:text-[#007BFF]',
    glow: 'rgba(0, 123, 255, 0.14)',
  },
  red: {
    iconWrap: 'bg-[#FFF0EC] text-[#FF5733]',
    hoverBorder: 'hover:border-[#FDBA74]',
    arrowHover: 'group-hover:text-[#FF5733]',
    glow: 'rgba(255, 87, 51, 0.13)',
  },
  green: {
    iconWrap: 'bg-[#ECFDF5] text-[#059669]',
    hoverBorder: 'hover:border-[#6EE7B7]',
    arrowHover: 'group-hover:text-[#059669]',
    glow: 'rgba(5, 150, 105, 0.13)',
  },
};

export function AccountStatisticsCard({
  label,
  mobileLabel,
  count,
  tone,
  icon: Icon,
  delayMs = 0,
  onClick,
}: AccountStatisticsCardProps) {
  const cardRef = useRef<HTMLButtonElement | null>(null);
  const [tiltStyle, setTiltStyle] = useState<React.CSSProperties>({});
  const [spot, setSpot] = useState<{ x: number; y: number; visible: boolean }>({
    x: 50,
    y: 50,
    visible: false,
  });

  const theme = TONE_STYLES[tone];

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (
      e.pointerType === 'touch' ||
      (typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    ) {
      return;
    }
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const px = ((e.clientX - rect.left) / rect.width) * 100;
    const py = ((e.clientY - rect.top) / rect.height) * 100;
    const rx = -((py - 50) / 50) * 4;
    const ry = ((px - 50) / 50) * 4;

    setTiltStyle({
      transform: `perspective(1000px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-4px)`,
    });
    setSpot({ x: px, y: py, visible: true });
  };

  const handlePointerLeave = () => {
    setTiltStyle({});
    setSpot((s) => ({ ...s, visible: false }));
  };

  return (
    <button
      ref={cardRef}
      type="button"
      onClick={onClick}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{ animationDelay: `${delayMs}ms`, ...tiltStyle }}
      className={`acct-fade-up group relative flex min-h-[88px] w-full flex-col items-center justify-center gap-1.5 overflow-hidden rounded-[12px] border border-[#D6E8F5] bg-white p-2.5 text-center shadow-[0_6px_20px_-14px_rgba(0,86,214,0.2)] transition-[transform,box-shadow,border-color] duration-200 ease-out hover:shadow-[0_14px_28px_-14px_rgba(0,123,255,0.28)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007BFF] sm:min-h-[92px] sm:flex-row sm:justify-between sm:gap-3 sm:rounded-[14px] sm:p-4 sm:text-left ${theme.hoverBorder}`}
    >
      {/* Pointer-following subtle spotlight */}
      <span
        aria-hidden="true"
        style={{
          opacity: spot.visible ? 1 : 0,
          background: `radial-gradient(circle 120px at ${spot.x}% ${spot.y}%, ${theme.glow}, transparent 70%)`,
        }}
        className="pointer-events-none absolute inset-0 transition-opacity duration-200"
      />

      <div className="relative z-10 flex flex-col items-center gap-1.5 sm:flex-row sm:items-center sm:gap-3.5">
        <span
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-[1.08] sm:h-[46px] sm:w-[46px] ${theme.iconWrap}`}
        >
          <Icon className="h-[19px] w-[19px] sm:h-[22px] sm:w-[22px]" strokeWidth={2} />
        </span>

        <div className="min-w-0">
          <p className="font-display text-[20px] font-bold leading-none text-[#0B2038] sm:hidden">
            <AnimatedCounter value={count} />
          </p>
          <p className="mt-1 truncate text-[11px] font-medium text-[#64748B] sm:mt-0 sm:text-[13.5px]">
            <span className="sm:hidden">{mobileLabel || label}</span>
            <span className="hidden sm:inline">{label}</span>
          </p>
          <p className="mt-0.5 hidden font-display text-[25px] font-bold leading-tight text-[#0B2038] sm:block">
            <AnimatedCounter value={count} />
          </p>
        </div>
      </div>

      <ChevronRight
        className={`relative z-10 hidden h-[18px] w-[18px] shrink-0 text-slate-400 transition-transform duration-200 group-hover:translate-x-1 sm:block ${theme.arrowHover}`}
        aria-hidden="true"
      />
    </button>
  );
}
