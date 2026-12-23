import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Building2,
  Droplets,
  Home,
  Settings,
} from 'lucide-react';
import type { BrandSummary, CategorySummary } from '@/lib/types';

export interface CategoryTheme {
  gradient: string;
  accentColor: string;
  iconBg: string;
  borderHover: string;
  platformTint: string;
  cutoutUrl?: string;
  icon: 'home' | 'building' | 'droplets' | 'settings' | 'award';
  showLeaves?: boolean;
}

const THEME_BY_SLUG: Record<string, CategoryTheme> = {
  'domestic-ro-systems': {
    gradient: 'linear-gradient(155deg, #D6EEFF 0%, #A9DAFE 52%, #74C0FC 100%)',
    accentColor: '#0066CC',
    iconBg: '#FFFFFF',
    borderHover: 'hover:border-[#38BDF8]/80',
    platformTint: 'rgba(255,255,255,0.72)',
    cutoutUrl: '/images/hero/domestic-3.webp',
    icon: 'home',
    showLeaves: true,
  },
  'commercial-industrial-ro': {
    gradient: 'linear-gradient(155deg, #D8F7FF 0%, #B4ECFA 52%, #90E0EF 100%)',
    accentColor: '#0284C7',
    iconBg: '#FFFFFF',
    borderHover: 'hover:border-[#22D3EE]/80',
    platformTint: 'rgba(255,255,255,0.72)',
    cutoutUrl: '/images/hero/commercial-2.webp',
    icon: 'building',
  },
  'water-dispensers': {
    gradient: 'linear-gradient(155deg, #E9E5FF 0%, #D1D4FF 52%, #B8C0FF 100%)',
    accentColor: '#4F46E5',
    iconBg: '#FFFFFF',
    borderHover: 'hover:border-[#818CF8]/80',
    platformTint: 'rgba(255,255,255,0.68)',
    cutoutUrl: '/images/hero/dispenser-3.webp',
    icon: 'droplets',
  },
  spares: {
    gradient: 'linear-gradient(155deg, #D9FFF0 0%, #B5F3D8 52%, #96E6C1 100%)',
    accentColor: '#059669',
    iconBg: '#FFFFFF',
    borderHover: 'hover:border-[#34D399]/80',
    platformTint: 'rgba(255,255,255,0.7)',
    icon: 'settings',
  },
  brands: {
    gradient: 'linear-gradient(155deg, #FFF3E7 0%, #FFE6CD 52%, #FFD9B8 100%)',
    accentColor: '#D97706',
    iconBg: '#FFFFFF',
    borderHover: 'hover:border-[#FBBF24]/80',
    platformTint: 'rgba(255,255,255,0.75)',
    icon: 'award',
  },
};

function getThemeForCategory(slug: string): CategoryTheme {
  if (THEME_BY_SLUG[slug]) return THEME_BY_SLUG[slug];
  if (slug.includes('spare') || slug.includes('filter')) return THEME_BY_SLUG.spares;
  if (slug.includes('commercial') || slug.includes('industrial')) {
    return THEME_BY_SLUG['commercial-industrial-ro'];
  }
  if (slug.includes('dispenser')) return THEME_BY_SLUG['water-dispensers'];
  return THEME_BY_SLUG['domestic-ro-systems'];
}

function renderCategoryIcon(icon: CategoryTheme['icon'], color: string) {
  const props = { className: 'h-5 w-5', style: { color }, strokeWidth: 2, 'aria-hidden': true as const };
  switch (icon) {
    case 'home':
      return <Home {...props} />;
    case 'building':
      return <Building2 {...props} />;
    case 'droplets':
      return <Droplets {...props} />;
    case 'settings':
      return <Settings {...props} />;
    default:
      return <Award {...props} />;
  }
}

interface CategoryCardProps {
  category?: CategorySummary;
  variant?: 'category' | 'brands';
  brands?: BrandSummary[];
  index?: number;
}

