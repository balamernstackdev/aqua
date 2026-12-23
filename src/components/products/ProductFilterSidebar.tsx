import React, { useState } from 'react';
import {
  Check,
  CheckCircle2,
  ChevronDown,
  Filter,
  Loader2,
} from 'lucide-react';
import { formatInr } from '@/lib/currency';
import type { BrandSummary, CategorySummary } from '@/lib/types';
import {
  AVAILABILITY_OPTIONS,
  CAPACITY_BUCKETS,
  type AvailabilityFilterId,
  type CapacityBucketId,
} from './productListingUtils';

interface FilterGroupProps {
  title: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}

function FilterAccordionGroup({ title, defaultOpen = true, children }: FilterGroupProps) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="border-b border-slate-100 py-4 last:border-b-0">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-2 text-left text-[12px] font-extrabold uppercase tracking-[0.06em] text-[#0B2038] transition-colors hover:text-[#0056D6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007BFF]"
      >
        <span>{title}</span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 ${
            open ? 'rotate-180 text-[#007BFF]' : ''
          }`}
          aria-hidden="true"
        />
      </button>
      <div className="listing-accordion-grid" data-open={open}>
        <div className="listing-accordion-inner">
          <div className="pt-3">{children}</div>
        </div>
      </div>
    </div>
  );
}

interface CustomCheckboxRowProps {
  checked: boolean;
  onChange: () => void;
  label: string;
  count?: number;
}

function CustomCheckboxRow({ checked, onChange, label, count }: CustomCheckboxRowProps) {
  return (
    <label className="group flex cursor-pointer items-center justify-between gap-2 rounded-lg px-1 py-1 text-[13.5px] transition-colors hover:bg-[#F5F9FC]">
      <span className="flex min-w-0 items-center gap-2.5">
        <input
          type="checkbox"
          checked={checked}
          onChange={onChange}
          className="peer sr-only"
        />
        <span
          aria-hidden="true"
          className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-[5px] border transition-all duration-150 peer-focus-visible:ring-2 peer-focus-visible:ring-[#007BFF] peer-focus-visible:ring-offset-1 ${
            checked
              ? 'border-[#007BFF] bg-gradient-to-br from-[#0056D6] to-[#007BFF] text-white shadow-xs'
              : 'border-slate-300 bg-white group-hover:border-[#007BFF]'
          }`}
        >
          {checked && <Check className="h-3 w-3 stroke-[3]" />}
        </span>
        <span
          className={`truncate leading-snug ${
            checked ? 'font-semibold text-[#0056D6]' : 'text-[#334155] group-hover:text-[#0B2038]'
          }`}
        >
          {label}
        </span>
      </span>
      {typeof count === 'number' && (
        <span
          className={`shrink-0 text-xs font-medium ${
            checked ? 'text-[#007BFF]' : 'text-[#64748B]'
          }`}
        >
          ({count})
        </span>
      )}
    </label>
  );
}

export interface ProductFilterSidebarProps {
  categories: CategorySummary[];
  categoryCounts: Record<string, number>;
  selectedCategories: string[];
  onToggleCategory: (slug: string) => void;

  brands: BrandSummary[];
  brandCounts: Record<string, number>;
  selectedBrands: string[];
  onToggleBrand: (slug: string) => void;

  capacityCounts: Record<CapacityBucketId, number>;
  selectedCapacities: CapacityBucketId[];
  onToggleCapacity: (id: CapacityBucketId) => void;

  priceBounds: { min: number; max: number; hasPrices: boolean };
  priceMin: number;
  priceMax: number;
  onPriceChange: (min: number, max: number) => void;

  availabilityCounts: Record<AvailabilityFilterId, number>;
  selectedAvailability: AvailabilityFilterId[];
  onToggleAvailability: (id: AvailabilityFilterId) => void;

  activeFilterCount: number;
  matchingCount: number;
  isApplying?: boolean;
  onClearAll: () => void;
  onApply?: () => void;
  embedded?: boolean;
}

