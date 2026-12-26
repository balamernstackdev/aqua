import React from 'react';
import { formatInr } from '@/lib/currency';

interface ProductPriceProps {
  price: number | null;
}

export function ProductPrice({ price }: ProductPriceProps) {
  return (
    <div
      className="pdp-fade-up mt-3.5 flex flex-wrap items-baseline gap-x-3 gap-y-0.5"
      style={{ animationDelay: '80ms' }}
    >
      {price != null ? (
        <>
          <span className="font-display text-[26px] font-bold leading-[1.15] tracking-tight text-[#0B2038] sm:text-[30px] lg:text-[32px]">
            {formatInr(price)}
          </span>
          <span className="text-[12.5px] font-semibold text-[#16A34A] sm:text-[13px]">
            Inclusive of GST
          </span>
        </>
      ) : (
        <>
          <span className="font-display text-[22px] font-bold tracking-tight text-[#0B2038] sm:text-[24px]">
            Price on Enquiry
          </span>
          <span className="text-[12.5px] font-medium text-[#64748B]">
            Confirmed on enquiry or checkout
          </span>
        </>
      )}
    </div>
  );
}
