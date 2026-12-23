import React, { useEffect } from 'react';
import { CheckCircle2, Filter, Loader2, X } from 'lucide-react';
import {
  ProductFilterSidebar,
  type ProductFilterSidebarProps,
} from './ProductFilterSidebar';

interface MobileFilterDrawerProps extends Omit<ProductFilterSidebarProps, 'embedded'> {
  open: boolean;
  onClose: () => void;
}

export function MobileFilterDrawer({
  open,
  onClose,
  onClearAll,
  onApply,
  matchingCount,
  activeFilterCount,
  isApplying = false,
  ...filterProps
}: MobileFilterDrawerProps) {
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Filter products"
      className="fixed inset-0 z-50 flex lg:hidden"
    >
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-[#0B2038]/45 backdrop-blur-[2px] transition-opacity"
      />

      {/* Slide-in Drawer */}
      <div className="listing-fade-up relative ml-auto flex h-full w-full max-w-[340px] flex-col bg-white shadow-2xl">
        {/* Drawer Header */}
        <div className="flex shrink-0 items-center justify-between gap-2 bg-gradient-to-r from-[#0056D6] via-[#007BFF] to-[#0088CC] px-5 py-4 text-white">
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4" aria-hidden="true" />
            <span className="font-display text-base font-bold">Filters</span>
            {activeFilterCount > 0 && (
              <span className="inline-flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-white/25 px-1.5 text-[11px] font-bold">
                {activeFilterCount}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close filters"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-white transition-colors hover:bg-white/25"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable filter groups */}
        <div className="min-h-0 flex-1 overflow-y-auto">
          <ProductFilterSidebar
            {...filterProps}
            activeFilterCount={activeFilterCount}
            matchingCount={matchingCount}
            isApplying={isApplying}
            onClearAll={onClearAll}
            onApply={onApply}
            embedded
          />
        </div>

        {/* Sticky Footer */}
        <div className="flex shrink-0 items-center gap-2.5 border-t border-[#D6E8F5] bg-white p-4">
          <button
            type="button"
            onClick={onClearAll}
            disabled={activeFilterCount === 0}
            className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[#D6E8F5] bg-white px-4 text-sm font-semibold text-[#0B2038] transition-colors hover:border-[#007BFF] hover:text-[#0056D6] disabled:opacity-50"
          >
            Clear All
          </button>
          <button
            type="button"
            onClick={() => {
              onApply?.();
              onClose();
            }}
            disabled={isApplying}
            className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-[#0056D6] via-[#007BFF] to-[#0088CC] px-4 text-sm font-bold text-white shadow-[0_8px_20px_-8px_rgba(0,86,214,0.65)] disabled:opacity-75"
          >
            {isApplying ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            )}
            <span>
              Apply ({matchingCount.toLocaleString('en-IN')})
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
