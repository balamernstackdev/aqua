import React from 'react';
import { formatInr } from '@/lib/currency';
import type { AppliedCoupon } from './types';

interface PriceBreakdownProps {
  estimatedSubtotal: number | null;
  appliedCoupon: AppliedCoupon | null;
  payableTotal: number | null;
}

export function PriceBreakdown({
  estimatedSubtotal,
  appliedCoupon,
  payableTotal,
}: PriceBreakdownProps) {
  return (
    <div className="mt-4 space-y-2 border-t border-[#E8F2FA] pt-4 text-[13.5px]">
      {estimatedSubtotal != null && (
        <div className="flex items-center justify-between text-[#475569]">
          <span>Subtotal (Incl. GST)</span>
          <span className="font-semibold text-[#0B2038]">
            {formatInr(estimatedSubtotal)}
          </span>
        </div>
      )}

      {appliedCoupon && (
        <div className="flex items-center justify-between font-semibold text-[#16A34A]">
          <span>Coupon Discount ({appliedCoupon.code})</span>
          <span>− {formatInr(appliedCoupon.discountAmount)}</span>
        </div>
      )}

      <div className="flex items-center justify-between border-t border-[#D6E8F5] pt-3">
        <span className="font-display text-[18px] font-bold text-[#0B2038] sm:text-[19px]">
          Order Total
        </span>
        <span className="font-display text-[22px] font-bold tracking-tight text-[#0B2038] sm:text-[25px]">
          {payableTotal != null ? formatInr(payableTotal) : 'Confirm on Dispatch'}
        </span>
      </div>
    </div>
  );
}
