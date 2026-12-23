import React from 'react';
import { Link } from 'react-router-dom';
import { BrandMark } from '@/components/BrandMark';

interface FooterBrandSectionProps {
  revealed: boolean;
}

export function FooterBrandSection({ revealed }: FooterBrandSectionProps) {
  return (
    <div className={revealed ? 'ftr-reveal' : 'opacity-0'}>
      <Link
        to="/"
        aria-label="Ultra Groups home"
        className="group inline-flex items-center gap-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D9FF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#001A33] sm:gap-3"
      >
        {/* Original multicolor ULTRA GROUPS geometric symbol (zero white box) */}
        <BrandMark className="h-9 w-9 shrink-0 transition-transform duration-300 group-hover:scale-105 sm:h-11 sm:w-11" />

        {/* White-text wordmark for dark navy background */}
        <div className="flex flex-col leading-none">
          <span className="font-display text-[21px] font-extrabold tracking-[0.06em] text-white sm:text-[25px]">
            ULTRA
          </span>
          <span className="mt-0.5 text-[10px] font-semibold tracking-[0.28em] text-[#A5F3FF] sm:text-[11px]">
            GROUPS
          </span>
        </div>
      </Link>
    </div>
  );
}
