import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ChevronRight, Lock } from 'lucide-react';

export function CheckoutBanner() {
  return (
    <section
      aria-label="Checkout header"
      className="relative overflow-hidden border-b border-[#D6E8F5]"
      style={{
        background:
          'linear-gradient(135deg, #FFFFFF 0%, #F2FAFF 52%, #DEF3FF 100%)',
      }}
    >
      {/* Subtle decorative animated water waves & floating droplets behind content */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        {/* Soft cyan radial glow on right */}
        <div
          className="absolute -right-10 -top-10 h-44 w-72 rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(0,198,255,0.22) 0%, rgba(125,211,252,0.12) 55%, transparent 78%)',
          }}
        />

        {/* Animated transparent water waves */}
        <svg
          viewBox="0 0 1200 110"
          preserveAspectRatio="none"
          className="chk-wave absolute inset-x-[-16px] bottom-0 h-16 w-[calc(100%+32px)] opacity-75"
        >
          <path
            d="M0 64 C 240 24, 480 96, 760 44 C 960 12, 1100 54, 1200 32 L 1200 110 L 0 110 Z"
            fill="rgba(125,211,252,0.24)"
          />
          <path
            d="M0 80 C 280 48, 560 104, 860 60 C 1020 38, 1120 68, 1200 52 L 1200 110 L 0 110 Z"
            fill="rgba(0,198,255,0.14)"
          />
        </svg>

        {/* Small floating water droplets on right */}
        <svg
          viewBox="0 0 120 80"
          fill="none"
          className="chk-droplet absolute right-[16%] top-3 hidden h-14 w-24 opacity-70 sm:block"
        >
          <path
            d="M36 14 C 36 14, 29 27, 29 33 C 29 36.8, 32.1 40, 36 40 C 39.9 40, 43 36.8, 43 33 C 43 27, 36 14, 36 14 Z"
            fill="url(#chkDrop1)"
          />
          <circle cx="72" cy="24" r="4.5" fill="#00C6FF" fillOpacity="0.45" />
          <circle cx="94" cy="44" r="3" fill="#007BFF" fillOpacity="0.32" />
          <defs>
            <linearGradient id="chkDrop1" x1="36" y1="14" x2="36" y2="40" gradientUnits="userSpaceOnUse">
              <stop stopColor="#00C6FF" stopOpacity="0.7" />
              <stop offset="1" stopColor="#007BFF" stopOpacity="0.45" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      {/* Foreground Content (Desktop ~104px, Mobile ~78px) */}
      <div className="relative z-10 mx-auto flex min-h-[78px] max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:min-h-[104px] sm:px-6 lg:px-8">
        <div className="min-w-0">
          {/* Breadcrumb: Home / Cart / Checkout */}
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1 text-[12px] font-medium text-[#64748B] sm:text-[13px]"
          >
            <Link to="/" className="transition-colors hover:text-[#007BFF]">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#94A3B8]" aria-hidden="true" />
            <Link to="/cart" className="transition-colors hover:text-[#007BFF]">
              Cart
            </Link>
            <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#94A3B8]" aria-hidden="true" />
            <span aria-current="page" className="font-semibold text-[#0B2038]">
              Checkout
            </span>
          </nav>

          {/* Heading with Lock outline icon */}
          <div className="mt-1 flex items-center gap-2.5">
            <Lock
              className="h-6 w-6 shrink-0 text-[#0B2038] sm:h-7 sm:w-7"
              strokeWidth={2}
              aria-hidden="true"
            />
            <h1 className="font-display text-[21px] font-bold leading-tight tracking-tight text-[#0B2038] sm:text-[26px] lg:text-[28px]">
              Checkout
            </h1>
          </div>
        </div>

        {/* Right: Back to Cart button */}
        <Link
          to="/cart"
          className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-[10px] border border-[#D6E8F5] bg-white/95 px-3.5 text-[13px] font-semibold text-[#0B2038] shadow-[0_4px_12px_-6px_rgba(11,32,56,0.18)] transition-all duration-200 hover:border-[#007BFF] hover:bg-[#EAF7FF] hover:text-[#0056D6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007BFF] sm:h-10 sm:px-4"
        >
          <ArrowLeft className="h-4 w-4 text-[#007BFF]" aria-hidden="true" />
          <span>Back to Cart</span>
        </Link>
      </div>
    </section>
  );
}
