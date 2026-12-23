import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Heart } from 'lucide-react';

interface EmptyCartProps {
  signedIn: boolean;
  wishlistCount: number;
}

export function EmptyCart({ signedIn, wishlistCount }: EmptyCartProps) {
  return (
    <div
      className="cart-row-enter relative overflow-hidden rounded-[20px] border border-[#D6E8F5] px-6 py-12 text-center shadow-[0_10px_30px_-18px_rgba(0,86,214,0.18)] sm:py-16"
      style={{
        background:
          'linear-gradient(155deg, #FFFFFF 0%, #F4FAFF 52%, #E6F6FF 100%)',
      }}
    >
      {/* Subtle decorative corner wave */}
      <svg
        aria-hidden="true"
        viewBox="0 0 600 100"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-20 w-full opacity-60"
      >
        <path
          d="M0,45 C140,85 280,10 430,50 C505,70 560,42 600,32 L600,100 L0,100 Z"
          fill="rgba(56,189,248,0.16)"
        />
      </svg>

      <div className="relative z-10 mx-auto max-w-md">
        {/* Illustrated Shopping Cart with Water Droplets */}
        <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full border border-[#BAE6FD] bg-white shadow-[0_10px_24px_-12px_rgba(0,123,255,0.32)]">
          <svg
            viewBox="0 0 88 88"
            fill="none"
            className="h-14 w-14"
            aria-hidden="true"
          >
            <path
              d="M14 22h8l7.5 31.5a4 4 0 0 0 3.9 3.1h29.8a4 4 0 0 0 3.9-3.1L72 31H24"
              stroke="#0066CC"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="35" cy="67" r="4.5" fill="#007BFF" />
            <circle cx="60" cy="67" r="4.5" fill="#007BFF" />
            {/* Water droplets above cart */}
            <path
              d="M44 10 C44 10 38 18.2 38 22 A6 6 0 0 0 50 22 C50 18.2 44 10 44 10 Z"
              fill="#00C6FF"
              fillOpacity="0.88"
            />
            <path
              d="M57 14 C57 14 53.5 19 53.5 21.3 A3.5 3.5 0 0 0 60.5 21.3 C60.5 19 57 14 57 14 Z"
              fill="#38BDF8"
              fillOpacity="0.72"
            />
          </svg>
        </div>

        <h2 className="mt-5 font-display text-[22px] font-bold text-[#0B2038] sm:text-[24px]">
          {!signedIn ? 'Sign in to access your cart' : 'Your cart is empty'}
        </h2>
        <p className="mt-2 text-[14px] leading-relaxed text-[#64748B]">
          {!signedIn
            ? 'Please sign in to your account to add water purification systems to your cart and place orders.'
            : 'Explore domestic RO purifiers, commercial systems, and water dispensers to build your order.'}
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {!signedIn && (
            <Link
              to="/auth/signin?redirect=%2Fcart"
              className="inline-flex h-[44px] items-center gap-2 rounded-[12px] bg-gradient-to-r from-[#007BFF] to-[#0056D6] px-5 text-[14px] font-semibold text-white shadow-[0_8px_18px_-8px_rgba(0,86,214,0.55)] transition-all hover:-translate-y-0.5 hover:from-[#006DF0] hover:to-[#004CBE]"
            >
              <span>Sign In</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          )}

          <Link
            to="/products"
            className={`inline-flex h-[44px] items-center gap-2 rounded-[12px] px-5 text-[14px] font-semibold transition-all ${
              !signedIn
                ? 'border border-[#BAE6FD] bg-white text-[#0066CC] hover:border-[#007BFF] hover:bg-[#EAF7FF]'
                : 'bg-gradient-to-r from-[#007BFF] to-[#0056D6] text-white shadow-[0_8px_18px_-8px_rgba(0,86,214,0.55)] hover:-translate-y-0.5 hover:from-[#006DF0] hover:to-[#004CBE]'
            }`}
          >
            <span>Explore Products</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>

          {signedIn && (
            <Link
              to="/wishlist"
              className="inline-flex h-[44px] items-center gap-2 rounded-[12px] border border-[#CFE3F2] bg-white px-5 text-[14px] font-semibold text-[#0B2038] transition-colors hover:border-[#007BFF] hover:bg-[#EAF7FF] hover:text-[#0066CC]"
            >
              <Heart className="h-4 w-4 text-[#007BFF]" aria-hidden="true" />
              <span>
                View Wishlist{wishlistCount > 0 ? ` (${wishlistCount})` : ''}
              </span>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
