import React, { useEffect, useRef } from 'react';
import { hasTransparentCutout } from '@/lib/transparentImageMap';
import { TransparentProductImage } from './TransparentProductImage';

export type ProductShowcase3DSize = 'xs' | 'sm' | 'md' | 'cat' | 'lg' | 'list' | 'cart';

interface ProductShowcase3DProps {
  src: string;
  alt: string;
  size?: ProductShowcase3DSize;
  index?: number;
  className?: string;
  imageClassName?: string;
  fetchPriority?: 'high' | 'low' | 'auto';
  draggable?: boolean;
  /** Keep heavy commercial/industrial units stationary on the glass podium. */
  isHeavyUnit?: boolean;
  /** Optional interactive overlays rendered on Layer 7 (Wishlist, SKU badge, fullscreen button, zoom lens). */
  children?: React.ReactNode;
}

interface SizePreset {
  container: string;
  podiumWidth: string;
  podiumBottom: string;
  podiumTopH: string;
  podiumSideH: string;
  podiumSideTop: string;
  imgPadX: string;
  imgMaxW: string;
  imgMaxH: string;
  imgBottomPad: string;
  floatClass: string;
  showLeaves: boolean;
  leafSize: string;
  leafLeftPos: string;
  leafRightPos: string;
  showBubbles: boolean;
  maxTilt: number;
  productZ: number;
}

