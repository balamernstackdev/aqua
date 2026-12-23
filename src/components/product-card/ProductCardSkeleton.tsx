import React from 'react';

interface ProductCardSkeletonProps {
  count?: number;
  columns?: 3 | 4;
}

export function ProductCardSkeletonCard() {
  return (
    <div
      aria-hidden="true"
      className="flex h-full flex-col overflow-hidden rounded-[14px] border border-[#D6E8F5] bg-white p-3 shadow-[0_6px_18px_-14px_rgba(11,32,56,0.12)]"
    >
      <div className="h-[164px] w-full animate-pulse rounded-[12px] bg-[#EAF7FF] md:h-[192px] lg:h-[208px]" />
      <div className="mt-2.5 space-y-1.5">
        <div className="h-4 w-11/12 animate-pulse rounded bg-slate-200/80" />
        <div className="h-4 w-2/3 animate-pulse rounded bg-slate-200/80" />
      </div>
      <div className="mt-2 h-3 w-3/4 animate-pulse rounded bg-slate-100" />
      <div className="mt-auto pt-3">
        <div className="flex items-center justify-between gap-2">
          <div className="h-6 w-24 animate-pulse rounded bg-slate-200/90" />
          <div className="h-5 w-16 animate-pulse rounded-full bg-[#DCFCE7]" />
        </div>
        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
          <div className="h-[42px] animate-pulse rounded-[10px] bg-[#7DD3FC]/40" />
          <div className="h-[42px] animate-pulse rounded-[10px] bg-slate-100" />
        </div>
      </div>
    </div>
  );
}

export function ProductCardSkeleton({ count = 4, columns = 4 }: ProductCardSkeletonProps) {
  return (
    <div
      role="status"
      aria-label="Loading products"
      className={`grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 md:gap-4 ${
        columns === 4
          ? 'md:grid-cols-3 xl:grid-cols-4 xl:gap-5'
          : 'lg:grid-cols-3 lg:gap-4'
      }`}
    >
      {Array.from({ length: count }).map((_, idx) => (
        <ProductCardSkeletonCard key={idx} />
      ))}
    </div>
  );
}
