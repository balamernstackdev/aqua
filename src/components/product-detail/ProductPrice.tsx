import React from 'react';
import { formatInr } from '@/lib/currency';

interface ProductPriceProps {
  price: number | null;
}

export function ProductPrice({ price }: ProductPriceProps) {
  return (
    <div
      className="pdp-fade-up mt-3 flex flex-wrap items-baseline gap-2 border-b border-[#E2EFF9] pb-3.5"
      style={{ animationDelay: '80ms' }}
    >
      {price != null ? (
        <>
          <span className="pdp-price font-display tracking-tight text-[#0B2038]">
            {formatInr(price)}
          </span>
          <span className="pdp-label font-semibold text-[#16A34A]">
            (Inclusive of GST)
          </span>
        </>
      ) : (
        <>
          <span className="pdp-section-heading font-display tracking-tight text-[#0B2038]">
            Price on Enquiry
          </span>
          <span className="pdp-label font-medium text-[#64748B]">
            (Confirmed on enquiry or checkout)
          </span>
        </>
      )}
    </div>
  );
}
