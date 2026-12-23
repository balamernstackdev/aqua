import React from 'react';

export function CheckoutSkeleton() {
  return (
    <div className="min-h-screen bg-[#F5FAFE] pb-16" aria-busy="true" aria-label="Loading checkout">
      {/* Banner skeleton */}
      <div className="border-b border-[#D6E8F5] bg-white px-4 py-5 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between">
          <div className="space-y-2">
            <div className="h-3.5 w-36 animate-pulse rounded bg-[#E2EFF9]" />
            <div className="h-7 w-40 animate-pulse rounded-lg bg-[#DDEAF5]" />
          </div>
          <div className="h-9 w-32 animate-pulse rounded-[10px] bg-[#EAF7FF]" />
        </div>
      </div>

      {/* Main 2-column skeleton */}
      <div className="mx-auto max-w-[1440px] px-4 pt-5 sm:px-6 lg:px-8">
        <div className="grid gap-5 lg:grid-cols-[minmax(0,57fr)_minmax(0,43fr)] lg:gap-6">
          <div className="space-y-5">
            <div className="h-64 animate-pulse rounded-[16px] border border-[#D6E8F5] bg-white p-5" />
            <div className="h-44 animate-pulse rounded-[16px] border border-[#D6E8F5] bg-white p-5" />
          </div>
          <div className="h-[460px] animate-pulse rounded-[16px] border border-[#D6E8F5] bg-white p-5" />
        </div>
      </div>
    </div>
  );
}
