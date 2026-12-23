import React from 'react';

interface ProductCardSkeletonProps {
  count?: number;
  columns?: 3 | 4;
}

export function ProductCardSkeletonCard() {
  return (
    <div
      aria-hidden="true"
      className="flex h-full flex-col overflow-hidden rounded-[12px] border border-[#D6E8F5] bg-white p-[6px] shadow-[0_4px_14px_-10px_rgba(11,32,56,0.12)] min-[360px]:p-2 md:p-2.5 lg:rounded-[14px] lg:p-3"
    >
      <div className="mb-1 flex h-[24px] items-center justify-between lg:hidden">
        <div className="h-[18px] w-14 animate-pulse rounded-full bg-amber-100/70" />
        <div className="h-5 w-5 animate-pulse rounded-full bg-slate-100" />
      </div>
      <div className="h-[108px] w-full animate-pulse rounded-[9px] bg-[#EAF7FF] min-[360px]:h-[120px] min-[431px]:h-[138px] min-[601px]:h-[152px] lg:h-[208px] lg:rounded-[12px]" />
      <div className="mt-1.5 space-y-1.5 lg:mt-2.5">
        <div className="h-3.5 w-11/12 animate-pulse rounded bg-slate-200/80 lg:h-4" />
        <div className="h-3.5 w-2/3 animate-pulse rounded bg-slate-200/80 lg:h-4" />
      </div>
      <div className="mt-1.5 h-3 w-1/2 animate-pulse rounded bg-slate-100" />
      <div className="mt-auto pt-2 lg:pt-3">
        <div className="flex flex-col gap-1 lg:flex-row lg:items-center lg:justify-between lg:gap-2">
          <div className="h-5 w-20 animate-pulse rounded bg-slate-200/90 lg:h-6 lg:w-24" />
          <div className="h-4 w-14 animate-pulse rounded-full bg-[#DCFCE7] lg:h-5 lg:w-16" />
        </div>
        <div className="mt-2 grid grid-cols-1 gap-1.5 lg:mt-3 lg:grid-cols-2 lg:gap-2">
          <div className="h-[40px] animate-pulse rounded-[9px] bg-[#7DD3FC]/40 lg:h-[42px] lg:rounded-[10px]" />
          <div className="hidden h-[42px] animate-pulse rounded-[10px] bg-slate-100 lg:block" />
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
      className={`grid grid-cols-2 gap-[6px] min-[360px]:gap-2 min-[431px]:gap-2.5 md:gap-3 ${
        columns === 4
          ? 'md:grid-cols-3 lg:grid-cols-4 lg:gap-4 xl:gap-5'
          : 'md:grid-cols-3 lg:gap-4'
      }`}
    >
      {Array.from({ length: count }).map((_, idx) => (
        <ProductCardSkeletonCard key={idx} />
      ))}
    </div>
  );
}
