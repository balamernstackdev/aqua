import React, { useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export const DEFAULT_PAGE_SIZE = 12;

export function parsePageParam(value: string | null): number {
  if (!value) return 1;
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
}

export interface PaginatedSlice<T> {
  pageItems: T[];
  currentPage: number;
  totalPages: number;
  totalItems: number;
  rangeStart: number;
  rangeEnd: number;
}

/**
 * Slices an array for the requested 1-based page number and clamps out-of-range pages.
 */
export function paginateItems<T>(
  items: T[],
  rawPage: number,
  pageSize: number = DEFAULT_PAGE_SIZE
): PaginatedSlice<T> {
  const totalItems = items.length;
  const safeSize = Math.max(1, pageSize);
  const totalPages = Math.max(1, Math.ceil(totalItems / safeSize));
  const currentPage = Math.min(Math.max(1, rawPage), totalPages);
  const startIndex = (currentPage - 1) * safeSize;
  const pageItems = items.slice(startIndex, startIndex + safeSize);
  const rangeStart = totalItems === 0 ? 0 : startIndex + 1;
  const rangeEnd = Math.min(startIndex + safeSize, totalItems);

  return {
    pageItems,
    currentPage,
    totalPages,
    totalItems,
    rangeStart,
    rangeEnd,
  };
}

/**
 * Syncs the active page number with a URL query parameter (?page=2).
 */
export function useUrlPage(paramName: string = 'page') {
  const [searchParams, setSearchParams] = useSearchParams();
  const rawPage = parsePageParam(searchParams.get(paramName));

  const setPage = useCallback(
    (nextPage: number, scrollToTop: boolean = true) => {
      const nextParams = new URLSearchParams(searchParams);
      if (nextPage <= 1) {
        nextParams.delete(paramName);
      } else {
        nextParams.set(paramName, String(nextPage));
      }
      setSearchParams(nextParams);
      if (scrollToTop) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [paramName, searchParams, setSearchParams]
  );

  return { rawPage, setPage };
}

function buildPageRange(currentPage: number, totalPages: number): Array<number | 'ellipsis'> {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const pages: Array<number | 'ellipsis'> = [1];
  const left = Math.max(2, currentPage - 1);
  const right = Math.min(totalPages - 1, currentPage + 1);

  if (left > 2) {
    pages.push(left === 3 ? 2 : 'ellipsis');
  }

  for (let p = left; p <= right; p += 1) {
    pages.push(p);
  }

  if (right < totalPages - 1) {
    pages.push(right === totalPages - 2 ? totalPages - 1 : 'ellipsis');
  }

  pages.push(totalPages);
  return pages;
}

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  rangeStart: number;
  rangeEnd: number;
  onPageChange: (page: number) => void;
  itemLabel?: string;
}

export function Pagination({
  currentPage,
  totalPages,
  totalItems,
  rangeStart,
  rangeEnd,
  onPageChange,
  itemLabel = 'items',
}: PaginationProps) {
  if (totalItems === 0 || totalPages <= 1) {
    return null;
  }

  const pageTokens = buildPageRange(currentPage, totalPages);

  return (
    <div className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-slate-200 pt-6 sm:flex-row">
      <p className="text-center text-xs text-slate-600 sm:text-left sm:text-sm">
        Showing <strong className="text-slate-900">{rangeStart}–{rangeEnd}</strong> of{' '}
        <strong className="text-slate-900">{totalItems}</strong> {itemLabel}{' '}
        <span className="text-slate-400">
          (Page {currentPage} of {totalPages})
        </span>
      </p>

      <nav aria-label="Pagination" className="flex max-w-full flex-wrap items-center justify-center gap-1 sm:gap-1.5">
        <button
          type="button"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage <= 1}
          aria-label="Previous page"
          className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 transition-colors hover:border-[#0369A1]/50 hover:text-[#0369A1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1] focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:border-slate-200 disabled:hover:text-slate-700 sm:h-9 sm:px-3 sm:text-sm"
        >
          <ChevronLeft className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
          <span>Prev</span>
        </button>

        {pageTokens.map((token, idx) =>
          token === 'ellipsis' ? (
            <span
              key={`ellipsis-${idx}`}
              aria-hidden="true"
              className="inline-flex h-8 min-w-[1.75rem] items-center justify-center px-0.5 text-xs font-medium text-slate-400 sm:h-9 sm:min-w-[2.25rem] sm:px-1 sm:text-sm"
            >
              …
            </span>
          ) : (
            <button
              key={token}
              type="button"
              onClick={() => onPageChange(token)}
              aria-label={`Page ${token}`}
              aria-current={token === currentPage ? 'page' : undefined}
              className={`inline-flex h-8 min-w-[2rem] items-center justify-center rounded-lg border px-2 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1] focus-visible:ring-offset-1 sm:h-9 sm:min-w-[2.25rem] sm:px-2.5 sm:text-sm ${
                token === currentPage
                  ? 'border-[#0369A1] bg-[#0369A1] text-white shadow-sm'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-[#0369A1]/50 hover:text-[#0369A1]'
              }`}
            >
              {token}
            </button>
          )
        )}

        <button
          type="button"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage >= totalPages}
          aria-label="Next page"
          className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 transition-colors hover:border-[#0369A1]/50 hover:text-[#0369A1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1] focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:border-slate-200 disabled:hover:text-slate-700 sm:h-9 sm:px-3 sm:text-sm"
        >
          <span>Next</span>
          <ChevronRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
        </button>
      </nav>
    </div>
  );
}
