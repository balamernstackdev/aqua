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
    <div className="mt-2.5 flex flex-wrap items-center justify-between gap-x-2 gap-y-1.5">
      <div className="flex flex-wrap items-baseline gap-1">
        {effectivePrice != null ? (
          <>
            <span className="pc-price font-display tracking-tight text-[#0B2038]">
              {unitPrice != null
                ? formatInr(unitPrice)
                : `From ${formatInr(effectivePrice)}`}
            </span>
            <span className="text-[11px] font-normal text-[#64748B] sm:text-[11.5px]">
              (Incl. GST)
            </span>
          </>
        ) : (
          <span className="text-[13px] font-semibold text-[#0056D6]">
            Price on Enquiry
          </span>
        )}
      </div>

      <ProductAvailability status={availabilityStatus} />
    </div>
  );
}
