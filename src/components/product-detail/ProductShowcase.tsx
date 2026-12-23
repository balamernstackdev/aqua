import React, { useEffect, useRef, useState } from 'react';
import { Maximize2, ZoomIn } from 'lucide-react';
import { WishlistButton } from '@/components/WishlistButton';
import { ProductShowcase3D } from '@/components/ProductShowcase3D';
import { TransparentProductImage } from '@/components/TransparentProductImage';
import type { WishlistItem } from '@/context/WishlistContext';

interface ProductShowcaseProps {
  src: string;
  alt: string;
  wishlistProduct: WishlistItem;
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
  onOpenLightbox,
  onSwipeLeft,
  onSwipeRight,
  zoomScale = 2.0,
}: ProductShowcaseProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const touchStartXRef = useRef<number | null>(null);
  const touchStartYRef = useRef<number | null>(null);

  const [isHovering, setIsHovering] = useState(false);
  const [originX, setOriginX] = useState(50);
  const [originY, setOriginY] = useState(50);

  useEffect(() => {
    setIsHovering(false);
  }, [src]);

  const updatePointer = (clientX: number, clientY: number) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const px = clamp(((clientX - rect.left) / rect.width) * 100, 0, 100);
    const py = clamp(((clientY - rect.top) / rect.height) * 100, 0, 100);

    setOriginX(px);
    setOriginY(py);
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
    <div className="relative min-w-0 flex-1 overflow-hidden rounded-[16px]">
      <div
        ref={stageRef}
        onMouseEnter={handleMouseEnter}
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setIsHovering(false)}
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
        className="group relative w-full cursor-zoom-in overflow-hidden rounded-[16px] shadow-[0_14px_34px_-20px_rgba(0,86,214,0.28)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007BFF]"
      >
        {/* Preserved 3D showroom with podium, water splashes, floating leaves & parallax */}
        <ProductShowcase3D
          src={src}
          alt={alt}
          size="lg"
          index={0}
          fetchPriority="high"
          imageClassName="pdp-image-reveal"
          draggable={false}
        />

        {/* Contained In-Gallery Hover Zoom Preview (desktop fine-pointer only, full-bleed white background) */}
        {isHovering && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20 hidden overflow-hidden rounded-[16px] border border-[#7DD3FC] bg-white lg:block"
          >
            <TransparentProductImage
              src={src}
              alt=""
              style={{
                transform: `scale(${zoomScale})`,
                transformOrigin: `${originX}% ${originY}%`,
              }}
              className="h-full w-full select-none object-contain p-4 will-change-transform"
              draggable={false}
            />
            <div className="pointer-events-none absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-[#0B2038]/85 px-2.5 py-1 text-[11px] font-semibold text-white shadow-sm backdrop-blur-sm">
              <ZoomIn className="h-3 w-3" aria-hidden="true" />
              <span>{zoomScale.toFixed(1)}x Zoom • Click for Fullscreen</span>
            </div>
          </div>
        )}
      </div>

      {/* Floating circular Wishlist button (top-right) */}
      <div
        className="absolute right-3 top-3 z-30"
        onClick={(e) => e.stopPropagation()}
      >
        <WishlistButton
          variant="icon"
          className="h-9 w-9 border-[#D6E8F5] bg-white/95 text-[#0B2038] shadow-[0_4px_14px_-4px_rgba(11,32,56,0.22)] hover:border-[#FF4208]/40 hover:bg-white hover:text-[#FF4208]"
          product={wishlistProduct}
        />
      </div>

      {/* Floating circular Fullscreen / Expand button (bottom-right) */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onOpenLightbox();
        }}
        aria-label="Open fullscreen product preview"
        title="Fullscreen Preview"
        className="absolute bottom-3 right-3 z-30 hidden h-9 w-9 items-center justify-center rounded-full border border-[#D6E8F5] bg-white/95 text-[#0056D6] shadow-[0_4px_14px_-4px_rgba(11,32,56,0.22)] transition-all duration-200 hover:scale-105 hover:border-[#007BFF] hover:bg-white hover:text-[#007BFF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007BFF] lg:inline-flex"
      >
        <Maximize2 className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}
