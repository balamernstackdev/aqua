import React from 'react';

export function ProductDetailsSkeleton() {
  return (
    <div
      className="min-h-screen bg-white pb-14"
      aria-busy="true"
      aria-label="Loading product details"
    >
      {/* Breadcrumb bar skeleton */}
      <div className="border-b border-[#E6F0F8] bg-white">
        <div className="mx-auto flex h-[48px] max-w-[1440px] items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="h-3.5 w-56 animate-pulse rounded bg-[#E6F0F8]" />
          <div className="h-[34px] w-32 animate-pulse rounded-full bg-[#F0F7FE]" />
        </div>
      </div>

      <div className="mx-auto max-w-[1440px] px-4 pt-5 sm:px-6 lg:px-8">
        {/* Top 2-column skeleton (45.5% / 54.5%) */}
        <div className="grid gap-6 lg:grid-cols-[minmax(0,45.5fr)_minmax(0,54.5fr)] lg:gap-8">
          <div className="h-[275px] w-full animate-pulse rounded-[20px] bg-[#D8F0FF] sm:h-[360px] lg:h-[440px]" />

          <div className="space-y-3.5">
            <div className="flex items-center gap-3">
              <div className="h-6 w-20 animate-pulse rounded bg-[#E6F0F8]" />
              <div className="h-7 w-40 animate-pulse rounded-full bg-[#EAF4FF]" />
            </div>
            <div className="h-8 w-4/5 animate-pulse rounded-[8px] bg-[#DCEAF5]" />
            <div className="h-3.5 w-56 animate-pulse rounded bg-[#E6F0F8]" />
            <div className="h-9 w-48 animate-pulse rounded-[8px] bg-[#DCEAF5]" />
            <div className="h-[52px] w-full animate-pulse rounded-[12px] bg-[#EFF7FE]" />

            <div className="mt-4 grid grid-cols-2 gap-3 border-y border-[#E6F0F8] py-3">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="h-[54px] animate-pulse rounded bg-[#F5FAFF]" />
              ))}
            </div>

            <div className="flex gap-3 pt-1">
              <div className="h-[48px] w-[116px] animate-pulse rounded-[10px] bg-[#F0F7FE]" />
              <div className="h-[48px] flex-1 animate-pulse rounded-[11px] bg-[#BAE6FD]" />
              <div className="hidden h-[48px] w-[158px] animate-pulse rounded-[11px] bg-[#F0F7FE] sm:block" />
            </div>
          </div>
        </div>

        {/* Full-width service strip skeleton */}
        <div className="mt-7 h-[60px] w-full animate-pulse rounded-[12px] bg-[#EFF7FE]" />

        {/* Underline tabs skeleton */}
        <div className="mt-6 flex gap-8 border-b border-[#E2EFF7] pb-3">
          <div className="h-5 w-20 animate-pulse rounded bg-[#E6F0F8]" />
          <div className="h-5 w-44 animate-pulse rounded bg-[#E6F0F8]" />
          <div className="h-5 w-40 animate-pulse rounded bg-[#E6F0F8]" />
        </div>
      </div>
    </div>
  );
}
