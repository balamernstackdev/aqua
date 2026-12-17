import React from 'react';

interface BrandLogoProps {
  slug: string;
  name: string;
  logoUrl?: string | null;
  logoAlt?: string;
  size?: 'sm' | 'md' | 'lg';
}

function renderSampleGlyph(slug: string, name: string) {
  switch (slug) {
    case 'misty':
      return (
        <svg viewBox="0 0 40 40" fill="none" className="h-full w-full" aria-hidden="true">
          <rect width="40" height="40" rx="10" fill="#EEF4FF" />
          <path d="M11 26V14l9 8 9-8v12" stroke="#0061FE" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="20" cy="28" r="2.2" fill="#009B1C" />
        </svg>
      );
    case 'wave':
      return (
        <svg viewBox="0 0 40 40" fill="none" className="h-full w-full" aria-hidden="true">
          <rect width="40" height="40" rx="10" fill="#ECFDF0" />
          <path d="M8 17c4-3 8-3 12 0s8 3 12 0" stroke="#0061FE" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M8 24c4-3 8-3 12 0s8 3 12 0" stroke="#009B1C" strokeWidth="3.2" strokeLinecap="round" />
        </svg>
      );
    case 'merlin':
      return (
        <svg viewBox="0 0 40 40" fill="none" className="h-full w-full" aria-hidden="true">
          <rect width="40" height="40" rx="10" fill="#EEF4FF" />
          <path d="M20 8C20 8 11 18.2 11 24a9 9 0 1 0 18 0c0-5.8-9-16-9-16Z" fill="#0061FE" />
          <path d="M15.5 26.5v-6l4.5 4 4.5-4v6" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'chrome':
      return (
        <svg viewBox="0 0 40 40" fill="none" className="h-full w-full" aria-hidden="true">
          <rect width="40" height="40" rx="10" fill="#EEF4FF" />
          <circle cx="20" cy="20" r="10" stroke="#0061FE" strokeWidth="3.2" />
          <path d="M24.5 15.5a6.5 6.5 0 1 0 0 9" stroke="#009B1C" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'tekleen':
      return (
        <svg viewBox="0 0 40 40" fill="none" className="h-full w-full" aria-hidden="true">
          <rect width="40" height="40" rx="10" fill="#EEF4FF" />
          <path d="M11 13h18M20 13v15" stroke="#0061FE" strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="27" cy="25" r="2.5" fill="#009B1C" />
        </svg>
      );
    case 'aqua-brand':
      return (
        <svg viewBox="0 0 40 40" fill="none" className="h-full w-full" aria-hidden="true">
          <rect width="40" height="40" rx="10" fill="#EEF4FF" />
          <path d="M20 8C20 8 11 18.2 11 24a9 9 0 1 0 18 0c0-5.8-9-16-9-16Z" fill="#0061FE" />
          <circle cx="20" cy="24" r="3.5" fill="#FFFFFF" />
        </svg>
      );
    case 'aquacore-sample':
      return (
        <svg viewBox="0 0 40 40" fill="none" className="h-full w-full" aria-hidden="true">
          <rect width="40" height="40" rx="10" fill="#EEF4FF" />
          <path d="M20 8C20 8 11 18.2 11 24a9 9 0 1 0 18 0c0-5.8-9-16-9-16Z" fill="#0061FE" />
          <circle cx="20" cy="24" r="3.5" fill="#FFFFFF" />
        </svg>
      );
    case 'clearstream-sample':
      return (
        <svg viewBox="0 0 40 40" fill="none" className="h-full w-full" aria-hidden="true">
          <rect width="40" height="40" rx="10" fill="#ECFDF0" />
          <path d="M8 16c4-3 8-3 12 0s8 3 12 0" stroke="#0061FE" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M8 24c4-3 8-3 12 0s8 3 12 0" stroke="#009B1C" strokeWidth="3.2" strokeLinecap="round" />
        </svg>
      );
    case 'flowtech-sample':
      return (
        <svg viewBox="0 0 40 40" fill="none" className="h-full w-full" aria-hidden="true">
          <rect width="40" height="40" rx="10" fill="#F1F5F9" />
          <rect x="9" y="10" width="22" height="5" rx="2.5" fill="#0061FE" />
          <rect x="9" y="18" width="16" height="5" rx="2.5" fill="#009B1C" />
          <rect x="9" y="26" width="10" height="5" rx="2.5" fill="#0F172A" />
          <circle cx="27" cy="28.5" r="3" fill="#FFD101" />
        </svg>
      );
    case 'hydroflow-sample':
      return (
        <svg viewBox="0 0 40 40" fill="none" className="h-full w-full" aria-hidden="true">
          <rect width="40" height="40" rx="10" fill="#EEF4FF" />
          <path d="M11 11h5v18h-5V11Zm13 0h5v18h-5V11Z" fill="#0061FE" />
          <path d="M16 18h8v4h-8v-4Z" fill="#009B1C" />
        </svg>
      );
    case 'promembrane-sample':
      return (
        <svg viewBox="0 0 40 40" fill="none" className="h-full w-full" aria-hidden="true">
          <rect width="40" height="40" rx="10" fill="#EEF4FF" />
          <rect x="13" y="8" width="14" height="24" rx="4" fill="#0061FE" />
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
          <circle cx="20" cy="20" r="4" fill="#0061FE" />
        </svg>
      );
    case 'softguard-sample':
      return (
        <svg viewBox="0 0 40 40" fill="none" className="h-full w-full" aria-hidden="true">
          <rect width="40" height="40" rx="10" fill="#EEF4FF" />
          <path d="M20 7 31 11.5v8.5c0 6.2-4.6 10.9-11 13-6.4-2.1-11-6.8-11-13v-8.5L20 7Z" fill="#0061FE" />
          <path d="M16 20l2.8 2.8L25 16.5" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'ultradispense-sample':
      return (
        <svg viewBox="0 0 40 40" fill="none" className="h-full w-full" aria-hidden="true">
          <rect width="40" height="40" rx="10" fill="#FFF7ED" />
          <rect x="12" y="9" width="16" height="22" rx="4" fill="#0F172A" />
          <circle cx="17" cy="17" r="2.2" fill="#0061FE" />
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
        <div className="flex h-full w-full items-center justify-center rounded-xl bg-[#EEF4FF] font-display text-sm font-bold text-[#0061FE]">
          {initials || 'AW'}
        </div>
      );
    }
  }
}

const BRAND_IMAGE_LOGOS: Record<string, string> = {
  misty: '/images/brands/misty.jpg',
  chrome: '/images/brands/chrome.jpg',
  merlin: '/images/brands/merlin.jpg',
  wave: '/images/brands/wave.jpg',
};

export function BrandLogo({ slug, name, logoUrl, logoAlt, size = 'md' }: BrandLogoProps) {
  const resolvedLogoUrl = logoUrl || BRAND_IMAGE_LOGOS[slug] || null;
  const glyphSizeClass =
    size === 'lg' ? 'h-14 w-14' : size === 'sm' ? 'h-10 w-10' : 'h-12 w-12';
  const imageSizeClass =
    size === 'lg' ? 'h-14 w-24' : size === 'sm' ? 'h-10 w-16' : 'h-12 w-20';

  if (resolvedLogoUrl) {
    return (
      <div
        className={`flex shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-white px-2 py-1 ${imageSizeClass}`}
      >
        <img src={resolvedLogoUrl} alt={logoAlt || name} className="h-full w-full object-contain" />
      </div>
    );
  }

  return <div className={`shrink-0 ${glyphSizeClass}`}>{renderSampleGlyph(slug, name)}</div>;
}
