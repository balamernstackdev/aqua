import React from 'react';
import { getAvailabilityLabel } from '@/lib/config';

interface ProductAvailabilityProps {
  status: string;
  className?: string;
}

export function ProductAvailability({ status, className = '' }: ProductAvailabilityProps) {
  const availability = getAvailabilityLabel(status);

  const toneStyles =
    availability.tone === 'green'
      ? {
          pill: 'bg-[#DCFCE7] text-[#15803D]',
          dot: 'bg-[#16A34A]',
        }
      : availability.tone === 'blue'
        ? {
            pill: 'bg-[#EAF7FF] text-[#0056D6]',
            dot: 'bg-[#007BFF]',
          }
        : availability.tone === 'amber'
          ? {
              pill: 'bg-amber-50 text-amber-800',
              dot: 'bg-amber-500',
            }
          : {
              pill: 'bg-slate-100 text-slate-600',
              dot: 'bg-slate-400',
            };

  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-semibold leading-tight sm:text-[11.5px] ${toneStyles.pill} ${className}`}
    >
      <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${toneStyles.dot}`} aria-hidden="true" />
      <span>{availability.label}</span>
    </span>
  );
}
