import React from 'react';
import { RotateCcw, X } from 'lucide-react';
import { formatInr } from '@/lib/currency';
import type { BrandSummary, CategorySummary } from '@/lib/types';
import {
  AVAILABILITY_OPTIONS,
  CAPACITY_BUCKETS,
  type AvailabilityFilterId,
  type CapacityBucketId,
} from './productListingUtils';

interface ActiveFilterChipsProps {
  totalItems: number;
  rangeStart: number;
  rangeEnd: number;
  query: string;
  onClearQuery: () => void;
  featuredOnly: boolean;
  onClearFeatured: () => void;
  categories: CategorySummary[];
  selectedCategories: string[];
  onToggleCategory: (slug: string) => void;
  brands: BrandSummary[];
  selectedBrands: string[];
  onToggleBrand: (slug: string) => void;
  selectedCapacities: CapacityBucketId[];
  onToggleCapacity: (id: CapacityBucketId) => void;
  selectedAvailability: AvailabilityFilterId[];
  onToggleAvailability: (id: AvailabilityFilterId) => void;
  hasPriceFilter: boolean;
  priceMin: number;
  priceMax: number;
  onClearPrice: () => void;
  onClearAll: () => void;
}

export function ActiveFilterChips({
  totalItems,
  rangeStart,
  rangeEnd,
  query,
  onClearQuery,
  featuredOnly,
  onClearFeatured,
  categories,
  selectedCategories,
  onToggleCategory,
  brands,
  selectedBrands,
  onToggleBrand,
  selectedCapacities,
  onToggleCapacity,
  selectedAvailability,
  onToggleAvailability,
  hasPriceFilter,
  priceMin,
  priceMax,
  onClearPrice,
  onClearAll,
}: ActiveFilterChipsProps) {
  const hasAnyChip =
    Boolean(query.trim()) ||
    featuredOnly ||
    selectedCategories.length > 0 ||
    selectedBrands.length > 0 ||
    selectedCapacities.length > 0 ||
    selectedAvailability.length > 0 ||
    hasPriceFilter;

  return (
    <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
      <p className="text-[13px] text-[#64748B] sm:text-sm">
        {totalItems === 0 ? (
          <>
            Showing <strong className="font-bold text-[#0B2038]">0</strong> of{' '}
            <strong className="font-bold text-[#0B2038]">0</strong> matching products
          </>
        ) : (
          <>
            Showing{' '}
            <strong className="font-bold text-[#0B2038]">
              {rangeStart}–{rangeEnd}
            </strong>{' '}
            of <strong className="font-bold text-[#0B2038]">{totalItems}</strong> matching products
          </>
        )}
      </p>

      {hasAnyChip && (
        <div className="flex flex-wrap items-center gap-1.5">
          {featuredOnly && (
            <button
              type="button"
              onClick={onClearFeatured}
              className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800 transition-colors hover:bg-amber-100"
            >
              <span>Featured Only</span>
              <X className="h-3 w-3" aria-hidden="true" />
            </button>
          )}
          {query.trim() && (
            <button
              type="button"
              onClick={onClearQuery}
              className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-[#0B2038] transition-colors hover:border-[#007BFF]"
            >
              <span>Search: &ldquo;{query.trim()}&rdquo;</span>
              <X className="h-3 w-3 text-slate-400" aria-hidden="true" />
            </button>
          )}
          {selectedCategories.map((slug) => {
            const cat = categories.find((c) => c.slug === slug);
            return (
              <button
                key={slug}
                type="button"
                onClick={() => onToggleCategory(slug)}
                className="inline-flex items-center gap-1 rounded-full border border-[#7DD3FC]/70 bg-[#EAF7FF] px-2.5 py-1 text-xs font-semibold text-[#0056D6] transition-colors hover:bg-[#D6F3FF]"
              >
                <span>{cat?.name || slug}</span>
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            );
          })}
          {selectedBrands.map((slug) => {
            const brand = brands.find((b) => b.slug === slug);
            return (
              <button
                key={slug}
                type="button"
                onClick={() => onToggleBrand(slug)}
                className="inline-flex items-center gap-1 rounded-full border border-[#16A34A]/30 bg-[#DCFCE7] px-2.5 py-1 text-xs font-semibold text-[#15803D] transition-colors hover:bg-emerald-200/70"
              >
                <span>{brand?.name || slug}</span>
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            );
          })}
          {selectedCapacities.map((id) => {
            const cap = CAPACITY_BUCKETS.find((b) => b.id === id);
            return (
              <button
                key={id}
                type="button"
                onClick={() => onToggleCapacity(id)}
                className="inline-flex items-center gap-1 rounded-full border border-[#7DD3FC]/70 bg-[#D6F3FF]/70 px-2.5 py-1 text-xs font-semibold text-[#0056D6] transition-colors hover:bg-[#D6F3FF]"
              >
                <span>{cap?.label || id}</span>
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            );
          })}
          {selectedAvailability.map((id) => {
            const opt = AVAILABILITY_OPTIONS.find((a) => a.id === id);
            return (
              <button
                key={id}
                type="button"
                onClick={() => onToggleAvailability(id)}
                className="inline-flex items-center gap-1 rounded-full border border-[#16A34A]/30 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-[#16A34A] transition-colors hover:bg-emerald-100"
              >
                <span>{opt?.label || id}</span>
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            );
          })}
          {hasPriceFilter && (
            <button
              type="button"
              onClick={onClearPrice}
              className="inline-flex items-center gap-1 rounded-full border border-[#D6E8F5] bg-[#F5F9FC] px-2.5 py-1 text-xs font-semibold text-[#0B2038] transition-colors hover:border-[#007BFF]"
            >
              <span>
                {formatInr(priceMin)} – {formatInr(priceMax)}
              </span>
              <X className="h-3 w-3 text-slate-400" aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            onClick={onClearAll}
            className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-bold text-[#0056D6] hover:underline"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            <span>Clear All Filters</span>
          </button>
        </div>
      )}
    </div>
  );
}
