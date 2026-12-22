import React from 'react';
import { Star } from 'lucide-react';

interface StarRatingDisplayProps {
  rating: number;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_MAP = {
  sm: 'h-3.5 w-3.5',
  md: 'h-4 w-4',
  lg: 'h-5 w-5',
};

export function StarRatingDisplay({
  rating,
  size = 'md',
  className = '',
}: StarRatingDisplayProps) {
  const safe = Math.max(0, Math.min(5, rating));
  return (
    <span
      className={`inline-flex items-center gap-0.5 ${className}`.trim()}
      aria-label={`${safe.toFixed(1)} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= Math.round(safe);
        return (
          <Star
            key={star}
            aria-hidden="true"
            className={`${SIZE_MAP[size]} ${
              filled
                ? 'fill-amber-400 text-amber-400'
                : 'fill-slate-100 text-slate-300'
            }`}
          />
        );
      })}
    </span>
  );
}

interface StarRatingPickerProps {
  value: number;
  onChange: (value: number) => void;
  disabled?: boolean;
}

export function StarRatingPicker({
  value,
  onChange,
  disabled = false,
}: StarRatingPickerProps) {
  return (
    <div
      role="radiogroup"
      aria-label="Select star rating"
      className="inline-flex items-center gap-1"
    >
      {[1, 2, 3, 4, 5].map((star) => {
        const active = star <= value;
        return (
          <button
            key={star}
            type="button"
            role="radio"
            aria-checked={value === star}
            aria-label={`${star} ${star === 1 ? 'star' : 'stars'}`}
            disabled={disabled}
            onClick={() => onChange(star)}
            className="rounded-md p-1 transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1] disabled:opacity-50"
          >
            <Star
              aria-hidden="true"
              className={`h-6 w-6 transition-colors ${
                active
                  ? 'fill-amber-400 text-amber-400'
                  : 'fill-slate-100 text-slate-300 hover:text-amber-300'
              }`}
            />
          </button>
        );
      })}
      <span className="ml-2 text-xs font-semibold text-slate-600">
        {value} / 5
      </span>
    </div>
  );
}
