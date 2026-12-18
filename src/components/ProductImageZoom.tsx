import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, ZoomIn, ZoomOut } from 'lucide-react';

interface ProductImageZoomProps {
  src: string;
  alt: string;
  zoomScale?: number;
}

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

export function ProductImageZoom({ src, alt, zoomScale = 2.5 }: ProductImageZoomProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isHovering, setIsHovering] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalZoomed, setModalZoomed] = useState(false);
  const [lensLeftPct, setLensLeftPct] = useState(30);
  const [lensTopPct, setLensTopPct] = useState(30);
  const [originX, setOriginX] = useState(50);
  const [originY, setOriginY] = useState(50);

  const lensSizePct = 100 / zoomScale; // e.g., 40% for 2.5x
  const maxOffsetPct = 100 - lensSizePct; // e.g., 60%

  useEffect(() => {
    setIsHovering(false);
    setModalZoomed(false);
  }, [src]);

  useEffect(() => {
    if (!isModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isModalOpen]);

  const updatePointer = (clientX: number, clientY: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const px = clamp(((clientX - rect.left) / rect.width) * 100, 0, 100);
    const py = clamp(((clientY - rect.top) / rect.height) * 100, 0, 100);

    const half = lensSizePct / 2;
    const left = clamp(px - half, 0, maxOffsetPct);
    const top = clamp(py - half, 0, maxOffsetPct);

    setLensLeftPct(left);
    setLensTopPct(top);
    setOriginX(maxOffsetPct > 0 ? (left / maxOffsetPct) * 100 : 50);
    setOriginY(maxOffsetPct > 0 ? (top / maxOffsetPct) * 100 : 50);
  };

  const handleMouseEnter = (e: React.MouseEvent<HTMLDivElement>) => {
    // Only engage hover lens on fine-pointer devices (desktop mouse)
    if (typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches) {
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
  };

  return (
    <>
      <div className="group relative flex-1 overflow-visible rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div
          ref={containerRef}
          onMouseEnter={handleMouseEnter}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          onClick={() => setIsModalOpen(true)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setIsModalOpen(true);
            }
          }}
          aria-label={`Zoom image: ${alt}`}
          className="relative aspect-[4/3] w-full cursor-zoom-in overflow-hidden rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-[#0369A1] lg:cursor-crosshair"
        >
          <img
            src={src}
            alt={alt}
            className="h-full w-full select-none object-contain"
            draggable={false}
          />

          {/* Interactive Lens Reticle (Desktop Hover) */}
          {isHovering && (
            <div
              aria-hidden="true"
              style={{
                width: `${lensSizePct}%`,
                height: `${lensSizePct}%`,
                left: `${lensLeftPct}%`,
                top: `${lensTopPct}%`,
              }}
              className="pointer-events-none absolute hidden rounded-lg border-2 border-[#0369A1]/75 bg-[#0369A1]/10 shadow-[0_0_0_9999px_rgba(23,35,56,0.06)] backdrop-brightness-105 lg:block"
            />
          )}

          {/* Subtle Zoom Indicator Pill */}
          <span className="pointer-events-none absolute bottom-2.5 right-2.5 inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white/90 px-2.5 py-1 text-[11px] font-medium text-slate-600 shadow-sm backdrop-blur-sm transition group-hover:border-[#0369A1]/40 group-hover:text-[#0369A1]">
            <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden lg:inline">Hover to zoom</span>
            <span className="lg:hidden">Tap to zoom</span>
          </span>
        </div>

        {/* Desktop Side Fly-out Magnified Preview */}
        {isHovering && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-[calc(100%+1.25rem)] top-0 z-40 hidden aspect-[4/3] w-[min(480px,42vw)] overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-2xl lg:block"
          >
            <div className="relative h-full w-full overflow-hidden rounded-xl bg-white">
              <img
                src={src}
                alt=""
                style={{
                  transform: `scale(${zoomScale})`,
                  transformOrigin: `${originX}% ${originY}%`,
                }}
                className="h-full w-full select-none object-contain will-change-transform"
                draggable={false}
              />
            </div>
            <div className="pointer-events-none absolute bottom-3 right-3 rounded-full bg-[#172338]/80 px-2.5 py-0.5 text-[11px] font-semibold text-white">
              {zoomScale}x Zoom
            </div>
          </div>
        )}
      </div>

      {/* Click / Mobile Tap Zoom Lightbox Modal (portaled above sticky header) */}
      {isModalOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={alt}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-[#172338]/75 p-4 backdrop-blur-sm"
            onClick={() => setIsModalOpen(false)}
          >
            <div
              className="relative flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-2xl sm:p-6"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-3 flex shrink-0 items-center justify-between gap-3 border-b border-slate-100 pb-3">
                <p className="truncate text-sm font-semibold text-[#172338]">{alt}</p>
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setModalZoomed((z) => !z)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-[#172338] transition hover:border-[#0369A1] hover:text-[#0369A1] focus:outline-none focus:ring-2 focus:ring-[#0369A1]"
                  >
                    {modalZoomed ? (
                      <>
                        <ZoomOut className="h-3.5 w-3.5" aria-hidden="true" />
                        Reset (1x)
                      </>
                    ) : (
                      <>
                        <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
                        Zoom In (2x)
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    aria-label="Close zoom preview"
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-100 hover:text-[#172338] focus:outline-none focus:ring-2 focus:ring-[#0369A1]"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                    <span>Close</span>
                  </button>
                </div>
              </div>

              <div
                onClick={() => setModalZoomed((z) => !z)}
                className={`max-h-[75vh] overflow-auto rounded-xl bg-slate-50 p-4 ${
                  modalZoomed ? 'cursor-zoom-out' : 'cursor-zoom-in'
                }`}
              >
                <img
                  src={src}
                  alt={alt}
                  className={`mx-auto transition-transform duration-200 ${
                    modalZoomed ? 'w-full max-w-none scale-150 origin-top-left' : 'max-h-[65vh] w-full object-contain'
                  }`}
                />
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
