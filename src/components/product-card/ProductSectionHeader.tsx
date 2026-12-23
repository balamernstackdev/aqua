import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Crown, Droplet, ShoppingBag } from 'lucide-react';

export type SectionHeaderIcon = 'droplet' | 'crown' | 'bag';

interface ProductSectionHeaderProps {
  id?: string;
  titlePrefix: string;
  titleAccent: string;
  icon?: SectionHeaderIcon;
  viewAllTo?: string;
  viewAllLabel?: string;
  showWave?: boolean;
}

export function ProductSectionHeader({
  id,
  titlePrefix,
  titleAccent,
  icon = 'droplet',
  viewAllTo,
  viewAllLabel = 'View All Products',
  showWave = true,
}: ProductSectionHeaderProps) {
  return (
    <div className="mb-3 flex items-center justify-between gap-2 lg:mb-5 lg:gap-3">
      <div className="flex min-w-0 items-center gap-2 lg:gap-2.5">
        {/* Compact section icon */}
        {icon === 'crown' ? (
          <span
            aria-hidden="true"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#FDE68A] via-[#FBBF24] to-[#F59E0B] text-white shadow-[0_3px_10px_-3px_rgba(245,158,11,0.5)] lg:h-9 lg:w-9 lg:rounded-xl lg:shadow-[0_4px_12px_-4px_rgba(245,158,11,0.55)]"
          >
            <Crown className="h-4 w-4 fill-white/90 lg:h-[18px] lg:w-[18px]" strokeWidth={2} />
          </span>
        ) : icon === 'bag' ? (
          <span
            aria-hidden="true"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#7DD3FC]/70 bg-white text-[#007BFF] shadow-[0_3px_10px_-5px_rgba(0,123,255,0.3)] lg:h-9 lg:w-9 lg:rounded-xl lg:shadow-[0_4px_12px_-6px_rgba(0,123,255,0.35)]"
          >
            <ShoppingBag className="h-4 w-4 lg:h-[18px] lg:w-[18px]" strokeWidth={2} />
          </span>
        ) : (
          <span
            aria-hidden="true"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#00C6FF] via-[#007BFF] to-[#0056D6] text-white shadow-[0_3px_10px_-3px_rgba(0,123,255,0.4)] lg:h-9 lg:w-9 lg:rounded-xl lg:shadow-[0_4px_12px_-4px_rgba(0,123,255,0.45)]"
          >
            <Droplet className="h-4 w-4 fill-white/25 lg:h-[18px] lg:w-[18px]" strokeWidth={2} />
          </span>
        )}

        {/* Heading (18–20px mobile, 24–26px desktop) */}
        <div className="flex min-w-0 items-center gap-2.5">
          <h2
            id={id}
            className="truncate font-display text-[18.5px] font-bold leading-tight tracking-tight text-[#0B2038] sm:text-[21px] lg:text-[26px]"
          >
            {titlePrefix}{' '}
            <span className="bg-gradient-to-r from-[#0056D6] via-[#007BFF] to-[#00C6FF] bg-clip-text text-transparent">
              {titleAccent}
            </span>
          </h2>

          {showWave && (
            <span aria-hidden="true" className="hidden w-16 overflow-hidden lg:inline-flex">
              <svg viewBox="0 0 90 12" fill="none" className="h-3 w-16 shrink-0">
                <defs>
                  <linearGradient id={`hdr-wave-${id || 'def'}`} x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#007BFF" />
                    <stop offset="100%" stopColor="#00C6FF" />
                  </linearGradient>
                </defs>
                <path
                  d="M2 6 C 8 2, 14 2, 20 6 C 26 10, 32 10, 38 6 C 44 2, 50 2, 56 6 C 62 10, 68 10, 74 6 C 80 2, 84 2, 88 6"
                  stroke={`url(#hdr-wave-${id || 'def'})`}
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          )}
        </div>
      </div>

      {viewAllTo && (
        <Link
          to={viewAllTo}
          className="group inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-[12.5px] font-semibold text-[#0066CC] transition-all duration-200 hover:text-[#0056D6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007BFF] lg:h-[38px] lg:gap-1.5 lg:rounded-[10px] lg:border lg:border-[#D6E8F5] lg:bg-white lg:px-4 lg:text-[13px] lg:text-[#0056D6] lg:shadow-[0_4px_12px_-8px_rgba(0,86,214,0.22)] lg:hover:border-[#007BFF] lg:hover:bg-[#007BFF] lg:hover:text-white"
        >
          <span className="lg:hidden">View All</span>
          <span className="hidden lg:inline">{viewAllLabel}</span>
          <ArrowRight
            className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </Link>
      )}
    </div>
  );
}
