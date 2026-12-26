import React, { useEffect, useRef, useState } from 'react';
import { Maximize2, ZoomIn } from 'lucide-react';
import { WishlistButton } from '@/components/WishlistButton';
import { TransparentProductImage } from '@/components/TransparentProductImage';
import type { WishlistItem } from '@/context/WishlistContext';
import { hasTransparentCutout } from '@/lib/transparentImageMap';
import { GlassDisplayPlatform } from './GlassDisplayPlatform';
import { ShowroomWaterWave } from './ShowroomWaterWave';

interface ProductShowcaseProps {
  src: string;
  alt: string;
  wishlistProduct: WishlistItem;
  /** Keep heavy commercial/industrial plants stationary on the glass podium */
  isHeavyUnit?: boolean;
  onOpenLightbox: () => void;
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
  zoomScale?: number;
}

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

export function ProductShowcase({
  src,
  alt,
  wishlistProduct,
  isHeavyUnit = false,
  onOpenLightbox,
  onSwipeLeft,
  onSwipeRight,
  zoomScale = 2.0,
}: ProductShowcaseProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const touchStartXRef = useRef<number | null>(null);
  const touchStartYRef = useRef<number | null>(null);
  const isTransparent = hasTransparentCutout(src);

  const [isHovering, setIsHovering] = useState(false);
  const [originX, setOriginX] = useState(50);
  const [originY, setOriginY] = useState(50);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  useEffect(() => {
    setIsHovering(false);
    setTilt({ rx: 0, ry: 0 });
  }, [src]);

  const updatePointer = (clientX: number, clientY: number) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const nx = clamp((clientX - rect.left) / rect.width, 0, 1);
    const ny = clamp((clientY - rect.top) / rect.height, 0, 1);

    setOriginX(nx * 100);
    setOriginY(ny * 100);
    // Subtle desktop parallax tilt (±4 degrees max)
    setTilt({
      rx: (0.5 - ny) * 6.5,
      ry: (nx - 0.5) * 6.5,
    });
  };

  const handleMouseEnter = (e: React.MouseEvent<HTMLDivElement>) => {
    if (
      typeof window !== 'undefined' &&
      (window.matchMedia('(pointer: coarse)').matches ||
        window.matchMedia('(hover: none)').matches)
    ) {
      return;
    }
    updatePointer(e.clientX, e.clientY);
    setIsHovering(true);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isHovering) return;
    updatePointer(e.clientX, e.clientY);
  };

  const handleMouseLeave = () => {
    setIsHovering(false);
    setTilt({ rx: 0, ry: 0 });
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 1) {
      touchStartXRef.current = e.touches[0].clientX;
      touchStartYRef.current = e.touches[0].clientY;
    }
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (touchStartXRef.current === null || touchStartYRef.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartXRef.current;
    const dy = e.changedTouches[0].clientY - touchStartYRef.current;
    touchStartXRef.current = null;
    touchStartYRef.current = null;

    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      if (dx < 0) onSwipeLeft?.();
      else onSwipeRight?.();
    }
  };

  return (
    <div className="relative min-w-0 flex-1 overflow-hidden rounded-[18px] sm:rounded-[20px]">
      <div
        ref={stageRef}
        onMouseEnter={handleMouseEnter}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        onClick={onOpenLightbox}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onOpenLightbox();
          }
        }}
        aria-label={`Inspect ${alt} in fullscreen`}
        className="group relative flex h-[275px] w-full cursor-zoom-in items-end justify-center overflow-hidden rounded-[18px] border border-[#CFE7F7] shadow-[0_14px_34px_-22px_rgba(0,86,214,0.28)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007BFF] sm:h-[360px] sm:rounded-[20px] lg:h-[440px]"
        style={{
          // Layer 1: Soft sky-blue showroom gradient background
          background:
            'radial-gradient(ellipse at 50% 24%, #FFFFFF 0%, #D8F0FF 42%, #B5E0FA 78%, #A2D7F6 100%)',
          perspective: '1000px',
        }}
      >
        {/* Layer 2: Soft ambient radial lighting */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0"
          style={{
            background:
              'radial-gradient(circle at 22% 18%, rgba(255,255,255,0.75) 0%, transparent 45%), radial-gradient(circle at 80% 30%, rgba(165,243,255,0.45) 0%, transparent 42%)',
          }}
        />

        {/* Layer 3 & 4: Animated transparent water waves & reflective floor ripples */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1] transition-transform duration-300 ease-out"
          style={{
            transform: `translate3d(${(-tilt.ry * 1.4).toFixed(1)}px, ${(tilt.rx * 1.1).toFixed(1)}px, 0)`,
          }}
        >
          <ShowroomWaterWave />
        </div>

        {/* Layer 5: Realistic 3D cylindrical glass podium */}
        <div
          className="pointer-events-none absolute inset-0 z-[2]"
          style={{
            transform: `translate3d(${(-tilt.ry * 0.6).toFixed(1)}px, ${(tilt.rx * 0.5).toFixed(1)}px, 0)`,
            transition: 'transform 300ms ease-out',
          }}
        >
          <GlassDisplayPlatform />
        </div>

        {/* Layer 6: Realistic contact shadow directly beneath product */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-[12.5%] left-1/2 z-[3] h-[14px] w-[58%] max-w-[300px] -translate-x-1/2 rounded-[50%] sm:bottom-[13%] sm:h-[16px]"
          style={{
            background:
              'radial-gradient(ellipse at 50% 50%, rgba(11, 32, 56, 0.34) 0%, rgba(11, 32, 56, 0.14) 52%, transparent 78%)',
          }}
        />

        {/* Layer 7: Transparent product image (separate wrappers for parallax / float / hover zoom) */}
        <div
          className="relative z-[4] flex h-full w-full items-end justify-center px-5 pb-[11.5%] pt-[5%] sm:px-7 sm:pb-[11.8%]"
          style={{
            transform: `rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg) translateZ(18px)`,
            transition: isHovering ? 'transform 120ms ease-out' : 'transform 380ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          <div
            className={`flex h-full w-full items-end justify-center ${
              isHeavyUnit ? '' : 'pdp-product-float'
            }`}
          >
            <TransparentProductImage
              src={src}
              alt={alt}
              fetchPriority="high"
              draggable={false}
              className={`pdp-image-reveal max-h-[92%] max-w-[92%] select-none object-contain transition-transform duration-[380ms] ease-out group-hover:scale-[1.035] ${
                isTransparent ? '' : 'rounded-[12px] bg-white/95 p-2 shadow-md'
              }`}
            />
          </div>
        </div>

        {/* Contained In-Gallery Hover Zoom Preview (desktop fine-pointer only; never overlaps product info) */}
        {isHovering && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20 hidden overflow-hidden rounded-[20px] border border-[#7DD3FC] bg-white lg:block"
          >
            <TransparentProductImage
              src={src}
              alt=""
              style={{
                transform: `scale(${zoomScale})`,
                transformOrigin: `${originX}% ${originY}%`,
              }}
              className="h-full w-full select-none object-contain p-5 will-change-transform"
              draggable={false}
            />
            <div className="pointer-events-none absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-[#0B2038]/85 px-2.5 py-1 text-[11px] font-semibold text-white shadow-sm backdrop-blur-sm">
              <ZoomIn className="h-3 w-3" aria-hidden="true" />
              <span>{zoomScale.toFixed(1)}x Zoom • Click for Fullscreen</span>
            </div>
          </div>
        )}
      </div>

      {/* Layer 8: Floating circular Wishlist button (top-right, 40–42px) */}
      <div
        className="absolute right-3 top-3 z-30 sm:right-3.5 sm:top-3.5"
        onClick={(e) => e.stopPropagation()}
      >
        <WishlistButton
          variant="icon"
          className="h-10 w-10 border-[#D6E8F5] bg-white/95 text-[#0B2038] shadow-[0_6px_16px_-6px_rgba(11,32,56,0.22)] hover:border-[#FF4208]/40 hover:bg-white hover:text-[#FF4208] sm:h-[42px] sm:w-[42px] [&>svg]:h-[19px] [&>svg]:w-[19px]"
          product={wishlistProduct}
        />
      </div>

      {/* Layer 8: Floating circular Fullscreen / Expand button (bottom-right, 40–42px) */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onOpenLightbox();
        }}
        aria-label="Open fullscreen product preview"
        title="Fullscreen Preview"
        className="absolute bottom-3 right-3 z-30 inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#D6E8F5] bg-white/95 text-[#0056D6] shadow-[0_6px_16px_-6px_rgba(11,32,56,0.22)] transition-all duration-200 hover:scale-105 hover:border-[#007BFF] hover:bg-white hover:text-[#007BFF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007BFF] sm:bottom-3.5 sm:right-3.5 sm:h-[42px] sm:w-[42px]"
      >
        <Maximize2 className="h-[18px] w-[18px]" aria-hidden="true" />
      </button>
    </div>
  );
}
