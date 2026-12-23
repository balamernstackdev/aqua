import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ShoppingBag } from 'lucide-react';

interface CartPageBannerProps {
  totalItems: number;
  showContinueShopping?: boolean;
}

export function CartPageBanner({
  totalItems,
  showContinueShopping = true,
}: CartPageBannerProps) {
  return (
    <section
      aria-label="Shopping cart header"
      className="relative overflow-hidden border-b border-[#D6E8F5]"
      style={{
        background:
          'linear-gradient(105deg, #FFFFFF 0%, #F4FAFF 38%, #E6F5FF 72%, #F0FAFF 100%)',
      }}
    >
      {/* Decorative translucent flowing water waves (right side, strictly behind content) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      >
        <div
          className="absolute -right-10 -top-12 h-48 w-[420px] rounded-full opacity-55"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(0,198,255,0.22) 0%, rgba(125,211,252,0.08) 55%, transparent 75%)',
          }}
        />
        <svg
          viewBox="0 0 1440 160"
          preserveAspectRatio="none"
          className="cart-wave-drift absolute inset-x-[-20px] bottom-0 h-[86%] w-[calc(100%+40px)] opacity-85"
        >
          <defs>
            <linearGradient id="cartBannerWaveA" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="rgba(186,230,253,0.05)" />
              <stop offset="48%" stopColor="rgba(56,189,248,0.26)" />
              <stop offset="80%" stopColor="rgba(14,165,233,0.34)" />
              <stop offset="100%" stopColor="rgba(56,189,248,0.18)" />
            </linearGradient>
            <linearGradient id="cartBannerWaveB" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="rgba(255,255,255,0)" />
              <stop offset="55%" stopColor="rgba(0,198,255,0.2)" />
              <stop offset="88%" stopColor="rgba(0,123,255,0.22)" />
              <stop offset="100%" stopColor="rgba(125,211,252,0.14)" />
            </linearGradient>
          </defs>
          <path
            d="M420,160 C600,90 740,150 930,104 C1120,58 1260,8 1440,26 L1440,160 Z"
            fill="url(#cartBannerWaveA)"
          />
          <path
            d="M520,160 C720,108 860,156 1050,118 C1220,84 1340,34 1440,56 L1440,160 Z"
            fill="url(#cartBannerWaveB)"
          />
          <path
            d="M610,138 C780,82 960,132 1170,74 C1285,42 1365,20 1440,28"
            fill="none"
            stroke="rgba(255,255,255,0.82)"
            strokeWidth="2.5"
          />
        </svg>

        {/* Subtle floating water droplets */}
        <span className="cart-droplet absolute right-[28%] top-[28%] hidden h-2.5 w-2.5 rounded-full border border-white/90 bg-[#38BDF8]/30 sm:block" />
        <span
          className="cart-droplet absolute right-[36%] top-[46%] hidden h-2 w-2 rounded-full border border-white/90 bg-white/75 md:block"
          style={{ animationDelay: '1.2s' }}
        />
        <span
          className="cart-droplet absolute right-[16%] top-[34%] hidden h-1.5 w-1.5 rounded-full bg-[#00C6FF]/45 md:block"
          style={{ animationDelay: '2.1s' }}
        />
      </div>

      <div className="relative z-10 mx-auto flex min-h-[88px] max-w-[1440px] flex-col justify-center gap-2 px-4 py-4 sm:min-h-[116px] sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-5 lg:min-h-[124px] lg:px-8">
        <div className="min-w-0">
          {/* Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            className="mb-1.5 flex flex-wrap items-center gap-1.5 text-[12px] text-[#64748B] sm:text-[13px]"
          >
            <Link
              to="/"
              className="transition-colors hover:text-[#007BFF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007BFF]"
            >
              Home
            </Link>
            <span aria-hidden="true" className="text-slate-400">
              /
            </span>
            <span className="font-semibold text-[#0B2038]">Shopping Cart</span>
          </nav>

          {/* Heading Row */}
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
            <ShoppingBag
              className="h-7 w-7 shrink-0 text-[#0B2038] sm:h-8 sm:w-8"
              strokeWidth={1.9}
              aria-hidden="true"
            />
            <h1 className="font-display text-[22px] font-bold leading-tight tracking-tight text-[#0B2038] sm:text-[26px] lg:text-[28px]">
              Shopping Cart
            </h1>
            <span
              aria-live="polite"
              className="inline-flex items-center rounded-full border border-[#BAE6FD] bg-[#E0F2FE] px-2.5 py-0.5 text-[12px] font-semibold text-[#0066CC] sm:px-3 sm:text-[13px]"
            >
              {totalItems} {totalItems === 1 ? 'item' : 'items'}
            </span>
          </div>
        </div>

        {showContinueShopping && (
          <Link
            to="/products"
            className="group inline-flex w-fit shrink-0 items-center gap-1.5 self-start rounded-full border border-[#BAE6FD]/80 bg-white/85 px-3.5 py-1.5 text-[13px] font-semibold text-[#0066CC] shadow-xs backdrop-blur-sm transition-all duration-200 hover:border-[#007BFF] hover:bg-white hover:text-[#0056D6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007BFF] sm:self-center sm:border-transparent sm:bg-transparent sm:px-2 sm:py-1 sm:shadow-none sm:underline sm:decoration-[#007BFF]/45 sm:underline-offset-4 sm:hover:bg-white/60 sm:hover:decoration-[#0056D6]"
          >
            <ArrowLeft
              className="h-4 w-4 transition-transform duration-200 group-hover:-translate-x-0.5"
              aria-hidden="true"
            />
            <span>Continue Shopping</span>
          </Link>
        )}
      </div>
    </section>
  );
}