export function ProductFilterSidebar({
  categories,
  categoryCounts,
  selectedCategories,
  onToggleCategory,
  brands,
  brandCounts,
  selectedBrands,
  onToggleBrand,
  capacityCounts,
  selectedCapacities,
  onToggleCapacity,
  priceBounds,
  priceMin,
  priceMax,
  onPriceChange,
  availabilityCounts,
  selectedAvailability,
  onToggleAvailability,
  activeFilterCount,
  matchingCount,
  isApplying = false,
  onClearAll,
  onApply,
  embedded = false,
}: ProductFilterSidebarProps) {
  const [showAllBrands, setShowAllBrands] = useState(false);

  const visibleBrands = showAllBrands ? brands : brands.slice(0, 5);
  const hasMoreBrands = brands.length > 5;

  const hasCapacityData = CAPACITY_BUCKETS.some((b) => (capacityCounts[b.id] || 0) > 0);
  const availableStatusOptions = AVAILABILITY_OPTIONS.filter(
    (opt) => (availabilityCounts[opt.id] || 0) > 0 || selectedAvailability.includes(opt.id)
  );

  const priceSpan = Math.max(1, priceBounds.max - priceBounds.min);
  const minPercent = Math.min(100, Math.max(0, ((priceMin - priceBounds.min) / priceSpan) * 100));
  const maxPercent = Math.min(100, Math.max(0, ((priceMax - priceBounds.min) / priceSpan) * 100));
  const step = priceSpan > 100000 ? 1000 : 500;

  return (
    <div
      className={
        embedded
          ? 'flex h-full flex-col bg-white'
          : 'flex max-h-[calc(100vh-11rem)] flex-col overflow-hidden rounded-[20px] border border-[#D6E8F5] bg-white shadow-[0_10px_30px_-16px_rgba(11,32,56,0.18)]'
      }
    >
      {/* Blue gradient header */}
      {!embedded && (
        <div className="flex shrink-0 items-center justify-between gap-2 bg-gradient-to-r from-[#0056D6] via-[#007BFF] to-[#0088CC] px-5 py-3.5 text-white">
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="font-display text-base font-bold tracking-tight">Filters</span>
            {activeFilterCount > 0 && (
              <span className="inline-flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-white/25 px-1.5 text-[11px] font-bold text-white">
                {activeFilterCount}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={onClearAll}
            disabled={activeFilterCount === 0}
            className="text-xs font-semibold text-white/95 underline-offset-2 transition-opacity hover:underline disabled:cursor-not-allowed disabled:opacity-50"
          >
            Clear All
          </button>
        </div>
      )}

      {/* Scrollable Accordion Filter Groups */}
      <div className="flex-1 overflow-y-auto px-5 py-1">
        {/* Categories */}
        {categories.length > 0 && (
          <FilterAccordionGroup title="Categories" defaultOpen>
            <div className="space-y-1">
              {categories.map((cat) => (
                <CustomCheckboxRow
                  key={cat.slug}
                  checked={selectedCategories.includes(cat.slug)}
                  onChange={() => onToggleCategory(cat.slug)}
                  label={cat.name}
                  count={categoryCounts[cat.slug] ?? cat.productCount}
                />
              ))}
            </div>
          </FilterAccordionGroup>
        )}

        {/* Brands */}
        {brands.length > 0 && (
          <FilterAccordionGroup title="Brands" defaultOpen>
            <div className="space-y-1">
              {visibleBrands.map((brand) => (
                <CustomCheckboxRow
                  key={brand.slug}
                  checked={selectedBrands.includes(brand.slug)}
                  onChange={() => onToggleBrand(brand.slug)}
                  label={brand.name}
                  count={brandCounts[brand.slug] ?? brand.productCount}
                />
              ))}
            </div>
            {hasMoreBrands && (
              <button
                type="button"
                onClick={() => setShowAllBrands((prev) => !prev)}
                className="mt-2 inline-flex items-center gap-1 rounded-md px-1 py-0.5 text-xs font-bold text-[#0056D6] transition-colors hover:text-[#007BFF]"
              >
                <span>{showAllBrands ? 'Show Less' : `Show More (${brands.length - 5})`}</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform duration-200 ${
                    showAllBrands ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>
            )}
          </FilterAccordionGroup>
        )}

        {/* Capacity (LPH) */}
        {hasCapacityData && (
          <FilterAccordionGroup title="Capacity (LPH)" defaultOpen>
            <div className="space-y-1">
              {CAPACITY_BUCKETS.map((bucket) => {
                const cnt = capacityCounts[bucket.id] || 0;
                if (cnt === 0 && !selectedCapacities.includes(bucket.id)) return null;
                return (
                  <CustomCheckboxRow
                    key={bucket.id}
                    checked={selectedCapacities.includes(bucket.id)}
                    onChange={() => onToggleCapacity(bucket.id)}
                    label={bucket.label}
                    count={cnt}
                  />
                );
              })}
            </div>
          </FilterAccordionGroup>
        )}

        {/* Price Range (Dual-handle slider) */}
        {priceBounds.hasPrices && (
          <FilterAccordionGroup title="Price Range" defaultOpen>
            <div className="pb-1">
              <div className="mb-3 flex items-center justify-between gap-2 text-xs font-bold text-[#0B2038]">
                <span className="rounded-lg border border-[#D6E8F5] bg-[#F5F9FC] px-2 py-1">
                  {formatInr(priceMin)}
                </span>
                <span className="text-slate-400">–</span>
                <span className="rounded-lg border border-[#D6E8F5] bg-[#F5F9FC] px-2 py-1">
                  {formatInr(priceMax)}
                </span>
              </div>

              <div className="relative h-6 w-full">
                {/* Base track */}
                <div className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-[#DCEAF7]" />
                {/* Active blue fill track */}
                <div
                  className="absolute top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-gradient-to-r from-[#0056D6] via-[#007BFF] to-[#00C6FF]"
                  style={{
                    left: `${minPercent}%`,
                    right: `${100 - maxPercent}%`,
                  }}
                />
                {/* Min handle */}
                <input
                  type="range"
                  aria-label="Minimum price"
                  min={priceBounds.min}
                  max={priceBounds.max}
                  step={step}
                  value={priceMin}
                  onChange={(e) => {
                    const nextMin = Math.min(Number(e.target.value), priceMax - step);
                    onPriceChange(Math.max(priceBounds.min, nextMin), priceMax);
                  }}
                  className="listing-range-input absolute inset-0 h-full w-full"
                />
                {/* Max handle */}
                <input
                  type="range"
                  aria-label="Maximum price"
                  min={priceBounds.min}
                  max={priceBounds.max}
                  step={step}
                  value={priceMax}
                  onChange={(e) => {
                    const nextMax = Math.max(Number(e.target.value), priceMin + step);
                    onPriceChange(priceMin, Math.min(priceBounds.max, nextMax));
                  }}
                  className="listing-range-input absolute inset-0 h-full w-full"
                />
              </div>
              <p className="mt-1 text-[11px] text-[#64748B]">
                Range: {formatInr(priceBounds.min)} to {formatInr(priceBounds.max)}
              </p>
            </div>
          </FilterAccordionGroup>
        )}

        {/* Availability */}
        {availableStatusOptions.length > 0 && (
          <FilterAccordionGroup title="Availability" defaultOpen={false}>
            <div className="space-y-1">
              {availableStatusOptions.map((opt) => (
                <CustomCheckboxRow
                  key={opt.id}
                  checked={selectedAvailability.includes(opt.id)}
                  onChange={() => onToggleAvailability(opt.id)}
                  label={opt.label}
                  count={availabilityCounts[opt.id] || 0}
                />
              ))}
            </div>
          </FilterAccordionGroup>
        )}
      </div>

      {/* Sticky Apply Filters Button */}
      {!embedded && (
        <div className="shrink-0 border-t border-slate-100 bg-white/95 p-4 backdrop-blur-xs">
          <button
            type="button"
            onClick={onApply}
            disabled={isApplying}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#0056D6] via-[#007BFF] to-[#0088CC] px-4 text-sm font-bold text-white shadow-[0_8px_20px_-8px_rgba(0,86,214,0.65)] transition-all duration-200 hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007BFF] focus-visible:ring-offset-2 disabled:opacity-75"
          >
            {isApplying ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            )}
            <span>
              {isApplying
                ? 'Applying...'
                : `Apply Filters (${matchingCount.toLocaleString('en-IN')})`}
            </span>
          </button>
        </div>
      )}
    </div>
  );
}
