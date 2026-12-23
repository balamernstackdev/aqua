import React from 'react';
import { Star } from 'lucide-react';

interface FeaturedBadgeProps {
  className?: string;
}

export function FeaturedBadge({ className = '' }: FeaturedBadgeProps) {
  return (
    <span
      className={`pointer-events-none inline-flex h-[20px] items-center gap-0.5 rounded-full bg-gradient-to-r from-[#F59E0B] via-[#FBBF24] to-[#F59E0B] px-1.5 text-[10px] font-bold leading-none text-white shadow-[0_3px_8px_-3px_rgba(245,158,11,0.6)] lg:h-auto lg:gap-1 lg:px-2 lg:py-0.5 lg:text-[11px] lg:leading-tight lg:shadow-[0_4px_10px_-3px_rgba(245,158,11,0.65)] ${className}`}
    >
      <Star className="h-2.5 w-2.5 shrink-0 fill-white text-white lg:h-3 lg:w-3" aria-hidden="true" />
      <span>Featured</span>
    </span>
  );
}
