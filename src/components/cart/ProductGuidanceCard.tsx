import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Headphones } from 'lucide-react';

export function ProductGuidanceCard() {
  return (
    <section
      aria-label="Product guidance support"
      className="relative overflow-hidden rounded-[16px] border border-[#BEE3F8] p-5 shadow-[0_6px_22px_-16px_rgba(0,123,255,0.28)]"
      style={{
        background:
          'linear-gradient(125deg, #F5FBFF 0%, #EAF7FF 52%, #D9F2FF 100%)',
      }}
    >
      {/* Decorative water wave in bottom-right corner */}
      <svg
        aria-hidden="true"
        viewBox="0 0 260 110"
        preserveAspectRatio="none"
        className="pointer-events-none absolute bottom-0 right-0 h-[82%] w-[62%] opacity-90"
      >
        <defs>
          <linearGradient id="guidanceWaveGrad" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="rgba(56,189,248,0.12)" />
            <stop offset="65%" stopColor="rgba(14,165,233,0.34)" />
            <stop offset="100%" stopColor="rgba(0,123,255,0.26)" />
          </linearGradient>
        </defs>
        <path
          d="M20,110 C82,66 146,102 204,54 C226,35 244,18 260,10 L260,110 Z"
          fill="url(#guidanceWaveGrad)"
        />
        <path
          d="M52,110 C112,72 172,100 226,56 C240,44 252,32 260,26"
          fill="none"
          stroke="rgba(255,255,255,0.8)"
          strokeWidth="2"
        />
      </svg>

      {/* Small floating bubbles */}
      <span
        aria-hidden="true"
        className="cart-droplet pointer-events-none absolute right-6 top-4 h-2.5 w-2.5 rounded-full border border-white/90 bg-white/50"
      />
      <span
        aria-hidden="true"
        className="cart-droplet pointer-events-none absolute bottom-7 right-24 h-1.5 w-1.5 rounded-full bg-[#00C6FF]/45"
        style={{ animationDelay: '1.4s' }}
      />

      <div className="relative z-10 flex items-center gap-3.5">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/90 bg-white/80 text-[#0066CC] shadow-xs">
          <Headphones className="h-7 w-7" strokeWidth={1.85} aria-hidden="true" />
        </span>

        <div className="min-w-0">
          <h3 className="font-display text-[17px] font-bold leading-snug text-[#0B2038]">
            Need help with your order?
          </h3>
          <Link
            to="/enquiry"
            className="group mt-1 inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#0066CC] underline decoration-[#007BFF]/45 underline-offset-4 transition-colors hover:text-[#0056D6] hover:decoration-[#0056D6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007BFF]"
          >
            <span>Get Product Guidance</span>
            <ArrowRight
              className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        </div>
      </div>
    </section>
  );
}
