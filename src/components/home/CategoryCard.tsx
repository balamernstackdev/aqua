import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Building2,
  Droplets,
  Home,
  Settings,
} from 'lucide-react';
import { TransparentProductImage } from '@/components/TransparentProductImage';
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
  const props = {
    className: 'h-[17px] w-[17px] shrink-0 lg:h-5 lg:w-5',
    style: { color },
    strokeWidth: 2,
    'aria-hidden': true as const,
  };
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
      className={`showcase-fade-up group relative flex h-full min-h-[164px] w-full min-w-0 flex-col overflow-hidden rounded-[14px] border border-[#D6E8F5] shadow-[0_6px_18px_-10px_rgba(11,32,56,0.2)] transition-all duration-300 active:scale-[0.98] hover:-translate-y-1.5 hover:shadow-[0_18px_36px_-14px_rgba(0,102,204,0.3)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007BFF] focus-visible:ring-offset-2 lg:h-[268px] lg:rounded-[22px] lg:border-white/80 lg:shadow-[0_10px_28px_-14px_rgba(11,32,56,0.22)] ${theme.borderHover}`}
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

      {/* Visual Showcase Area (115–130px on mobile, flexible on desktop) */}
      <div className="relative flex h-[120px] shrink-0 items-center justify-center px-2 pb-1.5 pt-2.5 sm:h-[126px] lg:h-auto lg:min-h-0 lg:flex-1 lg:px-4 lg:pb-2 lg:pt-4">
        {isBrands ? (
          <div className="grid w-full max-w-[230px] grid-cols-2 gap-1.5 lg:gap-2.5">
            {displayBrands.map((b) => (
              <div
                key={b.slug}
                className="flex h-[46px] items-center justify-center rounded-lg border border-white/90 bg-white/95 px-1.5 py-1 shadow-[0_4px_10px_-6px_rgba(11,32,56,0.18)] transition-transform duration-300 group-hover:scale-[1.04] lg:h-16 lg:rounded-xl lg:px-2.5 lg:py-2"
              >
                {b.logoUrl ? (
                  <img
                    src={b.logoUrl}
                    alt={b.logoAlt || b.name}
                    loading="lazy"
                    className="max-h-full max-w-full object-contain"
                  />
                ) : (
                  <span className="text-center font-display text-[10.5px] font-bold tracking-tight text-[#0B2038] lg:text-xs lg:font-extrabold">
                    {b.name}
                  </span>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="relative flex h-full w-full items-end justify-center pb-[9px] lg:pb-2">
            {/* Compact 3D Cylindrical Podium + Glowing LED Ring */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-0.5 left-1/2 w-[78%] -translate-x-1/2 lg:bottom-1 lg:w-[76%]"
            >
              {/* Subtle water ripple glow */}
              <div className="ps3d-led-ring absolute inset-x-[-2px] bottom-0 h-4 rounded-[50%] border border-[#00C6FF]/65 bg-[#00C6FF]/10 lg:h-6" />
              {/* Curved cylinder side skirt */}
              <div
                className="relative mt-[6px] h-[7px] w-full rounded-b-[50%] lg:mt-[8px] lg:h-[9px]"
                style={{
                  background:
                    'linear-gradient(90deg, #9ADCF8 0%, #E0F5FF 32%, #FFFFFF 50%, #D2EEFC 72%, #7CCDF2 100%)',
                }}
              />
              {/* Glossy circular top deck */}
              <div
                className="absolute inset-x-0 top-0 h-4 rounded-[50%] border border-white/95 lg:h-5"
                style={{
                  background: `radial-gradient(ellipse at 50% 35%, #FFFFFF 0%, ${theme.platformTint} 68%, rgba(207,239,255,0.92) 100%)`,
                  boxShadow:
                    'inset 0 1px 3px rgba(255,255,255,0.95), 0 4px 10px -4px rgba(0,102,204,0.22)',
                }}
              />
            </div>

            <TransparentProductImage
              src={imageSrc}
              alt={category?.imageAlt || title}
              loading="lazy"
              decoding="async"
              className="showcase-product-float relative z-10 max-h-[96px] w-auto max-w-[90%] select-none object-contain object-bottom drop-shadow-[0_10px_14px_rgba(11,32,56,0.2)] transition-transform duration-300 ease-out group-hover:-translate-y-1 group-hover:scale-[1.06] sm:max-h-[104px] lg:max-h-[168px] lg:max-w-[84%]"
            />
          </div>
        )}
      </div>

      {/* Bottom Category Info Bar (40–48px mobile, preserved frosted bar desktop) */}
      <div className="relative z-10 mt-auto flex min-h-[44px] flex-1 items-center gap-1.5 border-t border-white/70 bg-white/85 px-2 py-1.5 backdrop-blur-md lg:mt-0 lg:flex-none lg:gap-2.5 lg:bg-white/75 lg:px-3.5 lg:py-2.5">
        <span
          className="flex shrink-0 items-center justify-center transition-transform duration-300 group-hover:scale-105 lg:h-10 lg:w-10 lg:rounded-full lg:border lg:border-white lg:bg-white lg:shadow-[0_4px_10px_-4px_rgba(11,32,56,0.16)]"
        >
          {renderCategoryIcon(theme.icon, theme.accentColor)}
        </span>

        <span className="line-clamp-2 min-w-0 flex-1 font-display text-[12px] font-semibold leading-[1.25] text-[#0B2038] sm:text-[12.5px] lg:text-sm lg:font-extrabold lg:leading-snug">
          {title}
        </span>

        <span
          className="flex shrink-0 items-center justify-center text-[#007BFF] transition-all duration-300 group-hover:translate-x-0.5 lg:h-8 lg:w-8 lg:rounded-full lg:bg-white lg:text-[#0B2038] lg:shadow-[0_4px_10px_-3px_rgba(11,32,56,0.18)] lg:group-hover:bg-[#007BFF] lg:group-hover:text-white"
          aria-hidden="true"
        >
          <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 lg:h-4 lg:w-4" />
        </span>
      </div>
    </Link>
  );
}
