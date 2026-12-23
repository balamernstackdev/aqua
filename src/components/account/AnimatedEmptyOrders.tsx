import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export function AnimatedEmptyOrders() {
  return (
    <div className="relative overflow-hidden rounded-[14px] border border-[#E2EFF9] bg-gradient-to-b from-[#FAFDFF] via-[#F4FAFF] to-[#ECF7FF]/70 px-5 py-9 text-center">
      {/* Soft cyan ambient radial glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/3 h-40 w-56 -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(0,217,255,0.22) 0%, rgba(0,123,255,0.08) 52%, transparent 74%)',
        }}
      />

      {/* Animated 3D Blue Open Package + Water Ripple Platform */}
      <div className="relative mx-auto flex h-[126px] w-[180px] items-center justify-center">
        {/* Expanding water ripple rings */}
        <span
          aria-hidden="true"
          className="acct-ripple-ring pointer-events-none absolute bottom-3 left-1/2 h-7 w-32 -translate-x-1/2 rounded-[50%] border border-[#38BDF8]/65"
        />
        <span
          aria-hidden="true"
          style={{ animationDelay: '1.6s' }}
          className="acct-ripple-ring pointer-events-none absolute bottom-3 left-1/2 h-7 w-32 -translate-x-1/2 rounded-[50%] border border-[#00D9FF]/55"
        />

        {/* Synchronized soft contact shadow */}
        <span
          aria-hidden="true"
          className="acct-box-shadow pointer-events-none absolute bottom-4 left-1/2 h-4 w-24 -translate-x-1/2 rounded-[50%]"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(3,27,52,0.26) 0%, rgba(0,123,255,0.12) 55%, transparent 78%)',
          }}
        />

        {/* Floating decorative particles */}
        <span
          aria-hidden="true"
          className="cart-droplet pointer-events-none absolute left-7 top-6 h-2 w-2 rounded-full bg-[#38BDF8]/70"
        />
        <span
          aria-hidden="true"
          style={{ animationDelay: '1.1s' }}
          className="cart-droplet pointer-events-none absolute right-8 top-4 h-1.5 w-1.5 rounded-full bg-[#00D9FF]/80"
        />
        <span
          aria-hidden="true"
          style={{ animationDelay: '2s' }}
          className="cart-droplet pointer-events-none absolute right-5 top-14 h-2 w-2 rounded-full border border-[#7DD3FC] bg-white/80"
        />

        {/* Floating 3D Open Cardboard Package SVG */}
        <svg
          viewBox="0 0 140 120"
          fill="none"
          aria-hidden="true"
          className="acct-box-float relative z-10 h-[96px] w-[112px] drop-shadow-[0_12px_16px_rgba(0,86,214,0.18)]"
        >
          <defs>
            <linearGradient id="pkgFrontL" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#38BDF8" />
              <stop offset="100%" stopColor="#0284C7" />
            </linearGradient>
            <linearGradient id="pkgFrontR" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#007BFF" />
              <stop offset="100%" stopColor="#0056D6" />
            </linearGradient>
            <linearGradient id="pkgInside" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#083B6E" />
              <stop offset="100%" stopColor="#031B34" />
            </linearGradient>
            <linearGradient id="pkgFlapL" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#BAE6FD" />
              <stop offset="100%" stopColor="#38BDF8" />
            </linearGradient>
            <linearGradient id="pkgFlapR" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#7DD3FC" />
              <stop offset="100%" stopColor="#0EA5E9" />
            </linearGradient>
          </defs>

          {/* Back open interior cavity */}
          <polygon points="70,28 112,46 70,64 28,46" fill="url(#pkgInside)" />

          {/* Back flaps */}
          <polygon points="70,28 28,46 16,32 58,15" fill="#7DD3FC" opacity="0.88" />
          <polygon points="70,28 112,46 124,32 82,15" fill="#38BDF8" opacity="0.92" />

          {/* Left & right main 3D box faces */}
          <polygon points="28,46 70,64 70,104 28,86" fill="url(#pkgFrontL)" />
          <polygon points="112,46 70,64 70,104 112,86" fill="url(#pkgFrontR)" />

          {/* Subtle center ridge highlight */}
          <line x1="70" y1="64" x2="70" y2="104" stroke="#E0F7FF" strokeOpacity="0.65" strokeWidth="1.4" />

          {/* Front open flaps with subtle lid motion */}
          <g className="acct-lid-l">
            <polygon points="28,46 70,64 56,77 14,58" fill="url(#pkgFlapL)" />
          </g>
          <g className="acct-lid-r">
            <polygon points="112,46 70,64 84,77 126,58" fill="url(#pkgFlapR)" />
          </g>

          {/* Small water droplet emblem on right face */}
          <path
            d="M92 73 C92 73 86.5 80 86.5 83.2 A5.5 5.5 0 0 0 97.5 83.2 C97.5 80 92 73 92 73 Z"
            fill="#A5F3FF"
            fillOpacity="0.88"
          />
        </svg>
      </div>

      <h3 className="mt-1 font-display text-[17px] font-bold text-[#0B2038]">
        No orders yet
      </h3>
      <p className="mx-auto mt-1 max-w-xs text-[13px] text-[#64748B]">
        You haven&apos;t placed any orders yet.
      </p>

      <Link
        to="/products"
        className="group/btn mt-4 inline-flex h-[42px] items-center gap-2 rounded-[10px] bg-gradient-to-r from-[#007BFF] to-[#0056D6] px-5 text-[13.5px] font-semibold text-white shadow-[0_8px_18px_-8px_rgba(0,86,214,0.58)] transition-all duration-200 hover:-translate-y-0.5 hover:from-[#006DF0] hover:to-[#004CBE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007BFF] focus-visible:ring-offset-2"
      >
        <span>Browse Products</span>
        <ArrowRight
          className="h-4 w-4 transition-transform duration-200 group-hover/btn:translate-x-1"
          aria-hidden="true"
        />
      </Link>
    </div>
  );
}