const SIZE_PRESETS: Record<ProductShowcase3DSize, SizePreset> = {
  cart: {
    container: 'h-[96px] w-[96px] rounded-[12px] sm:h-[124px] sm:w-[144px]',
    podiumWidth: 'w-[82%]',
    podiumBottom: 'bottom-1.5',
    podiumTopH: 'h-3.5 sm:h-4',
    podiumSideH: 'h-[7px] sm:h-[8px]',
    podiumSideTop: 'mt-[6px] sm:mt-[7px]',
    imgPadX: 'px-2',
    imgMaxW: 'max-w-[92%]',
    imgMaxH: 'max-h-[84%]',
    imgBottomPad: 'pb-[11px] sm:pb-[13px]',
    floatClass: 'ps3d-float-cart',
    showLeaves: false,
    leafSize: 'h-3 w-4',
    leafLeftPos: 'bottom-3 left-1',
    leafRightPos: 'bottom-3 right-1',
    showBubbles: false,
    maxTilt: 3.5,
    productZ: 12,
  },
  xs: {
    container: 'h-36 sm:h-44 rounded-[12px]',
    podiumWidth: 'w-[84%]',
    podiumBottom: 'bottom-1.5',
    podiumTopH: 'h-4',
    podiumSideH: 'h-[9px]',
    podiumSideTop: 'mt-[7px]',
    imgPadX: 'px-2',
    imgMaxW: 'max-w-[94%]',
    imgMaxH: 'max-h-[86%]',
    imgBottomPad: 'pb-[13px]',
    floatClass: 'ps3d-float-sm',
    showLeaves: false,
    leafSize: 'h-3.5 w-4',
    leafLeftPos: 'bottom-4 left-1.5',
    leafRightPos: 'bottom-4 right-1.5',
    showBubbles: false,
    maxTilt: 4,
    productZ: 14,
  },
  sm: {
    container: 'h-[192px] sm:h-[204px] rounded-[12px]',
    podiumWidth: 'w-[86%]',
    podiumBottom: 'bottom-1.5',
    podiumTopH: 'h-4',
    podiumSideH: 'h-[10px]',
    podiumSideTop: 'mt-[7px]',
    imgPadX: 'px-1.5',
    imgMaxW: 'max-w-[96%]',
    imgMaxH: 'max-h-[88%]',
    imgBottomPad: 'pb-[13px]',
    floatClass: 'ps3d-float-sm',
    showLeaves: true,
    leafSize: 'h-3.5 w-4',
    leafLeftPos: 'bottom-4 left-1.5',
    leafRightPos: 'bottom-4 right-1.5',
    showBubbles: false,
    maxTilt: 4.5,
    productZ: 16,
  },
  list: {
    container: 'h-36 sm:h-[148px] sm:w-[168px] rounded-[12px]',
    podiumWidth: 'w-[84%]',
    podiumBottom: 'bottom-2',
    podiumTopH: 'h-4',
    podiumSideH: 'h-[10px]',
    podiumSideTop: 'mt-[8px]',
    imgPadX: 'px-2',
    imgMaxW: 'max-w-[92%]',
    imgMaxH: 'max-h-[86%]',
    imgBottomPad: 'pb-[14px]',
    floatClass: 'ps3d-float-sm',
    showLeaves: false,
    leafSize: 'h-3.5 w-4',
    leafLeftPos: 'bottom-4 left-1.5',
    leafRightPos: 'bottom-4 right-1.5',
    showBubbles: false,
    maxTilt: 4,
    productZ: 16,
  },
  md: {
    container:
      'h-[116px] min-[360px]:h-[126px] min-[431px]:h-[144px] min-[601px]:h-[164px] lg:h-[204px] rounded-[10px] lg:rounded-[12px]',
    podiumWidth: 'w-[82%] lg:w-[82%]',
    podiumBottom: 'bottom-1.5 lg:bottom-2.5',
    podiumTopH: 'h-3.5 min-[431px]:h-4 lg:h-5',
    podiumSideH: 'h-[8px] min-[431px]:h-[10px] lg:h-[14px]',
    podiumSideTop: 'mt-[6px] min-[431px]:mt-[7px] lg:mt-[10px]',
    imgPadX: 'px-1.5 lg:px-2',
    imgMaxW: 'max-w-[94%] lg:max-w-[92%]',
    imgMaxH: 'max-h-[88%] lg:max-h-[86%]',
    imgBottomPad: 'pb-[11px] min-[431px]:pb-[14px] lg:pb-[19px]',
    floatClass: 'ps3d-float',
    showLeaves: false,
    leafSize: 'h-4 w-5',
    leafLeftPos: 'bottom-5 left-2',
    leafRightPos: 'bottom-5 right-2',
    showBubbles: false,
    maxTilt: 4,
    productZ: 18,
  },
  cat: {
    container: 'h-[196px] sm:h-[214px] rounded-[12px]',
    podiumWidth: 'w-[82%]',
    podiumBottom: 'bottom-2',
    podiumTopH: 'h-5 sm:h-6',
    podiumSideH: 'h-[12px] sm:h-[14px]',
    podiumSideTop: 'mt-[9px] sm:mt-[10px]',
    imgPadX: 'px-2',
    imgMaxW: 'max-w-[94%]',
    imgMaxH: 'max-h-[86%]',
    imgBottomPad: 'pb-[18px] sm:pb-[20px]',
    floatClass: 'ps3d-float-sm',
    showLeaves: false,
    leafSize: 'h-4 w-5',
    leafLeftPos: 'bottom-5 left-2',
    leafRightPos: 'bottom-5 right-2',
    showBubbles: false,
    maxTilt: 4,
    productZ: 18,
  },
  lg: {
    container: 'h-[272px] sm:h-[310px] md:h-[344px] lg:h-[400px] rounded-[16px]',
    podiumWidth: 'w-[78%]',
    podiumBottom: 'bottom-4 sm:bottom-5',
    podiumTopH: 'h-8 sm:h-9',
    podiumSideH: 'h-[20px] sm:h-[22px]',
    podiumSideTop: 'mt-[15px] sm:mt-[17px]',
    imgPadX: 'px-4',
    imgMaxW: 'max-w-[84%]',
    imgMaxH: 'max-h-[80%]',
    imgBottomPad: 'pb-[36px] sm:pb-[42px]',
    floatClass: 'ps3d-float',
    showLeaves: true,
    leafSize: 'h-5 w-7 sm:h-6 sm:w-8',
    leafLeftPos: 'bottom-[17%] left-[4%]',
    leafRightPos: 'bottom-[17%] right-[4%]',
    showBubbles: true,
    maxTilt: 4.5,
    productZ: 22,
  },
};

