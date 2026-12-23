import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Home, Package } from 'lucide-react';

interface ProductListingBannerProps {
  title: string;
  subtitle: string;
  totalCatalogCount: number;
  matchingCount: number;
  hasActiveFilters: boolean;
}

function splitHighlightTitle(title: string): { lead: string; accent: string } {
  const words = title.trim().split(/\s+/).filter(Boolean);
  if (words.length <= 1) {
    return { lead: '', accent: title };
  }
  const accent = words[words.length - 1];
  const lead = words.slice(0, -1).join(' ');
  return { lead, accent };
}

export function ProductListingBanner({
  title,
  subtitle,
  totalCatalogCount,
  matchingCount,
  hasActiveFilters,
}: ProductListingBannerProps) {
  const { lead, accent } = splitHighlightTitle(title);
  const badgeCount = hasActiveFilters ? matchingCount : totalCatalogCount;

  return (
    <section
      aria-label="Catalogue header"
      className="relative overflow-hidden border-b border-[#D6E8F5]"
      style={{
        background:
          'linear-gradient(110deg, #F0F9FF 0%, #E5F5FF 42%, #D4EEFF 78%, #E4F6FF 100%)',
      }}
    >
      {/* Decorative curved water waves behind banner content */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        <svg
          viewBox="0 0 1440 200"
          preserveAspectRatio="none"
          className="absolute inset-x-0 bottom-0 h-24 w-full sm:h-28"
        >
          <path
            d="M0 95 C 240 160, 520 20, 860 110 C 1120 175, 1300 60, 1440 85 L1440 200 L0 200 Z"
            fill="#FFFFFF"
            fillOpacity="0.45"
          />
          <path
            d="M0 132 C 300 68, 600 175, 960 118 C 1180 82, 1340 145, 1440 120 L1440 200 L0 200 Z"
            fill="#FFFFFF"
            fillOpacity="0.7"
          />
        </svg>

        {/* Subtle top-right water splash arc */}
        <svg
          viewBox="0 0 560 200"
          fill="none"
          className="absolute right-[16%] top-0 hidden h-full w-[520px] opacity-70 lg:block"
        >
          <defs>
            <linearGradient id="plb-splash" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#00C6FF" stopOpacity="0.34" />
              <stop offset="55%" stopColor="#7DD3FC" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#0088CC" stopOpacity="0.06" />
            </linearGradient>
          </defs>
          <path
            d="M30 165 C 95 62, 185 170, 295 85 C 365 30, 440 90, 525 32 L540 200 L10 200 Z"
            fill="url(#plb-splash)"
          />
          <path
            d="M80 120 C 145 55, 220 125, 315 58"
            stroke="#00C6FF"
            strokeOpacity="0.45"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <circle cx="155" cy="48" r="5" fill="#00C6FF" fillOpacity="0.35" />
          <circle cx="182" cy="30" r="3" fill="#0088CC" fillOpacity="0.32" />
          <circle cx="385" cy="26" r="4" fill="#7DD3FC" fillOpacity="0.55" />
          <circle cx="418" cy="40" r="2.5" fill="#007BFF" fillOpacity="0.28" />
        </svg>
      </div>

      <div className="relative z-10 mx-auto flex max-w-[1440px] flex-col justify-between gap-4 px-4 py-5 sm:px-6 lg:min-h-[168px] lg:flex-row lg:items-center lg:px-8 lg:py-4">
        {/* Left Side: Breadcrumb, Heading, Subtitle */}
        <div className="listing-fade-up min-w-0 max-w-xl">
          <nav
            aria-label="Breadcrumb"
            className="mb-2 flex items-center gap-1.5 text-xs font-medium text-[#475569]"
          >
            <Link
              to="/"
              className="inline-flex items-center gap-1 text-[#0056D6] transition-colors hover:text-[#007BFF]"
            >
              <Home className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Home</span>
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            <span className="font-semibold text-[#0B2038]">Products</span>
          </nav>

          <h1 className="font-display text-2xl font-extrabold leading-tight tracking-tight text-[#0B2038] sm:text-[32px] lg:text-[36px]">
            {lead && <span>{lead} </span>}
            <span className="bg-gradient-to-r from-[#0056D6] via-[#007BFF] to-[#00C6FF] bg-clip-text text-transparent">
              {accent}
            </span>
          </h1>

          <p className="mt-1.5 text-xs leading-relaxed text-[#475569] sm:text-[14.5px]">
            {subtitle}
          </p>
        </div>

        {/* Right Side: Real Studio Product Collage + Leaves + Product Count Badge */}
        <div className="relative flex items-center justify-between gap-4 lg:justify-end">
          {/* Product showcase trio (hidden on small mobile to keep banner compact) */}
          <div className="relative hidden items-end gap-2 md:flex lg:mr-3">
            {/* Decorative green leaf left */}
            <svg
              aria-hidden="true"
              viewBox="0 0 40 30"
              className="mb-3 -mr-2 h-6 w-8 rotate-[-28deg] text-[#22C55E] drop-shadow-xs"
            >
              <path
                d="M3 25 C 6 8, 22 2, 37 5 C 33 20, 18 28, 3 25 Z"
                fill="currentColor"
                fillOpacity="0.88"
              />
              <path
                d="M5 24 C 14 16, 25 11, 35 6"
                stroke="#DCFCE7"
                strokeWidth="1.5"
                strokeLinecap="round"
                fill="none"
              />
            </svg>

            <img
              src="/images/cat-industrial.webp"
              alt="Industrial RO plant"
              loading="eager"
              decoding="async"
              className="h-[118px] w-auto max-w-[168px] object-contain mix-blend-multiply drop-shadow-[0_10px_14px_rgba(11,32,56,0.16)] lg:h-[136px]"
            />
            <img
              src="/images/cat-dispensers.webp"
              alt="Stainless steel water dispenser"
              loading="eager"
              decoding="async"
              className="-ml-5 h-[112px] w-auto max-w-[92px] object-contain mix-blend-multiply drop-shadow-[0_10px_14px_rgba(11,32,56,0.16)] lg:h-[128px]"
            />
            <img
              src="/images/cat-domestic.webp"
              alt="Domestic RO water purifier"
              loading="eager"
              decoding="async"
              className="-ml-4 h-[100px] w-auto max-w-[96px] object-contain mix-blend-multiply drop-shadow-[0_10px_14px_rgba(11,32,56,0.16)] lg:h-[116px]"
            />

            {/* Decorative green leaf right */}
            <svg
              aria-hidden="true"
              viewBox="0 0 40 30"
              className="mb-10 -ml-3 h-5 w-7 rotate-[18deg] text-[#16A34A] drop-shadow-xs"
            >
              <path
                d="M3 25 C 6 8, 22 2, 37 5 C 33 20, 18 28, 3 25 Z"
                fill="currentColor"
                fillOpacity="0.82"
              />
              <path
                d="M5 24 C 14 16, 25 11, 35 6"
                stroke="#DCFCE7"
                strokeWidth="1.5"
                strokeLinecap="round"
                fill="none"
              />
            </svg>
          </div>

          {/* Dynamic Product Count Badge */}
          <div className="inline-flex shrink-0 items-center gap-2 rounded-2xl border border-[#D6E8F5] bg-white/95 px-4 py-2.5 shadow-[0_8px_22px_-10px_rgba(0,86,214,0.22)] backdrop-blur-xs">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#EAF7FF] text-[#0056D6]">
              <Package className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="leading-tight">
              <p className="font-display text-sm font-extrabold text-[#0B2038] sm:text-base">
                {badgeCount.toLocaleString('en-IN')}{' '}
                {badgeCount === 1 ? 'Product' : 'Products'}
              </p>
              {hasActiveFilters && badgeCount !== totalCatalogCount && (
                <p className="text-[10px] font-medium text-[#64748B]">
                  of {totalCatalogCount.toLocaleString('en-IN')} total
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
