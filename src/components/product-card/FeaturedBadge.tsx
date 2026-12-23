import React from 'react';
import { Star } from 'lucide-react';

interface FeaturedBadgeProps {
  className?: string;
}

export function FeaturedBadge({ className = '' }: FeaturedBadgeProps) {
  return (
    <span
      className={`pointer-events-none inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#F59E0B] via-[#FBBF24] to-[#F59E0B] px-2 py-0.5 text-[11px] font-bold leading-tight text-white shadow-[0_4px_10px_-3px_rgba(245,158,11,0.65)] ${className}`}
    >
      <Star className="h-3 w-3 shrink-0 fill-white text-white" aria-hidden="true" />
      <span>Featured</span>
    </span>
  );
}