export function ProductShowcase3D({
  src,
  alt,
  size = 'md',
  index = 0,
  className = '',
  imageClassName = '',
  fetchPriority,
  draggable = false,
  isHeavyUnit = false,
  children,
}: ProductShowcase3DProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const tiltRef = useRef<HTMLDivElement>(null);
  const bgParallaxRef = useRef<HTMLDivElement>(null);
  const decorParallaxRef = useRef<HTMLDivElement>(null);
  const productParallaxRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);
  const isTouchDeviceRef = useRef(false);
  const reducedMotionRef = useRef(false);

  const preset = SIZE_PRESETS[size];
  const floatDelay = `${(index % 8) * 0.45}s`;
  const uid = `ps3d-${size}-${index}`;
  const isTransparent = hasTransparentCutout(src);
  const eagerLoad = fetchPriority === 'high' || index < 12;
  const resolvedFetchPriority = fetchPriority ?? (index < 4 ? 'high' : undefined);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    isTouchDeviceRef.current = window.matchMedia('(pointer: coarse)').matches;
    reducedMotionRef.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const el = stageRef.current;
    if (!el) return;

    if (!('IntersectionObserver' in window)) {
      el.dataset.inview = 'true';
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          el.dataset.inview = entry.isIntersecting ? 'true' : 'false';
        }
      },
      { threshold: 0.05, rootMargin: '80px 0px' }
    );
    observer.observe(el);

    return () => {
      observer.disconnect();
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, []);

  const resetTransforms = () => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    const stage = stageRef.current;
    if (stage) stage.dataset.hovering = 'false';
    if (tiltRef.current) tiltRef.current.style.transform = '';
    if (bgParallaxRef.current) bgParallaxRef.current.style.transform = '';
    if (decorParallaxRef.current) decorParallaxRef.current.style.transform = '';
    if (productParallaxRef.current) productParallaxRef.current.style.transform = '';
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isTouchDeviceRef.current || reducedMotionRef.current || e.pointerType === 'touch') {
      return;
    }
    const stage = stageRef.current;
    if (!stage) return;

    const clientX = e.clientX;
    const clientY = e.clientY;

    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
    }

    rafRef.current = window.requestAnimationFrame(() => {
      const rect = stage.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const nx = Math.max(-1, Math.min(1, ((clientX - rect.left) / rect.width - 0.5) * 2));
      const ny = Math.max(-1, Math.min(1, ((clientY - rect.top) / rect.height - 0.5) * 2));

      const rotY = nx * preset.maxTilt;
      const rotX = -ny * (preset.maxTilt * 0.8);

      stage.dataset.hovering = 'true';

      if (tiltRef.current) {
        tiltRef.current.style.transform = `perspective(1000px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`;
      }
      if (bgParallaxRef.current) {
        bgParallaxRef.current.style.transform = `translate3d(${(-nx * 6).toFixed(1)}px, ${(-ny * 5).toFixed(1)}px, 0)`;
      }
      if (decorParallaxRef.current) {
        decorParallaxRef.current.style.transform = `translate3d(${(-nx * 10).toFixed(1)}px, ${(-ny * 7).toFixed(1)}px, 0)`;
      }
      if (productParallaxRef.current) {
        productParallaxRef.current.style.transform = `translate3d(${(nx * 5).toFixed(1)}px, ${(ny * 3).toFixed(1)}px, 0) scale(1.04)`;
      }
      rafRef.current = null;
    });
  };

  return (
    <div
      ref={stageRef}
      data-inview="true"
      data-hovering="false"
      onPointerMove={handlePointerMove}
      onPointerLeave={resetTransforms}
      onPointerCancel={resetTransforms}
      className={`ps3d-stage relative w-full overflow-hidden border border-[#CBE8FA]/85 ${preset.container} ${className}`}
    >
      {/* Layer 1: Animated light blue gradient background */}
      <div
        aria-hidden="true"
        className="ps3d-bg-animated pointer-events-none absolute inset-0 z-0"
      />

      {/* Mouse-tracking 3D tilt container (separate from floating & entrance animations) */}
      <div
        ref={tiltRef}
        className="ps3d-tilt-layer relative flex h-full w-full items-center justify-center"
      >
        {/* Layer 2: Radial lighting glow, moving sheen & curved water waves */}
        <div
          ref={bgParallaxRef}
          aria-hidden="true"
          className="ps3d-parallax-layer pointer-events-none absolute inset-0 z-[1]"
        >
          {/* Ambient radial glow behind product (pure gradient, zero expensive blur filter) */}
          <div
            className="absolute left-1/2 top-[42%] h-[84%] w-[88%] -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{
              background:
                'radial-gradient(circle, rgba(255,255,255,0.88) 0%, rgba(0,198,255,0.22) 48%, transparent 74%)',
            }}
          />

          {/* Soft moving light reflection sweep */}
          <div className="ps3d-sheen absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/30 to-transparent" />

          {/* Animated water wave layers */}
          <svg
            viewBox="0 0 320 96"
            preserveAspectRatio="none"
            className="ps3d-wave-glide absolute inset-x-[-14px] bottom-0 h-[44%] w-[calc(100%+28px)] opacity-75"
          >
            <path
              d="M0 36 C 58 10, 128 58, 198 28 C 250 8, 286 38, 320 22 L320 96 L0 96 Z"
              fill="rgba(255,255,255,0.34)"
            />
            <path
              d="M0 54 C 72 30, 146 72, 224 44 C 266 28, 294 52, 320 40 L320 96 L0 96 Z"
              fill="rgba(0,198,255,0.18)"
            />
          </svg>
        </div>

        {/* Layer 3: Floating water bubbles, splash arcs & green leaves */}
        <div
          ref={decorParallaxRef}
          aria-hidden="true"
          className="ps3d-parallax-layer pointer-events-none absolute inset-0 z-[2]"
        >
          {/* Decorative splash arcs only on large hero showcase */}
          {size === 'lg' && (
            <>
              <svg
                viewBox="0 0 110 120"
                fill="none"
                className="absolute -left-2 bottom-2 h-[54%] w-[40%] opacity-80"
              >
                <path
                  d="M10 96 C 28 48, 48 66, 66 36 C 54 74, 34 88, 10 96 Z"
                  fill="rgba(0,198,255,0.28)"
                />
                <path
                  d="M18 100 C 38 62, 56 80, 82 68"
                  stroke="rgba(255,255,255,0.85)"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <circle cx="32" cy="36" r="3" fill="rgba(0,198,255,0.48)" />
                <circle cx="48" cy="24" r="2" fill="rgba(0,136,204,0.36)" />
              </svg>
              <svg
                viewBox="0 0 110 120"
                fill="none"
                className="absolute -right-2 bottom-2 h-[54%] w-[40%] opacity-75"
              >
                <path
                  d="M100 96 C 82 48, 62 66, 44 36 C 56 74, 76 88, 100 96 Z"
                  fill="rgba(125,211,252,0.46)"
                />
                <path
                  d="M92 100 C 72 62, 54 80, 28 68"
                  stroke="rgba(255,255,255,0.85)"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <circle cx="76" cy="34" r="2.8" fill="rgba(0,198,255,0.45)" />
                <circle cx="62" cy="22" r="1.9" fill="rgba(0,136,204,0.34)" />
              </svg>
            </>
          )}

          {/* Floating water bubbles (reduced on very small screens) */}
          {preset.showBubbles && (
            <>
              <span
                className="ps3d-bubble absolute bottom-[26%] left-[16%] hidden h-2.5 w-2.5 rounded-full border border-white/90 bg-white/40 sm:block"
                style={{ animationDelay: `${(index % 4) * 0.8}s` }}
              />
              <span
                className="ps3d-bubble absolute bottom-[24%] right-[17%] hidden h-2 w-2 rounded-full border border-white/90 bg-[#00C6FF]/30 sm:block"
                style={{ animationDelay: `${(index % 4) * 0.8 + 1.9}s` }}
              />
              <span
                className="ps3d-bubble absolute bottom-[36%] right-[25%] hidden h-1.5 w-1.5 rounded-full bg-white/75 md:block"
                style={{ animationDelay: `${(index % 4) * 0.8 + 3.2}s` }}
              />
            </>
          )}

          {/* Small floating green leaves (tablet/desktop only to keep compact mobile showcase uncluttered) */}
          {preset.showLeaves && (
            <>
              <svg
                viewBox="0 0 36 28"
                className={`ps3d-leaf-l absolute hidden md:block ${preset.leafLeftPos} ${preset.leafSize}`}
              >
                <defs>
                  <linearGradient id={`${uid}-ll`} x1="3" y1="24" x2="33" y2="4" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#16A34A" />
                    <stop offset="1" stopColor="#86EFAC" />
                  </linearGradient>
                </defs>
                <path
                  d="M3 24 C 5 7, 21 2, 33 4 C 30 19, 16 26, 3 24 Z"
                  fill={`url(#${uid}-ll)`}
                />
                <path
                  d="M5 23 C 14 15, 22 10, 31 6"
                  stroke="#DCFCE7"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  fill="none"
                />
              </svg>
              <svg
                viewBox="0 0 36 28"
                className={`ps3d-leaf-r absolute hidden md:block ${preset.leafRightPos} ${preset.leafSize}`}
              >
                <defs>
                  <linearGradient id={`${uid}-lr`} x1="3" y1="24" x2="33" y2="4" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#15803D" />
                    <stop offset="1" stopColor="#4ADE80" />
                  </linearGradient>
                </defs>
                <path
                  d="M3 24 C 5 7, 21 2, 33 4 C 30 19, 16 26, 3 24 Z"
                  fill={`url(#${uid}-lr)`}
                />
                <path
                  d="M5 23 C 14 15, 22 10, 31 6"
                  stroke="#DCFCE7"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  fill="none"
                />
              </svg>
            </>
          )}
        </div>

        {/* Layer 4: Realistic 3D Cylindrical Display Platform (stationary, behind product in 3D Z-space) */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute left-1/2 z-[3] ${preset.podiumBottom} ${preset.podiumWidth}`}
          style={{ transform: 'translate3d(-50%, 0, 0px)' }}
        >
          {/* Ambient shadow beneath the entire podium (pure radial gradient, no CSS blur) */}
          <div
            className="absolute inset-x-[-2%] -bottom-2.5 h-7 rounded-[50%]"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(0,45,85,0.24) 0%, rgba(0,123,255,0.12) 48%, transparent 74%)',
            }}
          />

          {/* Pulsating cyan LED ring wrapping the cylinder */}
          <div
            className={`ps3d-led-ring absolute inset-x-[-2px] bottom-[3px] rounded-[50%] ${preset.podiumTopH}`}
            style={{ border: '1.5px solid rgba(0,198,255,0.8)' }}
          />

          {/* Cylinder vertical curved wall (side thickness ~10-16px) */}
          <div
            className={`relative w-full overflow-hidden rounded-b-[50%] ${preset.podiumSideH} ${preset.podiumSideTop}`}
            style={{
              background:
                'linear-gradient(90deg, #38BDF8 0%, #9EE3FF 18%, #E6F8FF 38%, #FFFFFF 50%, #D6F4FF 65%, #7DD3FC 84%, #0EA5E9 100%)',
              boxShadow:
                'inset 0 -5px 8px rgba(0,86,214,0.28), 0 6px 12px -6px rgba(0,45,85,0.26)',
            }}
          />

          {/* Cylinder top glossy elliptical surface */}
          <div
            className={`absolute inset-x-0 top-0 overflow-hidden rounded-[50%] border border-white/95 ${preset.podiumTopH}`}
            style={{
              background:
                'radial-gradient(ellipse at 50% 35%, #FFFFFF 0%, #F0FAFF 58%, #CFEFFF 100%)',
              boxShadow:
                'inset 0 2px 5px rgba(255,255,255,0.98), inset 0 -2px 5px rgba(0,150,230,0.2), 0 1px 0 rgba(0,198,255,0.45)',
            }}
          >
            {/* Specular highlight arc on top rim */}
            <div className="mx-auto mt-0.5 h-[42%] w-[78%] rounded-[50%] bg-gradient-to-b from-white/90 to-transparent" />
          </div>

          {/* Layer 5: Product contact shadow synchronized with floating animation (pure radial gradient, zero blur) */}
          <div
            className={`${isHeavyUnit ? '' : 'ps3d-shadow-sync'} pointer-events-none absolute left-1/2 top-[18%] h-[52%] w-[68%] -translate-x-1/2 rounded-[50%]`}
            style={{
              animationDelay: floatDelay,
              background:
                'radial-gradient(ellipse at center, rgba(0,45,85,0.44) 0%, rgba(0,45,85,0.18) 52%, transparent 76%)',
            }}
          />
        </div>

        {/* Layer 6: True alpha-transparent product image aligned squarely IN FRONT of podium top surface */}
        <div
          ref={productParallaxRef}
          className={`ps3d-parallax-layer pointer-events-none relative z-[5] flex h-full w-full items-end justify-center ${preset.imgPadX} ${preset.imgBottomPad}`}
        >
          <div
            className={`${isHeavyUnit ? '' : preset.floatClass} flex h-full w-full items-end justify-center`}
            style={{ animationDelay: floatDelay }}
          >
            {isTransparent ? (
              <TransparentProductImage
                key={src}
                src={src}
                alt={alt}
                width={260}
                height={260}
                fetchPriority={resolvedFetchPriority}
                loading={eagerLoad ? 'eager' : 'lazy'}
                decoding={eagerLoad ? 'auto' : 'async'}
                draggable={draggable}
                className={`h-auto w-auto select-none object-contain object-bottom ${preset.imgMaxW} ${preset.imgMaxH} ${imageClassName}`}
              />
            ) : (
              <div
                className={`flex items-center justify-center rounded-xl bg-white p-1.5 shadow-[0_8px_18px_-8px_rgba(0,45,85,0.22)] ${preset.imgMaxW} ${preset.imgMaxH}`}
              >
                <TransparentProductImage
                  key={src}
                  src={src}
                  alt={alt}
                  width={260}
                  height={260}
                  fetchPriority={resolvedFetchPriority}
                  loading={eagerLoad ? 'eager' : 'lazy'}
                  decoding={eagerLoad ? 'auto' : 'async'}
                  draggable={draggable}
                  className={`max-h-full w-auto max-w-full select-none object-contain ${imageClassName}`}
                />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Layer 7: Interactive overlays (Wishlist, SKU badge, fullscreen button, zoom lens) */}
      <div className="pointer-events-none absolute inset-0 z-[10]">{children}</div>
    </div>
  );
}
