import React from 'react';
import { LayoutGrid, List, Search, SlidersHorizontal, X } from 'lucide-react';
import type { ListingSortOption, ListingViewMode } from './productListingUtils';

interface ProductSearchToolbarProps {
  query: string;
  onQueryChange: (value: string) => void;
  onClearQuery: () => void;
  sort: ListingSortOption;
  onSortChange: (value: ListingSortOption) => void;
  viewMode: ListingViewMode;
  onViewModeChange: (mode: ListingViewMode) => void;
  activeFilterCount: number;
  onOpenMobileFilters: () => void;
}

export function ProductSearchToolbar({
  query,
  onQueryChange,
  onClearQuery,
  sort,
  onSortChange,
  viewMode,
  onViewModeChange,
  activeFilterCount,
  onOpenMobileFilters,
}: ProductSearchToolbarProps) {
  return (
    <div className="flex flex-col gap-2.5 rounded-[14px] border border-[#D6E8F5] bg-white p-2.5 shadow-[0_4px_16px_-12px_rgba(11,32,56,0.14)] sm:p-3 md:flex-row md:items-center">
      {/* Search Bar */}
      <div className="relative flex-1">
        <Search
          className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]"
          aria-hidden="true"
        />
        <input
          type="text"
          aria-label="Search products"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="Search by product, model or SKU"
          className={`h-[44px] w-full rounded-[10px] border border-[#D6E8F5] bg-[#F5FAFE] py-2 pl-10 text-[14px] text-[#0B2038] placeholder:text-[#64748B] transition-all focus:border-[#007BFF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#007BFF]/15 sm:h-[46px] sm:rounded-[11px] ${
            query ? 'pr-9' : 'pr-4'
          }`}
        />
        {query && (
          <button
            type="button"
            onClick={onClearQuery}
            aria-label="Clear search query"
            className="absolute right-2.5 top-1/2 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-slate-200/70 hover:text-[#0B2038]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Controls: Mobile Filter Button + Sort Dropdown + Grid/List View Toggle */}
      <div className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
        <button
          type="button"
          onClick={onOpenMobileFilters}
          className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-xl border border-[#D6E8F5] bg-white px-3 text-[13px] font-semibold text-[#0B2038] transition-colors hover:border-[#007BFF] hover:text-[#0056D6] sm:px-3.5 sm:text-sm lg:hidden"
        >
          <SlidersHorizontal className="h-4 w-4 text-[#007BFF]" aria-hidden="true" />
          <span>Filters</span>
          {activeFilterCount > 0 && (
            <span className="inline-flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-[#007BFF] px-1.5 text-[11px] font-bold text-white">
              {activeFilterCount}
            </span>
          )}
        </button>

        <select
          aria-label="Sort products"
          value={sort}
          onChange={(e) => onSortChange(e.target.value as ListingSortOption)}
          className="min-h-[44px] min-w-[116px] flex-1 rounded-xl border border-[#D6E8F5] bg-white px-2.5 py-2 text-[12.5px] font-semibold text-[#0B2038] transition-colors focus:border-[#007BFF] focus:outline-none focus:ring-2 focus:ring-[#007BFF]/20 sm:w-auto sm:flex-none sm:px-3.5 sm:text-sm"
        >
          <option value="featured">Featured</option>
          <option value="price_asc">Price: Low–High</option>
          <option value="price_desc">Price: High–Low</option>
          <option value="name_asc">Name: A–Z</option>
          <option value="name_desc">Name: Z–A</option>
          <option value="newest">Newest</option>
        </select>

        {/* Grid / List View Toggle */}
        <div
          role="group"
          aria-label="View layout"
          className="inline-flex shrink-0 items-center rounded-xl border border-[#D6E8F5] bg-[#F5F9FC] p-1"
        >
          <button
            type="button"
            onClick={() => onViewModeChange('grid')}
            aria-label="Grid view"
            aria-pressed={viewMode === 'grid'}
            title="Grid View"
            className={`inline-flex h-8 w-9 items-center justify-center rounded-lg transition-all duration-200 ${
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
            className={`inline-flex h-8 w-9 items-center justify-center rounded-lg transition-all duration-200 ${
              viewMode === 'list'
                ? 'bg-gradient-to-br from-[#0056D6] to-[#007BFF] text-white shadow-xs'
                : 'text-[#64748B] hover:text-[#0B2038]'
            }`}
          >
            <List className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
