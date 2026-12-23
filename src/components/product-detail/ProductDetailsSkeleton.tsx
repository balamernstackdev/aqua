import React from 'react';

export function ProductDetailsSkeleton() {
  return (
    <div
      className="min-h-screen bg-white pb-14"
      aria-busy="true"
      aria-label="Loading product details"
    >
      {/* Compact Breadcrumb skeleton */}
      <div className="mx-auto max-w-[1440px] px-4 pt-3 md:px-5 lg:px-6 xl:px-8">
        <div className="flex h-[46px] items-center justify-between rounded-[12px] border border-[#D6E8F5] bg-white px-4">
          <div className="h-3.5 w-60 animate-pulse rounded bg-[#E2EFF9]" />
          <div className="h-[34px] w-28 animate-pulse rounded-[10px] bg-[#EAF7FF]" />
        </div>
      </div>

      <div className="mx-auto max-w-[1440px] px-4 pt-4 md:px-5 lg:px-6 xl:px-8">
        {/* Top 2-column skeleton (42% / 58%, 24px gap) */}
        <div className="grid gap-6 lg:grid-cols-[minmax(0,42fr)_minmax(0,58fr)]">
          {/* Left Gallery */}
          <div className="flex flex-col-reverse gap-3 md:flex-row">
            <div className="flex gap-2 md:w-16 md:flex-col">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="h-16 w-16 animate-pulse rounded-[10px] border border-[#D6E8F5] bg-white"
                />
              ))}
            </div>
            <div className="h-[296px] flex-1 animate-pulse rounded-[16px] border border-[#C6E8FA] bg-[#DCF3FF] md:h-[340px] lg:h-[396px]" />
          </div>

          {/* Right Info */}
          <div className="space-y-3.5">
            <div className="flex gap-2">
              <div className="h-7 w-24 animate-pulse rounded-[8px] bg-white" />
              <div className="h-7 w-32 animate-pulse rounded-[8px] bg-[#EAF7FF]" />
              <div className="h-7 w-20 animate-pulse rounded-[8px] bg-[#DCFCE7]" />
            </div>
            <div className="h-8 w-3/4 animate-pulse rounded-[8px] bg-[#DDEAF5]" />
            <div className="h-3.5 w-48 animate-pulse rounded bg-[#E2EFF9]" />
            <div className="h-9 w-44 animate-pulse rounded-[8px] bg-[#DDEAF5]" />

            <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4 lg:gap-3">
              {[0, 1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-[92px] animate-pulse rounded-[12px] border border-[#D6E8F5] bg-[#EAF7FF]/80"
                />
              ))}
            </div>

            <div className="flex flex-col gap-2.5 sm:flex-row">
              <div className="h-[46px] w-[106px] animate-pulse rounded-[10px] bg-white" />
              <div className="h-[46px] flex-1 animate-pulse rounded-[10px] bg-[#BAE6FD]" />
              <div className="h-[46px] w-36 animate-pulse rounded-[10px] bg-white" />
            </div>

            <div className="h-[60px] animate-pulse rounded-[12px] border border-[#D6E8F5] bg-white" />
          </div>
        </div>

        {/* Bottom 2-column skeleton */}
        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,34fr)_minmax(0,66fr)]">
          <div className="h-56 animate-pulse rounded-[14px] border border-[#D6E8F5] bg-[#EAF7FF]/80" />
          <div className="h-56 animate-pulse rounded-[14px] border border-[#D6E8F5] bg-white" />
        </div>
      </div>
    </div>
  );
}
