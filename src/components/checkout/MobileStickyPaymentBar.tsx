import React from 'react';
import { ArrowRight, Loader2 } from 'lucide-react';
import { formatInr } from '@/lib/currency';

interface MobileStickyPaymentBarProps {
  visible: boolean;
  paymentMethod: 'cod' | 'razorpay';
  payableTotal: number | null;
  submitting: boolean;
  disabled: boolean;
}

export function MobileStickyPaymentBar({
  visible,
  paymentMethod,
  payableTotal,
  submitting,
  disabled,
}: MobileStickyPaymentBarProps) {
  if (!visible) return null;

  return (
    <div
      role="region"
      aria-label="Quick checkout payment bar"
      className="fixed inset-x-0 bottom-[calc(58px+env(safe-area-inset-bottom))] z-30 border-t border-[#D6E8F5] bg-white/98 px-4 py-2.5 shadow-[0_-8px_24px_rgba(11,32,56,0.12)] lg:hidden"
    >
      <div className="mx-auto flex h-[48px] max-w-lg items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
            Order Total
          </p>
          <p className="truncate font-display text-[18px] font-bold leading-tight text-[#0B2038]">
            {payableTotal != null ? formatInr(payableTotal) : 'Confirm'}
          </p>
        </div>

        <button
          type="submit"
          form="checkout-main-form"
          disabled={disabled || submitting}
          className="inline-flex h-[44px] min-w-[148px] shrink-0 items-center justify-center gap-1.5 rounded-[10px] bg-gradient-to-r from-[#007BFF] to-[#0056D6] px-5 font-display text-[14.5px] font-bold text-white shadow-[0_8px_18px_-6px_rgba(0,86,214,0.6)] transition-all active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-55"
        >
          {submitting ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <>
              <span>{paymentMethod === 'razorpay' ? 'Pay Now' : 'Place Order'}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </>
          )}
        </button>
      </div>
    </div>
  );
}
