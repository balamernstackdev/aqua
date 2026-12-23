import React from 'react';
import { CheckCircle2, Loader2, Tag, X } from 'lucide-react';
import { formatInr } from '@/lib/currency';
import type { AppliedCoupon, AvailableCoupon } from './types';

interface CouponInputProps {
  couponInput: string;
  appliedCoupon: AppliedCoupon | null;
  availableCoupons: AvailableCoupon[];
  couponApplying: boolean;
  couponError: string;
  couponSuccess: string;
  onChangeInput: (val: string) => void;
  onApply: (codeOverride?: string) => void;
  onRemove: () => void;
}

export function CouponInput({
  couponInput,
  appliedCoupon,
  availableCoupons,
  couponApplying,
  couponError,
  couponSuccess,
  onChangeInput,
  onApply,
  onRemove,
}: CouponInputProps) {
  return (
    <div className="space-y-2 border-t border-[#E8F2FA] pt-4">
      {appliedCoupon ? (
        <div className="chk-fade-up flex items-center justify-between gap-2 rounded-[10px] border border-[#16A34A]/30 bg-[#DCFCE7]/65 px-3 py-2.5 text-[12.5px]">
          <div className="flex min-w-0 items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#16A34A]" aria-hidden="true" />
            <div className="min-w-0">
              <p className="truncate font-mono font-bold text-[#15803D]">
                {appliedCoupon.code} applied
              </p>
              <p className="text-[11.5px] font-medium text-[#15803D]">
                You saved {formatInr(appliedCoupon.discountAmount)}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onRemove}
            aria-label="Remove coupon"
            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-[8px] text-[#15803D] transition-colors hover:bg-[#16A34A]/15"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      ) : (
        <div className="flex items-center gap-2">
          <div className="relative min-w-0 flex-1">
            <Tag
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#007BFF]"
              aria-hidden="true"
            />
            <label htmlFor="chk-coupon" className="sr-only">
              Coupon code
            </label>
            <input
              id="chk-coupon"
              type="text"
              value={couponInput}
              onChange={(e) => onChangeInput(e.target.value.toUpperCase())}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  if (couponInput.trim() && !couponApplying) onApply();
                }
              }}
              placeholder="Enter coupon code"
              className="h-[42px] w-full rounded-[10px] border border-[#CBD5E1] bg-white pl-9 pr-3 text-base uppercase text-[#0B2038] placeholder:normal-case placeholder:text-[#94A3B8] transition-all focus:border-[#007BFF] focus:outline-none focus:ring-2 focus:ring-[#007BFF]/20 sm:h-[44px] sm:text-[14px]"
            />
          </div>

          <button
            type="button"
            disabled={couponApplying || !couponInput.trim()}
            onClick={() => onApply()}
            className="inline-flex h-[42px] shrink-0 items-center justify-center gap-1.5 rounded-[10px] border border-[#007BFF] bg-white px-4 text-[14px] font-semibold text-[#0056D6] transition-all hover:bg-[#EAF7FF] disabled:cursor-not-allowed disabled:opacity-50 sm:h-[44px]"
          >
            {couponApplying ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <span>Apply</span>
            )}
          </button>
        </div>
      )}

      {couponError && (
        <p role="alert" className="text-[12px] font-medium text-[#DC2626]">
          {couponError}
        </p>
      )}
      {couponSuccess && !couponError && !appliedCoupon && (
        <p role="status" className="text-[12px] font-medium text-[#16A34A]">
          {couponSuccess}
        </p>
      )}

      {/* Available Quick-Apply Coupons */}
      {!appliedCoupon && availableCoupons.length > 0 && (
        <div className="pt-0.5">
          <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
            Available Offers
          </p>
          <div className="flex flex-wrap gap-1.5">
            {availableCoupons.slice(0, 4).map((c) => (
              <button
                key={c.code}
                type="button"
                disabled={couponApplying}
                onClick={() => {
                  onChangeInput(c.code);
                  onApply(c.code);
                }}
                title={
                  c.description ||
                  (c.productName
                    ? `Valid on ${c.productName}`
                    : c.categoryName
                      ? `Valid on ${c.categoryName}`
                      : undefined)
                }
                className="inline-flex items-center gap-1 rounded-full border border-dashed border-[#007BFF]/50 bg-[#F2FAFF] px-2.5 py-1 text-[11px] font-bold text-[#0056D6] transition-colors hover:bg-[#E0F2FE] disabled:opacity-50"
              >
                <span className="font-mono">{c.code}</span>
                <span className="font-medium text-[#475569]">
                  {c.discountType === 'percentage'
                    ? `${c.discountValue}% off`
                    : `₹${c.discountValue} off`}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
