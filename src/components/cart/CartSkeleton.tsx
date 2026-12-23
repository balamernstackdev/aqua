import React from 'react';

export function CartSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading your shopping cart"
      className="grid items-start gap-6 xl:grid-cols-[minmax(0,68fr)_minmax(0,32fr)]"
    >
      {/* Left skeleton container */}
      <div className="rounded-[18px] border border-[#D6E8F5] bg-white p-4 sm:p-5">
        <div className="hidden justify-between border-b border-[#E3EEF7] pb-3 md:flex">
          <div className="h-4 w-24 animate-pulse rounded bg-[#E6F2FA]" />
          <div className="h-4 w-20 animate-pulse rounded bg-[#E6F2FA]" />
          <div className="h-4 w-16 animate-pulse rounded bg-[#E6F2FA]" />
        </div>

        <div className="divide-y divide-[#E6F0F8]">
          {[0, 1, 2].map((k) => (
            <div key={k} className="flex items-center gap-4 py-4">
              <div className="h-[96px] w-[96px] shrink-0 animate-pulse rounded-[12px] bg-[#EAF7FF] sm:h-[124px] sm:w-[144px]" />
              <div className="min-w-0 flex-1 space-y-2.5">
                <div className="h-5 w-28 animate-pulse rounded-full bg-[#E0F2FE]" />
                <div className="h-5 w-3/4 animate-pulse rounded bg-[#E6F2FA]" />
                <div className="h-3.5 w-1/2 animate-pulse rounded bg-[#EFF6FB]" />
                <div className="h-4 w-28 animate-pulse rounded bg-[#EFF6FB]" />
              </div>
              <div className="hidden h-[42px] w-[120px] animate-pulse rounded-[10px] bg-[#EFF6FB] md:block" />
              <div className="hidden h-6 w-24 animate-pulse rounded bg-[#E6F2FA] md:block" />
            </div>
          ))}
        </div>
      </div>

      {/* Right summary skeleton */}
      <div className="space-y-4">
        <div className="overflow-hidden rounded-[18px] border border-[#D6E8F5] bg-white">
          <div className="h-12 animate-pulse bg-[#E3F5FF]" />
          <div className="space-y-3.5 p-5">
            <div className="h-4 w-full animate-pulse rounded bg-[#EFF6FB]" />
            <div className="h-4 w-full animate-pulse rounded bg-[#EFF6FB]" />
            <div className="h-4 w-full animate-pulse rounded bg-[#EFF6FB]" />
            <div className="my-3 h-px bg-[#E3EEF7]" />
            <div className="h-7 w-full animate-pulse rounded bg-[#E6F2FA]" />
            <div className="h-[50px] w-full animate-pulse rounded-[12px] bg-[#BAE6FD]" />
          </div>
        </div>
        <div className="h-[112px] animate-pulse rounded-[16px] border border-[#BEE3F8] bg-[#EAF7FF]" />
      </div>
    </div>
  );
}