export function CategoryCard({
  category,
  variant = 'category',
  brands = [],
  index = 0,
}: CategoryCardProps) {
  const isBrands = variant === 'brands';
  const theme = isBrands
    ? THEME_BY_SLUG.brands
    : getThemeForCategory(category?.slug || '');
  const title = isBrands ? 'Brands' : category?.name || 'Category';
  const to = isBrands ? '/brands' : `/categories/${category?.slug || ''}`;
  const imageSrc = theme.cutoutUrl || category?.imageUrl || '/images/cat-domestic.webp';
  const logoBrands = brands.filter((b) => Boolean(b.logoUrl)).slice(0, 4);
  const displayBrands =
    logoBrands.length >= 2
      ? logoBrands
      : brands.slice(0, 4);

  return (
    <Link
      to={to}
      style={{
        background: theme.gradient,
        animationDelay: `${index * 70}ms`,
      }}
      className={`showcase-fade-up group relative flex h-[252px] flex-col overflow-hidden rounded-[22px] border border-white/80 shadow-[0_10px_28px_-14px_rgba(11,32,56,0.22)] transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_18px_36px_-14px_rgba(0,102,204,0.3)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007BFF] focus-visible:ring-offset-2 sm:h-[268px] ${theme.borderHover}`}
    >
      {/* Subtle animated sheen & curved wave pattern */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-10 -top-12 h-36 w-36 rounded-full bg-white/35 blur-xl transition-transform duration-700 group-hover:scale-125"
      />
      <svg
        aria-hidden="true"
        viewBox="0 0 320 90"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 bottom-[60px] h-16 w-full opacity-45"
      >
        <path
          d="M0,52 C70,18 145,78 220,40 C268,16 300,32 320,24 L320,90 L0,90 Z"
          fill="rgba(255,255,255,0.48)"
        />
      </svg>

      {/* Optional fresh leaf accents for Domestic RO */}
      {theme.showLeaves && !isBrands && (
        <div aria-hidden="true" className="pointer-events-none">
          <svg
            viewBox="0 0 40 30"
            className="hero-leaf-float-1 absolute left-4 top-12 h-6 w-8 opacity-90 drop-shadow-[0_3px_6px_rgba(5,150,105,0.25)]"
          >
            <path d="M4,24 C8,6 24,2 37,6 C32,20 18,28 4,24 Z" fill="#4ADE80" />
            <path d="M6,23 Q19,14 33,8" fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth="1" />
          </svg>
          <svg
            viewBox="0 0 34 26"
            className="hero-leaf-float-2 absolute right-5 top-10 h-5 w-7 opacity-85 drop-shadow-[0_3px_6px_rgba(5,150,105,0.22)]"
          >
            <path d="M30,22 C26,6 12,2 2,6 C6,18 18,25 30,22 Z" fill="#22C55E" />
          </svg>
        </div>
      )}

      {/* Visual Showcase Area (~68% of card height) */}
      <div className="relative flex min-h-0 flex-1 items-center justify-center px-4 pb-2 pt-4">
        {isBrands ? (
          <div className="grid w-full max-w-[230px] grid-cols-2 gap-2.5">
            {displayBrands.map((b) => (
              <div
                key={b.slug}
                className="flex h-16 items-center justify-center rounded-xl border border-white/90 bg-white/95 px-2.5 py-2 shadow-[0_6px_14px_-8px_rgba(11,32,56,0.18)] transition-transform duration-300 group-hover:scale-[1.04]"
              >
                {b.logoUrl ? (
                  <img
                    src={b.logoUrl}
                    alt={b.logoAlt || b.name}
                    loading="lazy"
                    className="max-h-full max-w-full object-contain"
                  />
                ) : (
                  <span className="text-center font-display text-xs font-extrabold tracking-tight text-[#0B2038]">
                    {b.name}
                  </span>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="relative flex h-full w-full items-end justify-center pb-2">
            {/* Minimal circular display platform beneath product */}
            <span
              aria-hidden="true"
              style={{
                background: `radial-gradient(ellipse at center, ${theme.platformTint} 0%, rgba(255,255,255,0.32) 60%, transparent 100%)`,
              }}
              className="pointer-events-none absolute bottom-1 h-7 w-[76%] rounded-[100%] border border-white/75 shadow-[0_6px_16px_-4px_rgba(0,102,204,0.22)]"
            />
            <img
              src={imageSrc}
              alt={category?.imageAlt || title}
              loading="lazy"
              decoding="async"
              className="showcase-product-float relative z-10 max-h-[156px] w-auto max-w-[84%] select-none object-contain object-bottom drop-shadow-[0_14px_18px_rgba(11,32,56,0.22)] transition-transform duration-500 ease-out group-hover:-translate-y-1 group-hover:scale-[1.07] sm:max-h-[168px]"
            />
          </div>
        )}
      </div>

      {/* Bottom Frosted Title Bar + Icon + Circular Arrow Button */}
      <div className="relative z-10 flex items-center gap-2.5 border-t border-white/70 bg-white/75 px-3.5 py-2.5 backdrop-blur-md">
        <span
          style={{ backgroundColor: theme.iconBg }}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white shadow-[0_4px_10px_-4px_rgba(11,32,56,0.16)] transition-transform duration-300 group-hover:scale-105"
        >
          {renderCategoryIcon(theme.icon, theme.accentColor)}
        </span>

        <span className="line-clamp-2 min-w-0 flex-1 font-display text-[13px] font-extrabold leading-snug text-[#0B2038] sm:text-sm">
          {title}
        </span>

        <span
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-[#0B2038] shadow-[0_4px_10px_-3px_rgba(11,32,56,0.18)] transition-all duration-300 group-hover:translate-x-0.5 group-hover:bg-[#007BFF] group-hover:text-white"
          aria-hidden="true"
        >
          <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
        </span>
      </div>
    </Link>
  );
}
