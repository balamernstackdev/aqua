import React from 'react';

interface SlidingMenuIndicatorProps {
  left: number;
  width: number;
  visible: boolean;
  ready: boolean;
}

export function SlidingMenuIndicator({
  left,
  width,
  visible,
  ready,
}: SlidingMenuIndicatorProps) {
  return (
    <span
      aria-hidden="true"
      style={{
        width: `${width}px`,
        transform: `translate3d(${left}px, 0, 0)`,
        opacity: visible && width > 0 ? 1 : 0,
        background: 'linear-gradient(180deg, #FFFFFF 0%, #DCFBFF 100%)',
        transition: ready
          ? 'transform 400ms cubic-bezier(0.2, 0.8, 0.2, 1), width 400ms cubic-bezier(0.2, 0.8, 0.2, 1), opacity 220ms ease'
          : 'none',
      }}
      className="pointer-events-none absolute bottom-[9px] left-0 top-[5px] z-[2] rounded-[11px] border-b-[2px] border-[#83F7FF] shadow-[0_6px_18px_-6px_rgba(0,217,255,0.55),0_2px_6px_rgba(4,62,128,0.18)] will-change-transform"
    />
  );
}
