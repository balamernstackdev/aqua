import React from 'react';

export function AccountSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading your account dashboard"
      className="min-h-[65vh] bg-[#F3F8FD] py-6 sm:py-8"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <div className="mb-5 flex items-center justify-between">
          <div className="h-8 w-44 animate-pulse rounded-lg bg-[#DCEAF6]" />
          <div className="h-10 w-36 animate-pulse rounded-[10px] bg-[#DCEAF6]" />
        </div>

        <div className="grid items-start gap-6 lg:grid-cols-[minmax(220px,22%)_minmax(0,78%)]">
          {/* Sidebar skeleton */}
          <div className="hidden space-y-2 rounded-[16px] border border-[#D6E8F5] bg-white p-3 lg:block">
            {[0, 1, 2, 3, 4, 5].map((k) => (
              <div key={k} className="h-11 w-full animate-pulse rounded-[10px] bg-[#EEF6FC]" />
            ))}
          </div>

          {/* Main content skeleton */}
          <div className="space-y-5">
            <div className="h-[152px] w-full animate-pulse rounded-[18px] bg-[#0B355E]/25" />
            <div className="grid grid-cols-3 gap-2 sm:gap-4">
              {[0, 1, 2].map((k) => (
                <div key={k} className="h-[92px] animate-pulse rounded-[14px] border border-[#D6E8F5] bg-white" />
              ))}
            </div>
            <div className="grid gap-5 lg:grid-cols-12">
              <div className="h-64 animate-pulse rounded-[16px] border border-[#D6E8F5] bg-white lg:col-span-7" />
              <div className="h-64 animate-pulse rounded-[16px] border border-[#D6E8F5] bg-white lg:col-span-5" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
