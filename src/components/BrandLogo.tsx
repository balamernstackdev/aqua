import React from 'react';

interface BrandLogoProps {
  slug: string;
  name: string;
  logoUrl?: string | null;
  logoAlt?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  bordered?: boolean;
}

function renderSampleGlyph(slug: string, name: string) {
  switch (slug) {
    case 'misty':
      return (
        <svg viewBox="0 0 40 40" fill="none" className="h-full w-full" aria-hidden="true">
          <rect width="40" height="40" rx="10" fill="#E0F2FE" />
          <path d="M11 26V14l9 8 9-8v12" stroke="#0369A1" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="20" cy="28" r="2.2" fill="#009B1C" />
        </svg>
      );
    case 'wave':
      return (
        <svg viewBox="0 0 40 40" fill="none" className="h-full w-full" aria-hidden="true">
          <rect width="40" height="40" rx="10" fill="#ECFDF0" />
          <path d="M8 17c4-3 8-3 12 0s8 3 12 0" stroke="#0369A1" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M8 24c4-3 8-3 12 0s8 3 12 0" stroke="#009B1C" strokeWidth="3.2" strokeLinecap="round" />
        </svg>
      );
    case 'merlin':
      return (
        <svg viewBox="0 0 40 40" fill="none" className="h-full w-full" aria-hidden="true">
          <rect width="40" height="40" rx="10" fill="#E0F2FE" />
          <path d="M20 8C20 8 11 18.2 11 24a9 9 0 1 0 18 0c0-5.8-9-16-9-16Z" fill="#0369A1" />
          <path d="M15.5 26.5v-6l4.5 4 4.5-4v6" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'chrome':
      return (
        <svg viewBox="0 0 40 40" fill="none" className="h-full w-full" aria-hidden="true">
          <rect width="40" height="40" rx="10" fill="#E0F2FE" />
          <circle cx="20" cy="20" r="10" stroke="#0369A1" strokeWidth="3.2" />
          <path d="M24.5 15.5a6.5 6.5 0 1 0 0 9" stroke="#009B1C" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'tekleen':
      return (
        <svg viewBox="0 0 40 40" fill="none" className="h-full w-full" aria-hidden="true">
          <rect width="40" height="40" rx="10" fill="#E0F2FE" />
          <path d="M11 13h18M20 13v15" stroke="#0369A1" strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="27" cy="25" r="2.5" fill="#009B1C" />
        </svg>
      );
    case 'aqua-brand':
      return (
        <svg viewBox="0 0 40 40" fill="none" className="h-full w-full" aria-hidden="true">
          <rect width="40" height="40" rx="10" fill="#E0F2FE" />
          <path d="M20 8C20 8 11 18.2 11 24a9 9 0 1 0 18 0c0-5.8-9-16-9-16Z" fill="#0369A1" />
          <circle cx="20" cy="24" r="3.5" fill="#FFFFFF" />
        </svg>
      );
    case 'nobact':
      return (
        <svg viewBox="0 0 40 40" fill="none" className="h-full w-full" aria-hidden="true">
          <rect width="40" height="40" rx="10" fill="#FEF2F2" />
          <path d="M12 27V13l9 14V13" stroke="#DC2626" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="27" cy="20" r="4.5" stroke="#0369A1" strokeWidth="2.8" />
        </svg>
      );
    case 'atlantis':
      return (
        <svg viewBox="0 0 40 40" fill="none" className="h-full w-full" aria-hidden="true">
          <rect width="40" height="40" rx="10" fill="#E0F2FE" />
          <path d="M13 28 20 11l7 17" stroke="#0369A1" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M15.5 22.5h9" stroke="#009B1C" strokeWidth="2.8" strokeLinecap="round" />
        </svg>
      );
    case 'org':
      return (
        <svg viewBox="0 0 40 40" fill="none" className="h-full w-full" aria-hidden="true">
          <rect width="40" height="40" rx="10" fill="#E0F2FE" />
          <rect x="8" y="13" width="24" height="14" rx="4" stroke="#1E3A8A" strokeWidth="2.6" />
          <circle cx="15" cy="20" r="2.6" fill="#0369A1" />
          <path d="M21 17.5h6M21 22.5h5" stroke="#1E3A8A" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );
    case 'membrella':
      return (
        <svg viewBox="0 0 40 40" fill="none" className="h-full w-full" aria-hidden="true">
          <rect width="40" height="40" rx="10" fill="#FEF2F2" />
          <path d="M9 21a11 11 0 0 1 22 0H9Z" fill="#DC2626" />
          <path d="M20 21v7a2.5 2.5 0 0 1-5 0" stroke="#7F1D1D" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'healthy':
      return (
        <svg viewBox="0 0 40 40" fill="none" className="h-full w-full" aria-hidden="true">
          <rect width="40" height="40" rx="10" fill="#EFF6FF" />
          <path d="M12 12v16M28 12v16M12 20h16" stroke="#0284C7" strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="20" cy="14" r="2.2" fill="#009B1C" />
        </svg>
      );
    case 'plasma':
      return (
        <svg viewBox="0 0 40 40" fill="none" className="h-full w-full" aria-hidden="true">
          <rect width="40" height="40" rx="10" fill="#FEF2F2" />
          <path d="M13 28V12h7.5a5.5 5.5 0 0 1 0 11H13" stroke="#DC2626" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M11 31c3-1.5 6-1.5 9 0s6 1.5 9 0" stroke="#0284C7" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'kemflo':
      return (
        <svg viewBox="0 0 40 40" fill="none" className="h-full w-full" aria-hidden="true">
          <rect width="40" height="40" rx="10" fill="#ECFEFF" />
          <path d="M13 12v16M26 12l-9 8 9 8" stroke="#0E7490" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'pp':
      return (
        <svg viewBox="0 0 40 40" fill="none" className="h-full w-full" aria-hidden="true">
          <rect width="40" height="40" rx="10" fill="#E0F2FE" />
          <rect x="13" y="9" width="14" height="22" rx="3" stroke="#0369A1" strokeWidth="2.6" />
          <path d="M17 15h6M17 20h6M17 25h6" stroke="#38BDF8" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'hero':
      return (
        <svg viewBox="0 0 40 40" fill="none" className="h-full w-full" aria-hidden="true">
          <rect width="40" height="40" rx="10" fill="#FFF7ED" />
          <path d="M12 12v16M24 12v16M12 20h12" stroke="#1D4ED8" strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="29" cy="14" r="3" fill="#F97316" />
        </svg>
      );
    case 'genpure':
      return (
        <svg viewBox="0 0 40 40" fill="none" className="h-full w-full" aria-hidden="true">
          <rect width="40" height="40" rx="10" fill="#ECFDF5" />
          <path d="M25 14a8 8 0 1 0 2 11h-6" stroke="#047857" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="26" cy="20" r="2.2" fill="#10B981" />
        </svg>
      );
    case 'bio-pure':
      return (
        <svg viewBox="0 0 40 40" fill="none" className="h-full w-full" aria-hidden="true">
          <rect width="40" height="40" rx="10" fill="#FFF7ED" />
          <rect x="8" y="9" width="24" height="22" rx="5" fill="#C2410C" />
          <path d="M14 25c0-6 5-10 12-10-1 6-5 10-12 10Z" fill="#FED7AA" />
        </svg>
      );
    case 'kfl':
      return (
        <svg viewBox="0 0 40 40" fill="none" className="h-full w-full" aria-hidden="true">
          <rect width="40" height="40" rx="10" fill="#ECFDF5" />
          <path d="M13 12v16M25 12l-9 8 9 8" stroke="#15803D" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M27 20h4" stroke="#15803D" strokeWidth="2.8" strokeLinecap="round" />
        </svg>
      );
    case 'dupont':
      return (
        <svg viewBox="0 0 40 40" fill="none" className="h-full w-full" aria-hidden="true">
          <rect width="40" height="40" rx="10" fill="#FEF2F2" />
          <ellipse cx="20" cy="20" rx="13" ry="8" stroke="#DC2626" strokeWidth="2.8" />
          <path d="M14 16v8h4.5a4 4 0 0 0 0-8H14Z" fill="#DC2626" />
        </svg>
      );
    case 'yuzo':
      return (
        <svg viewBox="0 0 40 40" fill="none" className="h-full w-full" aria-hidden="true">
          <rect width="40" height="40" rx="10" fill="#E0F2FE" />
          <path d="M13 12l7 9 7-9M20 21v8" stroke="#1D4ED8" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'ovay':
      return (
        <svg viewBox="0 0 40 40" fill="none" className="h-full w-full" aria-hidden="true">
          <rect width="40" height="40" rx="10" fill="#F0F9FF" />
          <circle cx="20" cy="20" r="9" stroke="#0284C7" strokeWidth="3" />
          <circle cx="20" cy="20" r="3" fill="#0EA5E9" />
        </svg>
      );
    case 'hjc':
      return (
        <svg viewBox="0 0 40 40" fill="none" className="h-full w-full" aria-hidden="true">
          <rect width="40" height="40" rx="10" fill="#EFF6FF" />
          <path d="M11 13v14M20 13v14M11 20h9M29 14a5.5 5.5 0 1 0 0 12" stroke="#1E40AF" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'vontron':
      return (
        <svg viewBox="0 0 40 40" fill="none" className="h-full w-full" aria-hidden="true">
          <rect width="40" height="40" rx="10" fill="#ECFEFF" />
          <path d="M11 12l9 16 9-16" stroke="#0891B2" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'csm':
      return (
        <svg viewBox="0 0 40 40" fill="none" className="h-full w-full" aria-hidden="true">
          <rect width="40" height="40" rx="10" fill="#E0F2FE" />
          <path d="M26 14a8 8 0 1 0 0 12" stroke="#0369A1" strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="27" cy="20" r="2.5" fill="#10B981" />
        </svg>
      );
    case 'tfc':
      return (
        <svg viewBox="0 0 40 40" fill="none" className="h-full w-full" aria-hidden="true">
          <rect width="40" height="40" rx="10" fill="#F8FAFC" />
          <path d="M10 14h10M15 14v13M23 14h7M23 14v13M23 20h5" stroke="#334155" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'axiom':
      return (
        <svg viewBox="0 0 40 40" fill="none" className="h-full w-full" aria-hidden="true">
          <rect width="40" height="40" rx="10" fill="#1E293B" />
          <path d="M12 29 20 10l8 19" stroke="#F8FAFC" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M14.5 22.5h11" stroke="#38BDF8" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );
    case 'fcw':
      return (
        <svg viewBox="0 0 40 40" fill="none" className="h-full w-full" aria-hidden="true">
          <rect width="40" height="40" rx="10" fill="#F1F5F9" />
          <ellipse cx="20" cy="20" rx="12" ry="8" stroke="#0F172A" strokeWidth="2.4" />
          <path d="M15 17v6M15 17h4.5M15 20h3.5M23 17a3 3 0 1 0 0 6" stroke="#0F172A" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'e-chen':
      return (
        <svg viewBox="0 0 40 40" fill="none" className="h-full w-full" aria-hidden="true">
          <rect width="40" height="40" rx="10" fill="#EFF6FF" />
          <path d="M14 13h12M14 20h9M14 27h12M14 13v14" stroke="#1D4ED8" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'brizo':
      return (
        <svg viewBox="0 0 40 40" fill="none" className="h-full w-full" aria-hidden="true">
          <rect width="40" height="40" rx="10" fill="#E0F2FE" />
          <path d="M14 12v16h7a4.5 4.5 0 0 0 0-9h-7m7 0a4 4 0 0 0 0-7h-7" stroke="#0369A1" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'pure-studio':
      return (
        <svg viewBox="0 0 40 40" fill="none" className="h-full w-full" aria-hidden="true">
          <rect width="40" height="40" rx="10" fill="#F0FDF4" />
          <path d="M14 28V13h7a4.5 4.5 0 0 1 0 9h-7" stroke="#15803D" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="27" cy="26" r="2.5" fill="#22C55E" />
        </svg>
      );
    case 'bnqs':
      return (
        <svg viewBox="0 0 40 40" fill="none" className="h-full w-full" aria-hidden="true">
          <rect width="40" height="40" rx="10" fill="#0F172A" />
          <circle cx="20" cy="20" r="9" stroke="#F8FAFC" strokeWidth="2.4" />
          <path d="M17 15h4a2.5 2.5 0 0 1 0 5h-4v5h4.5a2.5 2.5 0 0 0 0-5" stroke="#38BDF8" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );
    case 'slx':
      return (
        <svg viewBox="0 0 40 40" fill="none" className="h-full w-full" aria-hidden="true">
          <rect width="40" height="40" rx="10" fill="#FEF2F2" />
          <path d="M25 14c-4-2-9 0-9 3.5s9 2.5 9 6-5 5.5-9 3.5" stroke="#B91C1C" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'hm-digital':
      return (
        <svg viewBox="0 0 40 40" fill="none" className="h-full w-full" aria-hidden="true">
          <rect width="40" height="40" rx="10" fill="#0F172A" />
          <path d="M10 13v14M18 13v14M10 20h8M22 27V13l4.5 7 4.5-7v14" stroke="#38BDF8" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'nice':
      return (
        <svg viewBox="0 0 40 40" fill="none" className="h-full w-full" aria-hidden="true">
          <rect width="40" height="40" rx="10" fill="#ECFDF5" />
          <path d="M13 27V13l14 14V13" stroke="#059669" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'aquasol':
      return (
        <svg viewBox="0 0 40 40" fill="none" className="h-full w-full" aria-hidden="true">
          <rect width="40" height="40" rx="10" fill="#EFF6FF" />
          <path d="M12 27 20 11l8 16M15 22h10" stroke="#0284C7" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'philips':
      return (
        <svg viewBox="0 0 40 40" fill="none" className="h-full w-full" aria-hidden="true">
          <rect width="40" height="40" rx="10" fill="#E0F2FE" />
          <path d="M14 28V12h7.5a5 5 0 0 1 0 10H14" stroke="#0B5ED7" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="27" cy="25" r="2.4" fill="#38BDF8" />
        </svg>
      );
    case 'hc':
      return (
        <svg viewBox="0 0 40 40" fill="none" className="h-full w-full" aria-hidden="true">
          <rect width="40" height="40" rx="10" fill="#F8FAFC" />
          <rect x="8" y="11" width="24" height="18" rx="4" stroke="#334155" strokeWidth="2.2" />
          <path d="M13 15v10M19 15v10M13 20h6M27 16a4 4 0 1 0 0 8" stroke="#334155" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'aquacore-sample':
      return (
        <svg viewBox="0 0 40 40" fill="none" className="h-full w-full" aria-hidden="true">
          <rect width="40" height="40" rx="10" fill="#E0F2FE" />
          <path d="M20 8C20 8 11 18.2 11 24a9 9 0 1 0 18 0c0-5.8-9-16-9-16Z" fill="#0369A1" />
          <circle cx="20" cy="24" r="3.5" fill="#FFFFFF" />
        </svg>
      );
    case 'clearstream-sample':
      return (
        <svg viewBox="0 0 40 40" fill="none" className="h-full w-full" aria-hidden="true">
          <rect width="40" height="40" rx="10" fill="#ECFDF0" />
          <path d="M8 16c4-3 8-3 12 0s8 3 12 0" stroke="#0369A1" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M8 24c4-3 8-3 12 0s8 3 12 0" stroke="#009B1C" strokeWidth="3.2" strokeLinecap="round" />
        </svg>
      );
    case 'flowtech-sample':
      return (
        <svg viewBox="0 0 40 40" fill="none" className="h-full w-full" aria-hidden="true">
          <rect width="40" height="40" rx="10" fill="#F1F5F9" />
          <rect x="9" y="10" width="22" height="5" rx="2.5" fill="#0369A1" />
          <rect x="9" y="18" width="16" height="5" rx="2.5" fill="#009B1C" />
          <rect x="9" y="26" width="10" height="5" rx="2.5" fill="#0F172A" />
          <circle cx="27" cy="28.5" r="3" fill="#FFD101" />
        </svg>
      );
    case 'hydroflow-sample':
      return (
        <svg viewBox="0 0 40 40" fill="none" className="h-full w-full" aria-hidden="true">
          <rect width="40" height="40" rx="10" fill="#E0F2FE" />
          <path d="M11 11h5v18h-5V11Zm13 0h5v18h-5V11Z" fill="#0369A1" />
          <path d="M16 18h8v4h-8v-4Z" fill="#009B1C" />
        </svg>
      );
    case 'promembrane-sample':
      return (
        <svg viewBox="0 0 40 40" fill="none" className="h-full w-full" aria-hidden="true">
          <rect width="40" height="40" rx="10" fill="#E0F2FE" />
          <rect x="13" y="8" width="14" height="24" rx="4" fill="#0369A1" />
          <rect x="13" y="13" width="14" height="3" fill="#009B1C" />
          <rect x="13" y="24" width="14" height="3" fill="#009B1C" />
          <rect x="18" y="5" width="4" height="3" rx="1" fill="#64748B" />
          <rect x="18" y="32" width="4" height="3" rx="1" fill="#64748B" />
        </svg>
      );
    case 'pureline-sample':
      return (
        <svg viewBox="0 0 40 40" fill="none" className="h-full w-full" aria-hidden="true">
          <rect width="40" height="40" rx="10" fill="#ECFDF0" />
          <circle cx="20" cy="20" r="10" stroke="#009B1C" strokeWidth="3.2" />
          <circle cx="20" cy="20" r="4" fill="#0369A1" />
        </svg>
      );
    case 'softguard-sample':
      return (
        <svg viewBox="0 0 40 40" fill="none" className="h-full w-full" aria-hidden="true">
          <rect width="40" height="40" rx="10" fill="#E0F2FE" />
          <path d="M20 7 31 11.5v8.5c0 6.2-4.6 10.9-11 13-6.4-2.1-11-6.8-11-13v-8.5L20 7Z" fill="#0369A1" />
          <path d="M16 20l2.8 2.8L25 16.5" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'ultradispense-sample':
      return (
        <svg viewBox="0 0 40 40" fill="none" className="h-full w-full" aria-hidden="true">
          <rect width="40" height="40" rx="10" fill="#FFF7ED" />
          <rect x="12" y="9" width="16" height="22" rx="4" fill="#0F172A" />
          <circle cx="17" cy="17" r="2.2" fill="#0369A1" />
          <circle cx="23" cy="17" r="2.2" fill="#FF4208" />
          <rect x="15" y="23" width="10" height="4" rx="1.5" fill="#E2E8F0" />
        </svg>
      );
    default: {
      const initials = name
        .replace(/\(Sample\)/i, '')
        .trim()
        .split(/\s+/)
        .map((w) => w[0])
        .join('')
        .slice(0, 2)
        .toUpperCase();
      return (
        <div className="flex h-full w-full items-center justify-center rounded-xl bg-[#E0F2FE] font-display text-sm font-bold text-[#0369A1]">
          {initials || 'AW'}
        </div>
      );
    }
  }
}

export const BRAND_IMAGE_LOGOS: Record<string, string> = {
  misty: '/images/brands/misty.webp',
  chrome: '/images/brands/chrome.webp',
  merlin: '/images/brands/merlin.webp',
  wave: '/images/brands/wave.webp',
};

export function BrandLogo({
  slug,
  name,
  logoUrl,
  logoAlt,
  size = 'md',
  bordered = true,
}: BrandLogoProps) {
  const resolvedLogoUrl = logoUrl || BRAND_IMAGE_LOGOS[slug] || null;
  const glyphSizeClass =
    size === 'lg'
      ? 'h-14 w-14'
      : size === 'sm'
        ? 'h-10 w-10'
        : size === 'xs'
          ? 'h-5 w-5'
          : 'h-12 w-12';
  const imageSizeClass =
    size === 'lg'
      ? 'h-14 w-24'
      : size === 'sm'
        ? 'h-10 w-16'
        : size === 'xs'
          ? 'h-5 w-9'
          : 'h-12 w-20';

  if (resolvedLogoUrl) {
    return (
      <div
        className={`flex shrink-0 items-center justify-center overflow-hidden ${
          bordered ? 'rounded-xl border border-slate-200 bg-white px-2 py-1' : 'rounded-md'
        } ${imageSizeClass}`}
      >
        <img src={resolvedLogoUrl} alt={logoAlt || name} className="h-full w-full object-contain" />
      </div>
    );
  }

  return <div className={`shrink-0 ${glyphSizeClass}`}>{renderSampleGlyph(slug, name)}</div>;
}
