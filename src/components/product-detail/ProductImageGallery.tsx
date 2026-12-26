import React, { useCallback, useState } from 'react';
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp } from 'lucide-react';
import type { WishlistItem } from '@/context/WishlistContext';
import { ProductImageLightbox, type GalleryImageItem } from './ProductImageLightbox';
import { ProductShowcase } from './ProductShowcase';

interface ProductImageGalleryProps {
  images: GalleryImageItem[];
  productName: string;
  selectedIndex: number;
  onSelectIndex: (idx: number) => void;
  wishlistProduct: WishlistItem;
  isHeavyUnit?: boolean;
}

export function ProductImageGallery({
  images,
  productName,
  selectedIndex,
  onSelectIndex,
  wishlistProduct,
  isHeavyUnit = false,
}: ProductImageGalleryProps) {
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const safeImages: GalleryImageItem[] =
    images.length > 0
      ? images
      : [{ id: 1, url: '/images/cat-domestic.webp', alt: productName, isPrimary: true }];

  const clampedIndex = Math.min(Math.max(selectedIndex, 0), safeImages.length - 1);
  const activeImage = safeImages[clampedIndex];
  const hasMultiple = safeImages.length > 1;
  // Only show navigation arrows when thumbnails exceed the visible slot count (5 fits beside 396px showcase)
  const needsArrows = safeImages.length > 5;

  const goPrev = useCallback(() => {
    if (!hasMultiple) return;
    onSelectIndex((clampedIndex - 1 + safeImages.length) % safeImages.length);
  }, [clampedIndex, hasMultiple, onSelectIndex, safeImages.length]);

  const goNext = useCallback(() => {
    if (!hasMultiple) return;
    onSelectIndex((clampedIndex + 1) % safeImages.length);
  }, [clampedIndex, hasMultiple, onSelectIndex, safeImages.length]);

  const handleThumbKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!hasMultiple) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
      e.preventDefault();
      goNext();
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
      e.preventDefault();
      goPrev();
    }
  };

  return (
    <div className="pdp-fade-up flex flex-col-reverse gap-3 md:flex-row md:items-start">
      {/* Thumbnail Column (Vertical 64x64 on desktop/tablet, Horizontal below on mobile) */}
      {hasMultiple && (
        <div
          onKeyDown={handleThumbKeyDown}
          className="flex items-center gap-2 md:w-16 md:shrink-0 md:flex-col"
        >
          {needsArrows && (
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous product image"
              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#D6E8F5] bg-white text-[#0B2038] shadow-xs transition-all hover:border-[#007BFF] hover:bg-[#EAF7FF] hover:text-[#007BFF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007BFF]"
            >
              <ChevronUp className="hidden h-3.5 w-3.5 md:block" aria-hidden="true" />
              <ChevronLeft className="h-3.5 w-3.5 md:hidden" aria-hidden="true" />
            </button>
          )}

          <div className="no-scrollbar flex flex-1 gap-2 overflow-x-auto py-0.5 md:max-h-[360px] md:w-full md:flex-col md:overflow-y-auto md:overflow-x-visible">
            {safeImages.map((img, idx) => {
              const isSelected = idx === clampedIndex;
              return (
                <button
                  key={img.id ?? idx}
                  type="button"
                  onClick={() => onSelectIndex(idx)}
                  aria-label={`View image ${idx + 1} of ${productName}`}
                  aria-current={isSelected ? 'true' : undefined}
                  className={`relative h-16 w-16 shrink-0 overflow-hidden rounded-[10px] bg-white p-1 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007BFF] ${
                    isSelected
                      ? 'border-2 border-[#007BFF] shadow-[0_4px_12px_-6px_rgba(0,123,255,0.45)]'
                      : 'border border-[#D6E8F5] opacity-80 hover:border-[#7DD3FC] hover:opacity-100'
                  }`}
                >
                  <img
                    src={img.url}
                    alt={img.alt}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-contain"
                  />
                </button>
              );
            })}
          </div>

          {needsArrows && (
            <button
              type="button"
              onClick={goNext}
              aria-label="Next product image"
              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#D6E8F5] bg-white text-[#0B2038] shadow-xs transition-all hover:border-[#007BFF] hover:bg-[#EAF7FF] hover:text-[#007BFF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007BFF]"
            >
              <ChevronDown className="hidden h-3.5 w-3.5 md:block" aria-hidden="true" />
              <ChevronRight className="h-3.5 w-3.5 md:hidden" aria-hidden="true" />
            </button>
          )}
        </div>
      )}

      {/* Main 3D Showroom Showcase */}
      <ProductShowcase
        src={activeImage.url}
        alt={activeImage.alt}
        isHeavyUnit={isHeavyUnit}
        wishlistProduct={{
          ...wishlistProduct,
          imageUrl: activeImage.url,
          imageAlt: activeImage.alt,
        }}
        onOpenLightbox={() => setLightboxOpen(true)}
        onSwipeLeft={goNext}
        onSwipeRight={goPrev}
      />

      {/* Fullscreen Lightbox */}
      <ProductImageLightbox
        images={safeImages}
        activeIndex={clampedIndex}
        productName={productName}
        isOpen={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        onSelectIndex={onSelectIndex}
      />
    </div>
  );
}
