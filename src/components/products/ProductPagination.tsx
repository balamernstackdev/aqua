import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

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

interface ProductPaginationProps {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  rangeStart: number;
  rangeEnd: number;
  onPageChange: (page: number) => void;
}

export function ProductPagination({
  currentPage,
  totalPages,
  totalItems,
  rangeStart,
  rangeEnd,
  onPageChange,
}: ProductPaginationProps) {
  if (totalItems === 0 || totalPages <= 1) {
    return null;
  }

  const pageTokens = buildPageRange(currentPage, totalPages);

  return (
    <div className="mt-5 flex flex-col items-center justify-between gap-2.5 rounded-xl border border-[#D6E8F5] bg-white px-3 py-3 shadow-[0_6px_20px_-14px_rgba(11,32,56,0.16)] sm:mt-8 sm:gap-3 sm:rounded-2xl sm:px-5 sm:py-3.5 lg:flex-row lg:gap-4">
      <p className="text-center text-[12px] text-[#64748B] sm:text-sm lg:text-left">
        Showing <strong className="font-bold text-[#0B2038]">{rangeStart}–{rangeEnd}</strong> of{' '}
        <strong className="font-bold text-[#0B2038]">{totalItems}</strong>{' '}
        <span className="hidden sm:inline">matching </span>products{' '}
        <span className="text-slate-400">
          (Page {currentPage} of {totalPages})
        </span>
      </p>

      <nav
        aria-label="Product pagination"
        className="flex max-w-full flex-nowrap items-center justify-center gap-1 sm:flex-wrap sm:gap-1.5"
      >
        <button
          type="button"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage <= 1}
          aria-label="Previous page"
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center gap-1 rounded-full border border-[#D6E8F5] bg-white text-xs font-semibold text-[#0B2038] transition-all hover:border-[#007BFF] hover:bg-[#EAF7FF] hover:text-[#0056D6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007BFF] disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:border-[#D6E8F5] disabled:hover:bg-white disabled:hover:text-[#0B2038] sm:w-auto sm:px-3.5 sm:text-sm"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">Previous</span>
        </button>

        {pageTokens.map((token, idx) =>
          token === 'ellipsis' ? (
            <span
              key={`ellipsis-${idx}`}
              aria-hidden="true"
              className="inline-flex h-9 min-w-[1.25rem] items-center justify-center px-0.5 text-xs font-medium text-slate-400 sm:min-w-[1.75rem] sm:px-1 sm:text-sm"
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
              className={`inline-flex h-9 min-w-[2.25rem] shrink-0 items-center justify-center rounded-full border px-2 text-xs font-bold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007BFF] sm:px-2.5 sm:text-sm ${
                token === currentPage
                  ? 'border-[#007BFF] bg-gradient-to-r from-[#0056D6] via-[#007BFF] to-[#0088CC] text-white shadow-[0_6px_14px_-6px_rgba(0,86,214,0.65)]'
                  : 'border-[#D6E8F5] bg-white text-[#0B2038] hover:border-[#7DD3FC] hover:bg-[#EAF7FF] hover:text-[#0056D6]'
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
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center gap-1 rounded-full border border-[#D6E8F5] bg-white text-xs font-semibold text-[#0B2038] transition-all hover:border-[#007BFF] hover:bg-[#EAF7FF] hover:text-[#0056D6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007BFF] disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:border-[#D6E8F5] disabled:hover:bg-white disabled:hover:text-[#0B2038] sm:w-auto sm:px-3.5 sm:text-sm"
        >
          <span className="hidden sm:inline">Next</span>
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </nav>
    </div>
  );
}
