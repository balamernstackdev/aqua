import React from 'react';
import { Package } from 'lucide-react';
import type { ProductCardItem } from '@/lib/types';
import { CategoryBreadcrumb } from './CategoryBreadcrumb';
import { TransparentProductImage, hasTransparentCutout } from '@/components/TransparentProductImage';

interface CategoryBannerProps {
  name: string;
  description: string | null;
  products: ProductCardItem[];
  fallbackImageUrl?: string | null;
  totalCount: number;
}

function splitBannerTitle(title: string): { lead: string; accent: string } {
  const words = title.trim().split(/\s+/).filter(Boolean);
  if (words.length <= 1) return { lead: '', accent: title };
  if (words.length >= 3) {
    return {
      lead: words.slice(0, -2).join(' '),
      accent: words.slice(-2).join(' '),
    };
  }
  return { lead: words[0], accent: words.slice(1).join(' ') };
}

export function CategoryBanner({
  name,
  description,
  products,
  fallbackImageUrl,
  totalCount,
}: CategoryBannerProps) {
  const { lead, accent } = splitBannerTitle(name);

  // Dynamically pick up to 3 distinct real product images from THIS category
  // (prefer transparent cutouts so they blend cleanly on the blue aquatic banner)
  const showcaseProducts = React.useMemo(() => {
    const withImg = products.filter((p) => Boolean(p.primaryImage?.url));
    const cutouts = withImg.filter((p) => hasTransparentCutout(p.primaryImage?.url));
    const pool = cutouts.length >= 2 ? cutouts : withImg;
    const seen = new Set<string>();
    const picked: Array<{ url: string; alt: string; slug: string }> = [];
    for (const p of pool) {
      const url = p.primaryImage!.url;
      if (seen.has(url)) continue;
      seen.add(url);
      picked.push({ url, alt: p.primaryImage?.alt || p.name, slug: p.slug });
      if (picked.length >= 3) break;
    }
    if (picked.length === 0 && fallbackImageUrl) {
      picked.push({ url: fallbackImageUrl, alt: name, slug: 'fallback' });
    }
    return picked;
  }, [products, fallbackImageUrl, name]);

  return (
    <section
      aria-label={`${name} category overview`}
      className="mx-auto max-w-[1440px] px-4 pt-3 sm:px-6 lg:px-8"
    >
      <div
        className="relative overflow-hidden rounded-[16px] border border-[#CFE8FA] shadow-[0_10px_28px_-18px_rgba(0,86,214,0.28)]"
        style={{
          background:
            'linear-gradient(108deg, #F4FBFF 0%, #E7F6FF 44%, #CFEFFF 82%, #DCF3FF 100%)',
        }}
      >
        {/* Decorative curved water waves & splash arcs (non-overlapping, behind content) */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
          <svg
            viewBox="0 0 1200 180"
            preserveAspectRatio="none"
            className="absolute inset-x-0 bottom-0 h-20 w-full sm:h-24"
          >
            <path
              d="M0 100 C 240 150, 520 26, 860 112 C 1020 152, 1120 74, 1200 92 L1200 180 L0 180 Z"
              fill="#FFFFFF"
              fillOpacity="0.46"
            />
            <path
              d="M0 128 C 280 76, 560 162, 880 116 C 1040 94, 1130 132, 1200 118 L1200 180 L0 180 Z"
              fill="#FFFFFF"
              fillOpacity="0.72"
            />
          </svg>

          {/* Top-right subtle radial water halo */}
          <div
            className="absolute right-[8%] top-[-20%] h-60 w-96 rounded-full blur-2xl"
            style={{
              background:
                'radial-gradient(circle, rgba(255,255,255,0.85) 0%, rgba(0,198,255,0.24) 55%, transparent 78%)',
            }}
          />
          <svg
            viewBox="0 0 420 170"
            fill="none"
            className="absolute right-0 top-0 hidden h-full w-[420px] opacity-65 md:block"
          >
            <path
              d="M36 146 C 108 58, 198 156, 306 72 C 356 32, 396 58, 420 34"
              stroke="#00C6FF"
              strokeOpacity="0.4"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <circle cx="144" cy="40" r="4" fill="#00C6FF" fillOpacity="0.34" />
            <circle cx="168" cy="24" r="2.6" fill="#0088CC" fillOpacity="0.3" />
            <circle cx="344" cy="26" r="3.4" fill="#FFFFFF" fillOpacity="0.88" />
          </svg>
        </div>

        <div className="relative z-10 flex flex-col justify-between gap-4 p-5 sm:px-6 sm:py-5 md:min-h-[144px] md:flex-row md:items-center lg:min-h-[164px] lg:py-4">
          {/* Left Side: Breadcrumb, Title, Description */}
          <div className="listing-fade-up min-w-0 max-w-2xl">
            <CategoryBreadcrumb categoryName={name} />

            <h1 className="font-display text-[22px] font-extrabold leading-tight tracking-tight text-[#0B2038] sm:text-[26px] lg:text-[30px]">
              {lead && <span>{lead} </span>}
              <span className="bg-gradient-to-r from-[#0056D6] via-[#007BFF] to-[#00C6FF] bg-clip-text text-transparent">
                {accent}
              </span>
            </h1>

            {description && (
              <p className="mt-1.5 max-w-xl text-[13px] leading-relaxed text-[#475569] sm:text-[14px]">
                {description}
              </p>
            )}

            {/* Mobile count pill */}
            <div className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-[#D6E8F5] bg-white/95 px-3 py-1 text-xs font-bold text-[#0B2038] shadow-xs md:hidden">
              <Package className="h-3.5 w-3.5 text-[#007BFF]" aria-hidden="true" />
              <span>
                {totalCount.toLocaleString('en-IN')} {totalCount === 1 ? 'Product' : 'Products'}
              </span>
            </div>
          </div>

          {/* Right Side: Dynamic Category Product Trio + Leaves + Count Badge */}
          <div className="hidden shrink-0 items-end gap-2 md:flex">
            {showcaseProducts.length > 0 && (
              <div className="relative flex items-end gap-1.5 pr-2">
                {/* Green leaf accent left */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 36 28"
                  className="ps3d-leaf-l mb-4 -mr-1.5 h-5 w-7 text-[#22C55E] drop-shadow-xs"
                >
                  <path
                    d="M3 24 C 5 7, 21 2, 33 4 C 30 19, 16 26, 3 24 Z"
                    fill="currentColor"
                    fillOpacity="0.88"
                  />
                  <path
                    d="M5 23 C 14 15, 22 10, 31 6"
                    stroke="#DCFCE7"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                    fill="none"
                  />
                </svg>

                {showcaseProducts.map((item, idx) => {
                  const isHero = idx === Math.floor(showcaseProducts.length / 2);
                  const heightClass = isHero
                    ? 'h-[112px] lg:h-[132px]'
                    : 'h-[92px] lg:h-[110px]';
                  const isCutout = hasTransparentCutout(item.url);

                  return (
                    <div
                      key={item.slug + idx}
                      className={`relative flex items-end justify-center ${
                        idx > 0 ? '-ml-2' : ''
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute -bottom-1 left-1/2 h-3 w-[78%] -translate-x-1/2 rounded-[50%] bg-[#0B2038]/16 blur-[4px]"
                      />
                      <TransparentProductImage
                        src={item.url}
                        alt={item.alt}
                        loading="eager"
                        className={`relative z-10 w-auto max-w-[108px] object-contain drop-shadow-[0_8px_12px_rgba(0,45,85,0.18)] lg:max-w-[126px] ${heightClass} ${
                          !isCutout ? 'rounded-xl bg-white/80 p-1' : ''
                        }`}
                      />
                    </div>
                  );
                })}

                {/* Green leaf accent right */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 36 28"
                  className="ps3d-leaf-r mb-8 -ml-2 h-4 w-6 text-[#16A34A] drop-shadow-xs"
                >
                  <path
                    d="M3 24 C 5 7, 21 2, 33 4 C 30 19, 16 26, 3 24 Z"
                    fill="currentColor"
                    fillOpacity="0.82"
                  />
                  <path
                    d="M5 23 C 14 15, 22 10, 31 6"
                    stroke="#DCFCE7"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                    fill="none"
                  />
                </svg>
              </div>
            )}

            {/* Dynamic product count badge */}
            <div className="mb-1 inline-flex shrink-0 items-center gap-2 rounded-xl border border-[#D6E8F5] bg-white/95 px-3.5 py-2 shadow-[0_6px_18px_-10px_rgba(0,86,214,0.22)]">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#EAF7FF] text-[#0056D6]">
                <Package className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              <span className="whitespace-nowrap font-display text-sm font-extrabold text-[#0B2038]">
                {totalCount.toLocaleString('en-IN')}{' '}
                {totalCount === 1 ? 'Product' : 'Products'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
