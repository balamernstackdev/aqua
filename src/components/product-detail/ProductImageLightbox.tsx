import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from 'lucide-react';
import { TransparentProductImage } from '@/components/TransparentProductImage';

export interface GalleryImageItem {
  id: number;
  url: string;
  alt: string;
  isPrimary?: boolean;
}

interface ProductImageLightboxProps {
  images: GalleryImageItem[];
  activeIndex: number;
  productName: string;
  isOpen: boolean;
  onClose: () => void;
  onSelectIndex: (idx: number) => void;
}

export function ProductImageLightbox({
  images,
  activeIndex,
  productName,
  isOpen,
  onClose,
  onSelectIndex,
}: ProductImageLightboxProps) {
  const [zoomScale, setZoomScale] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const pinchStartDistRef = useRef<number | null>(null);
  const pinchStartScaleRef = useRef<number>(1);
  const swipeStartXRef = useRef<number | null>(null);
  const dragStartRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);
  const movedDuringPointerRef = useRef(false);

  const clampPan = (x: number, y: number, scale: number) => {
    const el = stageRef.current;
    if (!el || scale <= 1) return { x: 0, y: 0 };
    const maxX = (el.clientWidth * (scale - 1)) / 2;
    const maxY = (el.clientHeight * (scale - 1)) / 2;
    return {
      x: Math.min(maxX, Math.max(-maxX, x)),
      y: Math.min(maxY, Math.max(-maxY, y)),
    };
  };

  useEffect(() => {
    setZoomScale(1);
    setPan({ x: 0, y: 0 });
    setIsDragging(false);
  }, [activeIndex, isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight' && images.length > 1) {
        onSelectIndex((activeIndex + 1) % images.length);
      } else if (e.key === 'ArrowLeft' && images.length > 1) {
        onSelectIndex((activeIndex - 1 + images.length) % images.length);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, activeIndex, images.length, onClose, onSelectIndex]);

  if (!isOpen || typeof document === 'undefined') return null;

  const activeImg = images[activeIndex] || images[0];
  if (!activeImg) return null;

  const toggleZoom = (clientX?: number, clientY?: number) => {
    if (zoomScale > 1) {
      setZoomScale(1);
      setPan({ x: 0, y: 0 });
      return;
    }
    const nextScale = 2;
    setZoomScale(nextScale);
    if (typeof clientX === 'number' && typeof clientY === 'number' && stageRef.current) {
      const rect = stageRef.current.getBoundingClientRect();
      const offsetX = (rect.left + rect.width / 2 - clientX) * (nextScale - 1);
      const offsetY = (rect.top + rect.height / 2 - clientY) * (nextScale - 1);
      setPan(clampPan(offsetX, offsetY, nextScale));
    } else {
      setPan({ x: 0, y: 0 });
    }
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    movedDuringPointerRef.current = false;
    if (e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      pinchStartDistRef.current = Math.hypot(dx, dy);
      pinchStartScaleRef.current = zoomScale;
      dragStartRef.current = null;
      swipeStartXRef.current = null;
    } else if (e.touches.length === 1) {
      if (zoomScale > 1) {
        dragStartRef.current = {
          x: e.touches[0].clientX,
          y: e.touches[0].clientY,
          panX: pan.x,
          panY: pan.y,
        };
        setIsDragging(true);
      } else {
        swipeStartXRef.current = e.touches[0].clientX;
      }
    }
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2 && pinchStartDistRef.current) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const dist = Math.hypot(dx, dy);
      const next = Math.min(3, Math.max(1, pinchStartScaleRef.current * (dist / pinchStartDistRef.current)));
      setZoomScale(next);
      setPan((prev) => clampPan(prev.x, prev.y, next));
      movedDuringPointerRef.current = true;
    } else if (e.touches.length === 1 && dragStartRef.current && zoomScale > 1) {
      const dx = e.touches[0].clientX - dragStartRef.current.x;
      const dy = e.touches[0].clientY - dragStartRef.current.y;
      if (Math.abs(dx) > 5 || Math.abs(dy) > 5) {
        movedDuringPointerRef.current = true;
      }
      setPan(clampPan(dragStartRef.current.panX + dx, dragStartRef.current.panY + dy, zoomScale));
    }
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    pinchStartDistRef.current = null;
    dragStartRef.current = null;
    setIsDragging(false);

    if (
      swipeStartXRef.current !== null &&
      e.changedTouches.length === 1 &&
      zoomScale === 1 &&
      images.length > 1
    ) {
      const deltaX = e.changedTouches[0].clientX - swipeStartXRef.current;
      if (Math.abs(deltaX) > 50) {
        movedDuringPointerRef.current = true;
        if (deltaX > 50) {
          onSelectIndex((activeIndex - 1 + images.length) % images.length);
        } else {
          onSelectIndex((activeIndex + 1) % images.length);
        }
      }
    }
    swipeStartXRef.current = null;
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (zoomScale <= 1 || e.button !== 0) return;
    e.preventDefault();
    movedDuringPointerRef.current = false;
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      panX: pan.x,
      panY: pan.y,
    };
    setIsDragging(true);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!dragStartRef.current || zoomScale <= 1) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    if (Math.abs(dx) > 5 || Math.abs(dy) > 5) {
      movedDuringPointerRef.current = true;
    }
    setPan(clampPan(dragStartRef.current.panX + dx, dragStartRef.current.panY + dy, zoomScale));
  };

  const handleMouseUpOrLeave = () => {
    dragStartRef.current = null;
    setIsDragging(false);
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (zoomScale <= 1) return;
    e.preventDefault();
    setPan((prev) => clampPan(prev.x - e.deltaX, prev.y - e.deltaY, zoomScale));
  };

  const handleStageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (movedDuringPointerRef.current) {
      movedDuringPointerRef.current = false;
      return;
    }
    toggleZoom(e.clientX, e.clientY);
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${productName} fullscreen image preview`}
      className="fixed inset-0 z-[110] flex items-center justify-center bg-[#07182D]/82 p-3 backdrop-blur-md sm:p-6"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[94vh] w-full max-w-4xl flex-col overflow-hidden rounded-[22px] border border-[#D6E8F5] bg-white shadow-[0_28px_70px_-16px_rgba(7,24,45,0.65)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="flex shrink-0 items-start justify-between gap-3 border-b border-[#D6E8F5] bg-white px-4 py-3 sm:items-center sm:px-6">
          <div className="min-w-0 flex-1">
            <p className="break-words font-display text-sm font-bold leading-snug text-[#0B2038] sm:text-base">
              {productName}
            </p>
            {images.length > 1 && (
              <p className="mt-0.5 text-xs text-[#64748B]">
                Image {activeIndex + 1} of {images.length}
              </p>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => toggleZoom()}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#D6E8F5] bg-white px-2.5 text-xs font-semibold text-[#0B2038] transition-colors hover:border-[#007BFF] hover:text-[#0056D6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007BFF] sm:px-3"
            >
              {zoomScale > 1 ? (
                <>
                  <ZoomOut className="h-3.5 w-3.5 text-[#007BFF]" aria-hidden="true" />
                  <span>Reset</span>
                </>
              ) : (
                <>
                  <ZoomIn className="h-3.5 w-3.5 text-[#007BFF]" aria-hidden="true" />
                  <span>Zoom</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close fullscreen preview"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#D6E8F5] bg-white text-[#0B2038] transition-colors hover:border-[#007BFF] hover:bg-[#EAF7FF] hover:text-[#0056D6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007BFF]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Main stage */}
        <div
          ref={stageRef}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUpOrLeave}
          onMouseLeave={handleMouseUpOrLeave}
          onWheel={handleWheel}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          style={{ touchAction: zoomScale > 1 ? 'none' : 'pan-y' }}
          className="relative flex min-h-[320px] flex-1 select-none items-center justify-center overflow-hidden bg-white p-4 sm:min-h-[460px] sm:p-8"
        >
          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSelectIndex((activeIndex - 1 + images.length) % images.length);
              }}
              aria-label="Previous product image"
              className="absolute left-3 top-1/2 z-20 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-[#D6E8F5] bg-white/95 text-[#0B2038] shadow-md transition-all hover:border-[#007BFF] hover:text-[#007BFF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007BFF]"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>
          )}

          <div
            onClick={handleStageClick}
            className={`flex h-full w-full items-center justify-center ${
              zoomScale > 1
                ? isDragging
                  ? 'cursor-grabbing'
                  : 'cursor-grab'
                : 'cursor-zoom-in'
            }`}
          >
            <div key={activeImg.url} className="pdp-image-reveal flex items-center justify-center">
              <TransparentProductImage
                src={activeImg.url}
                alt={activeImg.alt}
                style={{
                  transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoomScale})`,
                }}
                className={`max-h-[62vh] w-auto max-w-full select-none object-contain will-change-transform ${
                  isDragging ? '' : 'transition-transform duration-150 ease-out'
                }`}
                draggable={false}
              />
            </div>
          </div>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSelectIndex((activeIndex + 1) % images.length);
              }}
              aria-label="Next product image"
              className="absolute right-3 top-1/2 z-20 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-[#D6E8F5] bg-white/95 text-[#0B2038] shadow-md transition-all hover:border-[#007BFF] hover:text-[#007BFF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007BFF]"
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Bottom thumbnail strip */}
        {images.length > 1 && (
          <div className="flex shrink-0 items-center justify-center gap-2.5 overflow-x-auto border-t border-[#D6E8F5] bg-white px-4 py-3">
            {images.map((img, idx) => (
              <button
                key={img.id ?? idx}
                type="button"
                onClick={() => onSelectIndex(idx)}
                aria-label={`View image ${idx + 1}`}
                aria-current={idx === activeIndex ? 'true' : undefined}
                className={`h-14 w-14 shrink-0 overflow-hidden rounded-xl border bg-[#F5F9FC] p-1 transition-all ${
                  idx === activeIndex
                    ? 'border-[#007BFF] ring-2 ring-[#007BFF]/25'
                    : 'border-[#D6E8F5] opacity-75 hover:opacity-100'
                }`}
              >
                <img
                  src={img.url}
                  alt={img.alt}
                  loading="lazy"
                  className="h-full w-full object-contain"
                />
              </button>
            ))}
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}
