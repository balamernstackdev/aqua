import React, { useEffect, useState } from 'react';
import {
  Check,
  CheckCircle2,
  ChevronDown,
  Filter,
  X,
} from 'lucide-react';
import { formatInr } from '@/lib/currency';
import {
  AVAILABILITY_OPTIONS,
  CAPACITY_BUCKETS,
  type AvailabilityFilterId,
  type CapacityBucketId,
} from '@/components/products/productListingUtils';

interface FilterFacetOption {
  value: string;
  label: string;
  count: number;
}

interface DrawerSectionProps {
  title: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}

function DrawerAccordion({ title, defaultOpen = true, children }: DrawerSectionProps) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-slate-100 py-4 last:border-b-0">
      <button
        type="button"
        onClick={() => setOpen((p) => !p)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-2 text-left text-[12px] font-extrabold uppercase tracking-[0.06em] text-[#0B2038]"
      >
        <span>{title}</span>
        <ChevronDown
          className={`h-4 w-4 text-slate-400 transition-transform duration-200 ${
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

function CheckboxItem({
  checked,
  onChange,
  label,
  count,
}: {
  checked: boolean;
  onChange: () => void;
  label: string;
  count: number;
}) {
  return (
    <label className="group flex cursor-pointer items-center justify-between gap-2 rounded-lg px-1 py-1 text-[13px] transition-colors hover:bg-[#F5F9FC]">
      <span className="flex min-w-0 items-center gap-2.5">
        <input type="checkbox" checked={checked} onChange={onChange} className="peer sr-only" />
        <span
          aria-hidden="true"
          className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-[5px] border transition-all ${
            checked
              ? 'border-[#007BFF] bg-gradient-to-br from-[#0056D6] to-[#007BFF] text-white'
              : 'border-slate-300 bg-white group-hover:border-[#007BFF]'
          }`}
        >
          {checked && <Check className="h-3 w-3 stroke-[3]" />}
        </span>
        <span className={`truncate ${checked ? 'font-semibold text-[#0056D6]' : 'text-[#334155]'}`}>
          {label}
        </span>
      </span>
      <span className={`shrink-0 text-xs ${checked ? 'text-[#007BFF]' : 'text-[#64748B]'}`}>
        ({count})
      </span>
    </label>
  );
}

interface CategoryFilterDrawerProps {
  open: boolean;
  categoryName: string;
  onClose: () => void;

  brandOptions: FilterFacetOption[];
  selectedBrands: string[];
  onToggleBrand: (slug: string) => void;

  capacityCounts: Record<CapacityBucketId, number>;
  selectedCapacities: CapacityBucketId[];
  onToggleCapacity: (id: CapacityBucketId) => void;

  technologyOptions: FilterFacetOption[];
  selectedTechnologies: string[];
  onToggleTechnology: (tech: string) => void;

  storageOptions: FilterFacetOption[];
  selectedStorages: string[];
  onToggleStorage: (val: string) => void;

  priceBounds: { min: number; max: number; hasPrices: boolean };
  priceMin: number;
  priceMax: number;
  onPriceChange: (min: number, max: number) => void;

  availabilityCounts: Record<AvailabilityFilterId, number>;
  selectedAvailability: AvailabilityFilterId[];
  onToggleAvailability: (id: AvailabilityFilterId) => void;

  activeFilterCount: number;
  matchingCount: number;
  onClearAll: () => void;
}

