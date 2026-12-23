import React from 'react';
import { Filter, LayoutGrid, List, Search, X } from 'lucide-react';
import type {
  ListingSortOption,
  ListingViewMode,
} from '@/components/products/productListingUtils';

interface CategorySearchToolbarProps {
  categoryName: string;
  rangeStart: number;
  rangeEnd: number;
  totalItems: number;
  query: string;
  onQueryChange: (value: string) => void;
  onClearQuery: () => void;
  sort: ListingSortOption;
  onSortChange: (value: ListingSortOption) => void;
  viewMode: ListingViewMode;
  onViewModeChange: (mode: ListingViewMode) => void;
  activeFilterCount: number;
  onOpenFilterDrawer: () => void;
}

export function CategorySearchToolbar({
  categoryName,
  rangeStart,
  rangeEnd,
  totalItems,
  query,
  onQueryChange,
  onClearQuery,
  sort,
  onSortChange,
  viewMode,
  onViewModeChange,
  activeFilterCount,
  onOpenFilterDrawer,
}: CategorySearchToolbarProps) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-[#D6E8F5] bg-white p-3 shadow-[0_6px_20px_-16px_rgba(11,32,56,0.16)] lg:flex-row lg:items-center lg:justify-between">
      {/* Left Side: Matching product count */}
      <p className="shrink-0 text-[13px] text-[#64748B] sm:text-[14px]">
        {totalItems === 0 ? (
          <>
            Showing <strong className="font-bold text-[#0B2038]">0</strong> products
          </>
        ) : (
          <>
            Showing{' '}
            <strong className="font-bold text-[#0B2038]">
              {rangeStart}–{rangeEnd}
            </strong>{' '}
            of <strong className="font-bold text-[#0B2038]">{totalItems}</strong> products
          </>
        )}
      </p>

      {/* Right Side: Search + Sort + Grid/List Toggle + Filter This Category */}
      <div className="flex flex-wrap items-center gap-2 sm:flex-nowrap lg:max-w-[760px] lg:flex-1 lg:justify-end">
        {/* Search Input */}
        <div className="relative w-full min-w-0 sm:min-w-[200px] sm:flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]"
            aria-hidden="true"
          />
          <input
            type="text"
            aria-label={`Search in ${categoryName}`}
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder={`Search in ${categoryName}...`}
            className={`h-[44px] w-full rounded-[10px] border border-[#D6E8F5] bg-[#F5F9FC]/70 pl-9 text-[13.5px] text-[#0B2038] placeholder:text-[#64748B] transition-all focus:border-[#007BFF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#007BFF]/20 sm:h-[42px] ${
              query ? 'pr-8' : 'pr-3'
            }`}
          />
          {query && (
            <button
              type="button"
              onClick={onClearQuery}
              aria-label="Clear category search"
              className="absolute right-2 top-1/2 inline-flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-slate-400 hover:bg-slate-200/70 hover:text-[#0B2038]"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Sort Dropdown */}
        <select
          aria-label="Sort products"
          value={sort}
          onChange={(e) => onSortChange(e.target.value as ListingSortOption)}
          className="h-[44px] min-w-0 flex-1 rounded-[10px] border border-[#D6E8F5] bg-white px-2.5 text-[12.5px] font-semibold text-[#0B2038] transition-colors focus:border-[#007BFF] focus:outline-none focus:ring-2 focus:ring-[#007BFF]/20 sm:h-[42px] sm:w-auto sm:flex-none sm:px-3 sm:text-[13px]"
        >
          <option value="featured">Sort: Featured</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
          <option value="name_asc">Name: A to Z</option>
          <option value="name_desc">Name: Z to A</option>
          <option value="newest">Newest Products</option>
        </select>

        {/* Grid / List View Segmented Toggle */}
        <div
          role="group"
          aria-label="View layout"
          className="inline-flex h-[44px] shrink-0 items-center rounded-[10px] border border-[#D6E8F5] bg-[#F5F9FC] p-1 sm:h-[42px]"
        >
          <button
            type="button"
            onClick={() => onViewModeChange('grid')}
            aria-label="Grid view"
            aria-pressed={viewMode === 'grid'}
            title="Grid View"
            className={`inline-flex h-8 w-8 items-center justify-center rounded-[7px] transition-all duration-200 ${
              viewMode === 'grid'
                ? 'bg-gradient-to-br from-[#0056D6] to-[#007BFF] text-white shadow-xs'
                : 'text-[#64748B] hover:text-[#0B2038]'
            }`}
          >
            <LayoutGrid className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onViewModeChange('list')}
            aria-label="List view"
            aria-pressed={viewMode === 'list'}
            title="List View"
            className={`inline-flex h-8 w-8 items-center justify-center rounded-[7px] transition-all duration-200 ${
              viewMode === 'list'
                ? 'bg-gradient-to-br from-[#0056D6] to-[#007BFF] text-white shadow-xs'
                : 'text-[#64748B] hover:text-[#0B2038]'
            }`}
          >
            <List className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Filter This Category Button */}
        <button
          type="button"
          onClick={onOpenFilterDrawer}
          className="inline-flex h-[44px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-[10px] bg-gradient-to-r from-[#0056D6] via-[#007BFF] to-[#0088CC] px-3 text-[13px] font-semibold text-white shadow-[0_6px_16px_-6px_rgba(0,86,214,0.6)] transition-all duration-200 hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007BFF] focus-visible:ring-offset-1 sm:h-[42px] sm:px-4 sm:text-[13.5px]"
        >
          <Filter className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="hidden sm:inline">Filter This Category</span>
          <span className="sm:hidden">Filter</span>
          {activeFilterCount > 0 && (
            <span className="inline-flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-white/25 px-1.5 text-[11px] font-bold text-white">
              {activeFilterCount}
            </span>
          )}
        </button>
      </div>
    </div>
  );
}
