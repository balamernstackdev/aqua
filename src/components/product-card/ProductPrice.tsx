import React from 'react';
import { formatInr } from '@/lib/currency';

interface ProductPriceProps {
  unitPrice?: number | null;
  effectivePrice: number | null;
}

export function ProductPrice({
  unitPrice,
  effectivePrice,
}: ProductPriceProps) {
  return (
    <div className="mt-1.5 flex flex-wrap items-baseline gap-x-1 gap-y-0 lg:mt-2.5">
      {effectivePrice != null ? (
        <>
          <span className="font-display text-[16px] font-bold leading-[1.15] tracking-tight text-[#0B2038] min-[360px]:text-[17px] min-[431px]:text-[18px] md:text-[19px] lg:text-[22px]">
            {unitPrice != null
              ? formatInr(unitPrice)
              : `From ${formatInr(effectivePrice)}`}
          </span>
          <span className="text-[10px] font-normal text-[#64748B] lg:text-[11.5px]">
            (Incl. GST)
          </span>
        </>
      ) : (
        <span className="text-[12px] font-semibold text-[#0056D6] lg:text-[13px]">
          Price on Enquiry
        </span>
      )}
    </div>
  );
}
