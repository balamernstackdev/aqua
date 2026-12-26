import React, { useMemo, useState } from 'react';
import {
  Check,
  ChevronDown,
  Filter,
  Loader2,
  RotateCcw,
  Search,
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
    <div className="border-b border-[#E6F0F8] py-3.5 last:border-b-0">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-2 text-left text-[14px] font-semibold text-[#0B2038] transition-colors hover:text-[#0056D6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007BFF]"
      >
        <span>{title}</span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-[#64748B] transition-transform duration-200 ${
            open ? 'rotate-180 text-[#007BFF]' : ''
          }`}
          aria-hidden="true"
        />
      </button>
      <div className="listing-accordion-grid" data-open={open}>
        <div className="listing-accordion-inner">
          <div className="pt-2.5">{children}</div>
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
    <label className="group flex cursor-pointer items-center justify-between gap-2 rounded-[8px] px-1.5 py-1.5 text-[13px] transition-colors hover:bg-[#F2F8FE]">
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
              ? 'scale-100 border-[#007BFF] bg-[#007BFF] text-white shadow-xs'
              : 'border-[#B9D2E6] bg-white group-hover:border-[#007BFF]'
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
          className={`shrink-0 text-[12px] font-medium tabular-nums ${
            checked ? 'text-[#0066E6]' : 'text-[#64748B]'
          }`}
        >
          {count}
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
  const [brandQuery, setBrandQuery] = useState('');

  const filteredBrands = useMemo(() => {
    const q = brandQuery.trim().toLowerCase();
    if (!q) return brands;
    return brands.filter((b) => b.name.toLowerCase().includes(q));
  }, [brands, brandQuery]);

  const showBrandSearch = brands.length > 6;
  const visibleBrands =
    showAllBrands || brandQuery.trim() ? filteredBrands : filteredBrands.slice(0, 5);
  const hasMoreBrands = !brandQuery.trim() && filteredBrands.length > 5;

  const hasCapacityData = CAPACITY_BUCKETS.some((b) => (capacityCounts[b.id] || 0) > 0);
  const availableStatusOptions = AVAILABILITY_OPTIONS.filter(
    (opt) => (availabilityCounts[opt.id] || 0) > 0 || selectedAvailability.includes(opt.id)
  );

  const priceSpan = Math.max(1, priceBounds.max - priceBounds.min);
  const minPercent = Math.min(100, Math.max(0, ((priceMin - priceBounds.min) / priceSpan) * 100));
  const maxPercent = Math.min(100, Math.max(0, ((priceMax - priceBounds.min) / priceSpan) * 100));
  const step = priceSpan > 100000 ? 1000 : 500;

  const handleMinInputChange = (raw: string) => {
    const digits = raw.replace(/[^\d]/g, '');
    if (digits === '') {
      onPriceChange(priceBounds.min, priceMax);
      return;
    }
    const val = Number(digits);
    if (!Number.isFinite(val)) return;
    const clamped = Math.max(priceBounds.min, Math.min(val, priceMax));
    onPriceChange(clamped, priceMax);
  };

  const handleMaxInputChange = (raw: string) => {
    const digits = raw.replace(/[^\d]/g, '');
    if (digits === '') {
      onPriceChange(priceMin, priceBounds.max);
      return;
    }
    const val = Number(digits);
    if (!Number.isFinite(val)) return;
    const clamped = Math.min(priceBounds.max, Math.max(val, priceMin));
    onPriceChange(priceMin, clamped);
  };

  return (
    <div
      className={
        embedded
          ? 'flex h-full flex-col bg-white'
          : 'flex flex-col rounded-[16px] border border-[#D6E8F5] bg-white p-4 shadow-[0_6px_22px_-16px_rgba(11,32,56,0.16)]'
      }
    >
      {/* Clean White Filter Header */}
      {!embedded && (
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-[#E6F0F8] pb-3">
          <div className="flex items-center gap-2">
            <Filter className="h-[18px] w-[18px] shrink-0 text-[#007BFF]" strokeWidth={1.9} aria-hidden="true" />
            <h2 className="font-display text-[17px] font-bold tracking-tight text-[#0B2038]">
              Filters
            </h2>
            {activeFilterCount > 0 && (
              <span className="inline-flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-[#EAF4FF] px-1.5 text-[11px] font-bold text-[#0056D6]">
                {activeFilterCount}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={onClearAll}
            disabled={activeFilterCount === 0}
            className="inline-flex items-center gap-1 rounded-[8px] px-1.5 py-1 text-[12.5px] font-semibold text-[#0066E6] transition-colors hover:bg-[#EAF4FF] disabled:cursor-not-allowed disabled:opacity-45"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>
      )}

      {/* Accordion Filter Groups (no nested clunky scrollbars on desktop) */}
      <div className={embedded ? 'flex-1 px-4 py-1' : 'flex-1'}>
        {/* A. Category */}
        {categories.length > 0 && (
          <FilterAccordionGroup title="Category" defaultOpen>
            <div className="space-y-0.5">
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

        {/* B. Brand */}
        {brands.length > 0 && (
          <FilterAccordionGroup title="Brand" defaultOpen>
            {showBrandSearch && (
              <div className="relative mb-2">
                <Search
                  className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#94A3B8]"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={brandQuery}
                  onChange={(e) => setBrandQuery(e.target.value)}
                  placeholder="Search brands..."
                  aria-label="Search brands"
                  className="h-8 w-full rounded-[8px] border border-[#D6E8F5] bg-[#F8FBFE] pl-8 pr-2.5 text-[12.5px] text-[#0B2038] placeholder:text-[#94A3B8] focus:border-[#007BFF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#007BFF]/15"
                />
              </div>
            )}

            <div className="space-y-0.5">
              {visibleBrands.map((brand) => (
                <CustomCheckboxRow
                  key={brand.slug}
                  checked={selectedBrands.includes(brand.slug)}
                  onChange={() => onToggleBrand(brand.slug)}
                  label={brand.name}
                  count={brandCounts[brand.slug] ?? brand.productCount}
                />
              ))}
              {visibleBrands.length === 0 && (
                <p className="px-1.5 py-2 text-[12px] text-[#64748B]">No matching brands.</p>
              )}
            </div>

            {hasMoreBrands && (
              <button
                type="button"
                onClick={() => setShowAllBrands((prev) => !prev)}
                className="mt-1.5 inline-flex items-center gap-1 rounded-[6px] px-1.5 py-1 text-[12px] font-semibold text-[#0066E6] transition-colors hover:bg-[#EAF4FF]"
              >
                <span>{showAllBrands ? 'Show Less' : `Show More (${filteredBrands.length - 5})`}</span>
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

        {/* C. Capacity (LPH) */}
        {hasCapacityData && (
          <FilterAccordionGroup title="Capacity (LPH)" defaultOpen>
            <div className="space-y-0.5">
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

        {/* D. Price Range (Synced Min/Max inputs + dual-handle slider) */}
        {priceBounds.hasPrices && (
          <FilterAccordionGroup title="Price Range" defaultOpen>
            <div className="pb-1">
              <div className="mb-3 grid grid-cols-[1fr_auto_1fr] items-center gap-1.5">
                <label className="relative block">
                  <span className="sr-only">Minimum price</span>
                  <span className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 text-[12px] font-semibold text-[#64748B]">
                    ₹
                  </span>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={priceMin.toLocaleString('en-IN')}
                    onChange={(e) => handleMinInputChange(e.target.value)}
                    className="h-9 w-full rounded-[8px] border border-[#D6E8F5] bg-[#F8FBFE] pl-5 pr-1.5 text-[12.5px] font-semibold text-[#0B2038] tabular-nums transition-colors focus:border-[#007BFF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#007BFF]/15"
                  />
                </label>
                <span className="text-[12px] text-[#94A3B8]">–</span>
                <label className="relative block">
                  <span className="sr-only">Maximum price</span>
                  <span className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 text-[12px] font-semibold text-[#64748B]">
                    ₹
                  </span>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={priceMax.toLocaleString('en-IN')}
                    onChange={(e) => handleMaxInputChange(e.target.value)}
                    className="h-9 w-full rounded-[8px] border border-[#D6E8F5] bg-[#F8FBFE] pl-5 pr-1.5 text-[12.5px] font-semibold text-[#0B2038] tabular-nums transition-colors focus:border-[#007BFF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#007BFF]/15"
                  />
                </label>
              </div>

              <div className="relative h-6 w-full">
                {/* Base light-blue track */}
                <div className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-[#DCEAF7]" />
                {/* Active blue fill track */}
                <div
                  className="absolute top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-gradient-to-r from-[#0056D6] to-[#007BFF]"
                  style={{
                    left: `${minPercent}%`,
                    right: `${100 - maxPercent}%`,
                  }}
                />
                {/* Min handle */}
                <input
                  type="range"
                  aria-label="Minimum price slider"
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
                  aria-label="Maximum price slider"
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

              <div className="mt-0.5 flex items-center justify-between text-[11px] text-[#64748B]">
                <span>{formatInr(priceBounds.min)}</span>
                <span>{formatInr(priceBounds.max)}</span>
              </div>
            </div>
          </FilterAccordionGroup>
        )}

        {/* E. Availability */}
        {availableStatusOptions.length > 0 && (
          <FilterAccordionGroup title="Availability" defaultOpen={false}>
            <div className="space-y-0.5">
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

      {/* Prominent Apply Filters Button */}
      {!embedded && (
        <div className="mt-2 shrink-0 border-t border-[#E6F0F8] pt-3.5">
          <button
            type="button"
            onClick={onApply}
            disabled={isApplying}
            className="inline-flex h-[44px] w-full items-center justify-center gap-2 rounded-[10px] bg-gradient-to-r from-[#007BFF] to-[#0056D6] px-4 text-[14px] font-semibold text-white shadow-[0_8px_18px_-8px_rgba(0,86,214,0.58)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_22px_-8px_rgba(0,123,255,0.62)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007BFF] focus-visible:ring-offset-2 disabled:opacity-75"
          >
            {isApplying && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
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
