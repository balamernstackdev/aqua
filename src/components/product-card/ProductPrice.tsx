import React from 'react';
import { formatInr } from '@/lib/currency';
import { ProductAvailability } from './ProductAvailability';

interface ProductPriceProps {
  unitPrice?: number | null;
  effectivePrice: number | null;
  availabilityStatus: string;
}

export function ProductPrice({
  unitPrice,
  effectivePrice,
  availabilityStatus,
}: ProductPriceProps) {
  return (
    <div className="mt-1.5 flex flex-col items-start gap-1 lg:mt-2.5 lg:flex-row lg:flex-wrap lg:items-center lg:justify-between lg:gap-x-2 lg:gap-y-1.5">
      <div className="flex flex-wrap items-baseline gap-x-1 gap-y-0">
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

      <ProductAvailability status={availabilityStatus} />
    </div>
  );
}
