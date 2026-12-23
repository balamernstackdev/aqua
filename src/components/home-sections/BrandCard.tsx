import React, { memo, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { BRAND_IMAGE_LOGOS, BrandLogo } from '@/components/BrandLogo';
import type { BrandSummary } from '@/lib/types';

interface BrandCardProps {
  brand: BrandSummary;
  index: number;
  revealed: boolean;
}

export const BrandCard = memo(function BrandCard({
  brand,
  index,
  revealed,
}: BrandCardProps) {
  const tiltRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);
  const isTouchRef = useRef(false);
  const reducedMotionRef = useRef(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    isTouchRef.current = window.matchMedia('(pointer: coarse)').matches;
    reducedMotionRef.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLAnchorElement>) => {
    if (isTouchRef.current || reducedMotionRef.current || e.pointerType === 'touch') {
      return;
    }
    const cardEl = e.currentTarget;
    const clientX = e.clientX;
    const clientY = e.clientY;

    if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
    rafRef.current = window.requestAnimationFrame(() => {
      const rect = cardEl.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0 || !tiltRef.current) return;
      const nx = Math.max(-1, Math.min(1, ((clientX - rect.left) / rect.width - 0.5) * 2));
      const ny = Math.max(-1, Math.min(1, ((clientY - rect.top) / rect.height - 0.5) * 2));
      const rotY = nx * 4;
      const rotX = -ny * 3.5;
      tiltRef.current.style.transform = `perspective(1000px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`;
      rafRef.current = null;
    });
  };

  const handlePointerLeave = () => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (tiltRef.current) {
      tiltRef.current.style.transform = '';
    }
  };

  const resolvedLogoUrl = brand.logoUrl || BRAND_IMAGE_LOGOS[brand.slug] || null;

  return (
    /* Wrapper 1: Staggered viewport entrance */
    <div
      className={`shrink-0 snap-start w-[78%] min-[360px]:w-[calc((100%-10px)/2)] md:w-[calc((100%-32px)/3)] lg:w-[calc((100%-48px)/4)] xl:w-[calc((100%-80px)/6)] ${
        revealed ? 'hsec-reveal' : 'opacity-0'
      }`}
      style={{ animationDelay: `${Math.min(index, 7) * 65}ms` }}
    >
      {/* Wrapper 2: Hover elevation & border highlight */}
      <Link
        to={`/brands/${brand.slug}`}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onPointerCancel={handlePointerLeave}
        className="hsec-brand-card group block h-[76px] rounded-[12px] border border-[#D6E8F5] bg-white/95 shadow-[0_8px_18px_-12px_rgba(0,198,255,0.42),0_4px_10px_-8px_rgba(11,32,56,0.14)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007BFF] focus-visible:ring-offset-2 sm:h-[90px] sm:rounded-[14px] lg:h-[94px]"
      >
        {/* Wrapper 3: Mouse-based 3D tilt (max 4deg) */}
        <div
          ref={tiltRef}
          className="flex h-full w-full items-center gap-2 p-2.5 transition-transform duration-200 ease-out sm:gap-2 sm:px-2.5 sm:py-3"
        >
          {/* Logo Container */}
          <div className="flex h-[46px] w-[52px] shrink-0 items-center justify-center overflow-hidden rounded-[8px] border border-[#E6F2FA] bg-white p-1 min-[390px]:w-[60px] sm:h-[56px] sm:w-[76px] sm:rounded-[10px] sm:p-1.5">
            {resolvedLogoUrl ? (
              <img
                src={resolvedLogoUrl}
                alt={brand.logoAlt || brand.name}
                loading="lazy"
                decoding="async"
                className="max-h-full max-w-full object-contain transition-transform duration-300 group-hover:scale-105"
              />
            ) : (
              <div className="transition-transform duration-300 group-hover:scale-105">
                <BrandLogo
                  slug={brand.slug}
                  name={brand.name}
                  logoUrl={brand.logoUrl}
                  logoAlt={brand.logoAlt}
                  size="sm"
                  bordered={false}
                />
              </div>
            )}
          </div>

          {/* Subtle Vertical Divider */}
          <span
            aria-hidden="true"
            className="h-10 w-px shrink-0 bg-gradient-to-b from-transparent via-[#D6E8F5] to-transparent"
          />

          {/* Brand Name + Dynamic Product Count */}
          <div className="min-w-0 flex-1">
            <p
              title={brand.name}
              className="truncate font-display text-[13px] font-bold leading-snug text-[#0B2038] transition-colors group-hover:text-[#0056D6] sm:text-[15.5px]"
            >
              {brand.name}
            </p>
            <p className="mt-0.5 truncate text-[11px] font-medium text-[#64748B] sm:text-[12.5px]">
              {brand.productCount} {brand.productCount === 1 ? 'product' : 'products'}
            </p>
          </div>
        </div>
      </Link>
    </div>
  );
});
