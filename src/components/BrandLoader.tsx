import React from 'react';

interface BrandLoaderProps {
  label?: string;
  compact?: boolean;
  bordered?: boolean;
  className?: string;
}

export function BrandLoader({
  label = 'Loading...',
  compact = false,
  bordered = true,
  className = '',
}: BrandLoaderProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex flex-col items-center justify-center bg-white text-center ${
        bordered ? 'rounded-2xl border border-slate-200' : ''
      } ${compact ? 'gap-2.5 px-4 py-6' : 'gap-3 px-6 py-12'} ${className}`}
    >
      <img
        src="/images/ultra-groups-logo.webp"
        alt="Ultra Groups"
        className={`w-auto select-none object-contain animate-logo-blink ${
          compact ? 'h-7 sm:h-8' : 'h-9 sm:h-11'
        }`}
      />
      {label && (
        <span className="text-xs font-medium tracking-wide text-slate-500 sm:text-sm">
          {label}
        </span>
      )}
    </div>
  );
}
