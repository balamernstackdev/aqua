import React from 'react';

interface ProductCardSkeletonProps {
  count?: number;
  columns?: 3 | 4;
  viewMode?: 'grid' | 'list';
}

export function ProductCardSkeletonCard() {
  return (
    <div
      aria-hidden="true"
      className="flex h-full flex-col overflow-hidden rounded-[12px] border border-[#D6E8F5] bg-white p-[7px] shadow-[0_4px_14px_-10px_rgba(11,32,56,0.12)] min-[360px]:p-2 lg:rounded-[15px] lg:p-3"
    >
      {/* Header row placeholder */}
      <div className="mb-1.5 flex h-[24px] items-center justify-between">
        <div className="h-[18px] w-16 animate-pulse rounded-full bg-amber-100/70" />
        <div className="h-5 w-5 animate-pulse rounded-full bg-slate-100" />
      </div>
      {/* Image placeholder */}
      <div className="h-[116px] w-full animate-pulse rounded-[10px] bg-[#E3F3FF] min-[360px]:h-[126px] min-[431px]:h-[144px] min-[601px]:h-[164px] lg:h-[204px] lg:rounded-[12px]" />
      {/* Brand + title placeholders */}
      <div className="mt-2 h-3 w-1/3 animate-pulse rounded bg-[#D9ECFF]" />
      <div className="mt-1.5 space-y-1.5">
        <div className="h-3.5 w-11/12 animate-pulse rounded bg-slate-200/80 lg:h-4" />
        <div className="h-3.5 w-2/3 animate-pulse rounded bg-slate-200/80 lg:h-4" />
      </div>
      <div className="mt-auto pt-2.5">
        <div className="h-5 w-24 animate-pulse rounded bg-slate-200/90 lg:h-6 lg:w-28" />
        <div className="mt-2.5 flex gap-1.5 lg:gap-2">
          <div className="h-[44px] flex-1 animate-pulse rounded-[10px] bg-[#7DD3FC]/40 lg:h-[42px] lg:basis-[58%]" />
          <div className="hidden h-[42px] animate-pulse rounded-[10px] bg-slate-100 lg:block lg:basis-[42%]" />
        </div>
      </div>
    </div>
  );
}

export function ProductListSkeletonCard() {
  return (
    <div
      aria-hidden="true"
      className="flex flex-col gap-3 rounded-[14px] border border-[#D6E8F5] bg-white p-3.5 sm:flex-row sm:items-center sm:gap-4"
    >
      <div className="h-36 w-full shrink-0 animate-pulse rounded-[12px] bg-[#E3F3FF] sm:h-[148px] sm:w-[168px]" />
      <div className="flex-1 space-y-2">
        <div className="h-3 w-28 animate-pulse rounded bg-[#D9ECFF]" />
        <div className="h-5 w-3/4 animate-pulse rounded bg-slate-200/80" />
        <div className="h-3 w-44 animate-pulse rounded bg-slate-100" />
      </div>
      <div className="flex shrink-0 flex-col gap-2 sm:w-[196px]">
        <div className="h-6 w-24 animate-pulse rounded bg-slate-200/90 sm:self-end" />
        <div className="h-[42px] w-full animate-pulse rounded-[10px] bg-[#7DD3FC]/40" />
        <div className="h-[40px] w-full animate-pulse rounded-[10px] bg-slate-100" />
      </div>
    </div>
  );
}

export function ProductCardSkeleton({
  count = 4,
  columns = 4,
  viewMode = 'grid',
}: ProductCardSkeletonProps) {
  if (viewMode === 'list') {
    return (
      <div role="status" aria-label="Loading products" className="space-y-3">
        {Array.from({ length: count }).map((_, idx) => (
          <ProductListSkeletonCard key={idx} />
        ))}
      </div>
    );
  }

  return (
    <div
      role="status"
      aria-label="Loading products"
      className={`grid grid-cols-2 gap-2 min-[431px]:gap-2.5 md:gap-3 ${
        columns === 4
          ? 'md:grid-cols-3 lg:grid-cols-4 lg:gap-4'
          : 'md:grid-cols-3 lg:gap-4'
      }`}
    >
      {Array.from({ length: count }).map((_, idx) => (
        <ProductCardSkeletonCard key={idx} />
      ))}
    </div>
  );
}
