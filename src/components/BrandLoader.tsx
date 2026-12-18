import React from 'react';
import { Loader2 } from 'lucide-react';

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
      className={`flex items-center justify-center gap-2.5 bg-white text-center ${
        bordered ? 'rounded-2xl border border-slate-200' : ''
      } ${compact ? 'px-4 py-6' : 'px-6 py-10'} ${className}`}
    >
      <Loader2 className="h-4 w-4 animate-spin text-[#0369A1]" aria-hidden="true" />
      {label && (
        <span className="text-xs font-medium text-slate-600 sm:text-sm">
          {label}
        </span>
      )}
    </div>
  );
}
