import type { HeroBannerSlide } from './heroSlides';

interface HeroShowcaseProps {
  slide: HeroBannerSlide;
  slideIndex: number;
  parallax: { x: number; y: number };
  compact?: boolean;
}

export function HeroShowcase({
  slide,
  slideIndex,
  parallax,
  compact = false,
}: HeroShowcaseProps) {
  const products = (compact && slide.mobileProducts?.length ? slide.mobileProducts : slide.products) || [];
  const theme = slide.theme;

  return (
    <div
      className={
        compact
          ? 'relative flex items-end justify-center'
          : 'relative flex items-end justify-center lg:col-span-7'
      }
    >
      <div
        className={
          compact
            ? 'relative mx-auto h-[168px] w-full max-w-[440px] min-[390px]:h-[182px] sm:h-[240px] md:h-[275px]'
            : 'relative aspect-[16/10] w-full max-w-[690px] sm:aspect-[16/9.6] lg:aspect-[16/9.8]'
        }
      >
        {/* Large glowing water droplet outline behind the products (scaled down on mobile so products dominate) */}
        <svg
          viewBox="0 0 260 320"
          aria-hidden="true"
          style={{
            transform: `translate3d(${(parallax.x * -8).toFixed(1)}px, ${(parallax.y * -5).toFixed(1)}px, 0)`,
          }}
          className={
            compact
              ? 'pointer-events-none absolute right-[10%] top-[2%] h-[68%] w-[36%] opacity-75 transition-transform duration-300 ease-out sm:h-[82%] sm:w-[42%]'
              : 'pointer-events-none absolute -top-[4%] right-[8%] h-[88%] w-[46%] transition-transform duration-300 ease-out'
          }
        >
          <defs>
            <linearGradient id={`dropletRim-${slide.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#E0F7FF" stopOpacity="0.95" />
              <stop offset="50%" stopColor={theme?.dropletStroke || '#00D9FF'} stopOpacity="0.65" />
              <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.1" />
            </linearGradient>
            <filter id={`dropletGlow-${slide.id}`} x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          <path
            d="M130 16 C130 16 230 132 230 206 C230 262 185 304 130 304 C75 304 30 262 30 206 C30 132 130 16 130 16 Z"
            fill="rgba(125,211,252,0.06)"
            stroke={`url(#dropletRim-${slide.id})`}
            strokeWidth="5"
            filter={`url(#dropletGlow-${slide.id})`}
          />
          {/* Subtle inner glossy droplet highlight */}
          <path
            d="M84 198 C84 166 105 130 120 105"
            fill="none"
            stroke="rgba(255,255,255,0.45)"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        </svg>

        {/* Realistic Circular White Marble 3D Display Platform + Glowing Cyan LED Ring */}
        <div
          aria-hidden="true"
          style={{
            transform: `translate3d(${(parallax.x * 4).toFixed(1)}px, ${(parallax.y * 2).toFixed(1)}px, 0)`,
          }}
          className={
            compact
              ? 'pointer-events-none absolute inset-x-[6%] bottom-[3%] h-[20%] transition-transform duration-300 ease-out sm:inset-x-[4%] sm:bottom-[4%] sm:h-[24%]'
              : 'pointer-events-none absolute inset-x-[2%] bottom-[5%] h-[28%] transition-transform duration-300 ease-out'
          }
        >
          {/* Ambient floor ripple glow underneath marble podium */}
          <div className="hero-led-pulse absolute inset-x-[-2%] bottom-[-18%] h-[78%] rounded-[100%] bg-[radial-gradient(ellipse_at_center,rgba(0,217,255,0.52)_0%,rgba(0,136,255,0.28)_42%,transparent_72%)] blur-xl" />

          {/* Platform metallic/marble side skirt cylinder */}
          <div className="absolute inset-x-[1%] bottom-[2%] h-[58%] rounded-b-[100%] bg-[linear-gradient(90deg,#9FBAD1_0%,#D9EBF7_22%,#F4FAFF_50%,#CBE1F2_78%,#86A8C5_100%)] shadow-[0_14px_34px_rgba(3,20,38,0.48)]" />

          {/* Pulsating glowing Cyan LED Ring wrapping the lower marble rim */}
          <div className="hero-led-pulse absolute inset-x-[0.5%] bottom-[16%] h-[56%] rounded-[100%] border-b-[4px] border-x-[2px] border-[#00D9FF] shadow-[0_6px_18px_rgba(0,217,255,0.95),0_0_28px_rgba(0,217,255,0.65)]" />

          {/* Top glossy white-veined circular marble deck */}
          <div className="absolute inset-x-[1%] top-[6%] h-[68%] overflow-hidden rounded-[100%] border border-white/90 bg-[radial-gradient(ellipse_at_50%_40%,#FFFFFF_0%,#EEF6FC_54%,#D3E6F5_88%,#B7D4EB_100%)] shadow-[inset_0_-8px_18px_rgba(7,92,158,0.16),0_2px_10px_rgba(255,255,255,0.65)]">
            {/* Subtle diagonal marble veins */}
            <svg
              viewBox="0 0 600 110"
              preserveAspectRatio="none"
              className="absolute inset-0 h-full w-full opacity-25"
            >
              <path d="M20,90 Q120,25 260,62 T560,24" fill="none" stroke="#6489A8" strokeWidth="1.6" />
              <path d="M80,104 Q210,48 340,78 T585,68" fill="none" stroke="#7A9FBE" strokeWidth="1.1" />
              <path d="M180,18 Q310,60 440,26" fill="none" stroke="#8EB3D0" strokeWidth="1.2" />
            </svg>
          </div>
        </div>

        {/* Dynamic translucent water splash arcs swirling behind left & right edges of podium */}
        <svg
          viewBox="0 0 680 340"
          aria-hidden="true"
          style={{
            transform: `translate3d(${(parallax.x * 6).toFixed(1)}px, ${(parallax.y * 3).toFixed(1)}px, 0)`,
          }}
          className="hero-splash-pulse pointer-events-none absolute inset-0 h-full w-full transition-transform duration-300 ease-out"
        >
          <defs>
            <linearGradient id={`splashL-${slide.id}`} x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#00D9FF" stopOpacity="0.8" />
              <stop offset="55%" stopColor="#BAE6FD" stopOpacity="0.92" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.4" />
            </linearGradient>
          </defs>
          {/* Left splash swirl */}
          <path
            d="M42,276 C12,248 2,216 14,176 C22,198 32,208 42,202 C28,184 30,156 44,136 C48,164 62,188 86,214 C96,226 108,238 118,248 C88,244 64,254 42,276 Z"
            fill={`url(#splashL-${slide.id})`}
            opacity="0.72"
          />
          <circle cx="18" cy="148" r="3.5" fill="#E0F7FF" opacity="0.9" />
          <circle cx="32" cy="120" r="2.2" fill="#BAE6FD" opacity="0.85" />
          <circle cx="62" cy="156" r="2.5" fill="#FFFFFF" opacity="0.8" />
          <circle cx="8" cy="196" r="2" fill="#E0F7FF" opacity="0.75" />

          {/* Right splash swirl */}
          <path
            d="M618,274 C654,256 672,226 664,186 C652,208 638,214 628,206 C642,190 644,164 630,146 C624,172 608,196 584,222 C572,236 562,246 552,254 C582,252 600,260 618,274 Z"
            fill={`url(#splashL-${slide.id})`}
            opacity="0.78"
          />
          <circle cx="654" cy="160" r="3.2" fill="#E0F7FF" opacity="0.92" />
          <circle cx="638" cy="128" r="2.4" fill="#FFFFFF" opacity="0.85" />
          <circle cx="606" cy="164" r="2.5" fill="#BAE6FD" opacity="0.8" />
          <circle cx="668" cy="212" r="2" fill="#FFFFFF" opacity="0.75" />
        </svg>

        {/* Independent Real Transparent Product Cutouts (staggered heights, shadows, reflections, parallax) */}
        <div key={slide.id} className="absolute inset-0">
          {products.map((prod, idx) => {
            const tx = compact ? '0' : (parallax.x * 11 * prod.depthFactor).toFixed(1);
            const ty = compact ? '0' : (parallax.y * 6 * prod.depthFactor).toFixed(1);
            return (
              <div
                key={`${slide.id}-${prod.src}-${idx}`}
                style={{
                  left: prod.left,
                  bottom: prod.bottom,
                  width: `${prod.widthPct}%`,
                  height: `${prod.maxHeightPct}%`,
                  zIndex: prod.zIndex,
                  transform: `translate3d(${tx}px, ${ty}px, 0)`,
                }}
                className="pointer-events-none absolute flex items-end justify-center transition-transform duration-300 ease-out will-change-transform"
              >
                <div
                  style={{ animationDelay: `${prod.delayMs}ms` }}
                  className="hero-product-rise relative flex h-full w-full items-end justify-center"
                >
                  {/* Realistic soft contact shadow on marble platform */}
                  <div
                    aria-hidden="true"
                    className="absolute -bottom-[3.5%] left-[6%] right-[6%] h-[11%] rounded-[100%] bg-[radial-gradient(ellipse_at_center,rgba(3,20,38,0.52)_0%,rgba(3,20,38,0.18)_55%,transparent_80%)] blur-[3px]"
                  />

                  {/* Subtle mirror reflection onto the glossy marble floor */}
                  <img
                    src={prod.src}
                    alt=""
                    aria-hidden="true"
                    style={{ opacity: prod.reflectionOpacity }}
                    className="hero-floor-reflection pointer-events-none absolute top-[98.5%] max-h-[34%] w-full origin-top -scale-y-100 select-none object-contain object-bottom blur-[0.8px]"
                  />

                  {/* Crisp transparent product cutout */}
                  <img
                    src={prod.src}
                    alt={prod.alt}
                    loading={slideIndex === 0 ? 'eager' : 'lazy'}
                    decoding="async"
                    className={`relative z-10 max-h-full w-full select-none object-contain object-bottom drop-shadow-[0_14px_22px_rgba(3,20,38,0.28)] ${
                      compact ? 'ps3d-float-cart' : ''
                    }`}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