export function CategoryFilterDrawer({
  open,
  categoryName,
  onClose,
  brandOptions,
  selectedBrands,
  onToggleBrand,
  capacityCounts,
  selectedCapacities,
  onToggleCapacity,
  technologyOptions,
  selectedTechnologies,
  onToggleTechnology,
  storageOptions,
  selectedStorages,
  onToggleStorage,
  priceBounds,
  priceMin,
  priceMax,
  onPriceChange,
  availabilityCounts,
  selectedAvailability,
  onToggleAvailability,
  activeFilterCount,
  matchingCount,
  onClearAll,
}: CategoryFilterDrawerProps) {
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  const hasCapacity = CAPACITY_BUCKETS.some((b) => (capacityCounts[b.id] || 0) > 0);
  const availOptions = AVAILABILITY_OPTIONS.filter(
    (opt) => (availabilityCounts[opt.id] || 0) > 0 || selectedAvailability.includes(opt.id)
  );
  const priceSpan = Math.max(1, priceBounds.max - priceBounds.min);
  const minPct = Math.min(100, Math.max(0, ((priceMin - priceBounds.min) / priceSpan) * 100));
  const maxPct = Math.min(100, Math.max(0, ((priceMax - priceBounds.min) / priceSpan) * 100));
  const step = priceSpan > 100000 ? 1000 : 500;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Filter ${categoryName}`}
      className="fixed inset-0 z-50 flex"
    >
      <div
        onClick={onClose}
        className="fixed inset-0 bg-[#0B2038]/45 backdrop-blur-[2px] transition-opacity"
      />

      <div className="listing-fade-up relative ml-auto flex h-full w-full max-w-[360px] flex-col bg-white shadow-2xl">
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between gap-3 bg-gradient-to-r from-[#0056D6] via-[#007BFF] to-[#0088CC] px-5 py-4 text-white">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="font-display text-base font-bold">Filter Category</span>
              {activeFilterCount > 0 && (
                <span className="inline-flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-white/25 px-1.5 text-[11px] font-bold">
                  {activeFilterCount}
                </span>
              )}
            </div>
            <p className="mt-0.5 truncate text-xs text-white/85">{categoryName}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close filter drawer"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Filter Groups */}
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-1">
          {brandOptions.length > 0 && (
            <DrawerAccordion title="Brand" defaultOpen>
              <div className="space-y-1">
                {brandOptions.map((opt) => (
                  <CheckboxItem
                    key={opt.value}
                    checked={selectedBrands.includes(opt.value)}
                    onChange={() => onToggleBrand(opt.value)}
                    label={opt.label}
                    count={opt.count}
                  />
                ))}
              </div>
            </DrawerAccordion>
          )}

          {hasCapacity && (
            <DrawerAccordion title="Purification Capacity (LPH)" defaultOpen>
              <div className="space-y-1">
                {CAPACITY_BUCKETS.map((b) => {
                  const cnt = capacityCounts[b.id] || 0;
                  if (cnt === 0 && !selectedCapacities.includes(b.id)) return null;
                  return (
                    <CheckboxItem
                      key={b.id}
                      checked={selectedCapacities.includes(b.id)}
                      onChange={() => onToggleCapacity(b.id)}
                      label={b.label}
                      count={cnt}
                    />
                  );
                })}
              </div>
            </DrawerAccordion>
          )}

          {storageOptions.length > 0 && (
            <DrawerAccordion title="Storage Capacity" defaultOpen>
              <div className="space-y-1">
                {storageOptions.map((opt) => (
                  <CheckboxItem
                    key={opt.value}
                    checked={selectedStorages.includes(opt.value)}
                    onChange={() => onToggleStorage(opt.value)}
                    label={opt.label}
                    count={opt.count}
                  />
                ))}
              </div>
            </DrawerAccordion>
          )}

          {technologyOptions.length > 0 && (
            <DrawerAccordion title="Technology" defaultOpen>
              <div className="space-y-1">
                {technologyOptions.map((opt) => (
                  <CheckboxItem
                    key={opt.value}
                    checked={selectedTechnologies.includes(opt.value)}
                    onChange={() => onToggleTechnology(opt.value)}
                    label={opt.label}
                    count={opt.count}
                  />
                ))}
              </div>
            </DrawerAccordion>
          )}

          {priceBounds.hasPrices && (
            <DrawerAccordion title="Price Range" defaultOpen>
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
                  <div className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-[#DCEAF7]" />
                  <div
                    className="absolute top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-gradient-to-r from-[#0056D6] via-[#007BFF] to-[#00C6FF]"
                    style={{ left: `${minPct}%`, right: `${100 - maxPct}%` }}
                  />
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
              </div>
            </DrawerAccordion>
          )}

          {availOptions.length > 0 && (
            <DrawerAccordion title="Availability" defaultOpen={false}>
              <div className="space-y-1">
                {availOptions.map((opt) => (
                  <CheckboxItem
                    key={opt.id}
                    checked={selectedAvailability.includes(opt.id)}
                    onChange={() => onToggleAvailability(opt.id)}
                    label={opt.label}
                    count={availabilityCounts[opt.id] || 0}
                  />
                ))}
              </div>
            </DrawerAccordion>
          )}
        </div>

        {/* Sticky Footer */}
        <div className="flex shrink-0 items-center gap-2.5 border-t border-[#D6E8F5] bg-white p-4">
          <button
            type="button"
            onClick={onClearAll}
            disabled={activeFilterCount === 0}
            className="inline-flex min-h-[42px] items-center justify-center rounded-[10px] border border-[#D6E8F5] bg-white px-4 text-[13px] font-semibold text-[#0B2038] hover:border-[#007BFF] hover:text-[#0056D6] disabled:opacity-50"
          >
            Clear All
          </button>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-[10px] bg-gradient-to-r from-[#0056D6] via-[#007BFF] to-[#0088CC] px-4 text-[13px] font-bold text-white shadow-[0_6px_16px_-6px_rgba(0,86,214,0.6)]"
          >
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            <span>Apply Filters ({matchingCount.toLocaleString('en-IN')})</span>
          </button>
        </div>
      </div>
    </div>
  );
}
