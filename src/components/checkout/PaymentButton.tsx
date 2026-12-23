import React from 'react';
import { ArrowRight, Banknote, Loader2, Lock } from 'lucide-react';
import { formatInr } from '@/lib/currency';

interface PaymentButtonProps {
  paymentMethod: 'cod' | 'razorpay';
  payableTotal: number | null;
  submitting: boolean;
  statusLabel: string;
  disabledReason?: string | null;
  buttonRef?: React.RefObject<HTMLButtonElement | null>;
}

export function PaymentButton({
  paymentMethod,
  payableTotal,
  submitting,
  statusLabel,
  disabledReason,
  buttonRef,
}: PaymentButtonProps) {
  const isDisabled = submitting || Boolean(disabledReason);

  const label = submitting
    ? statusLabel || 'Processing...'
    : paymentMethod === 'razorpay'
      ? payableTotal != null
        ? `Pay ${formatInr(payableTotal)}`
        : 'Pay Online'
      : 'Place Order';

  return (
    <div className="mt-5">
      <button
        ref={buttonRef}
        type="submit"
        disabled={isDisabled}
        className="group inline-flex h-[50px] w-full items-center justify-center gap-2 rounded-[12px] bg-gradient-to-r from-[#007BFF] via-[#0066E6] to-[#0056D6] bg-[length:160%_100%] bg-left px-6 font-display text-[16.5px] font-bold text-white shadow-[0_12px_26px_-8px_rgba(0,86,214,0.6)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-right hover:shadow-[0_16px_30px_-8px_rgba(0,123,255,0.65)] active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-55 disabled:hover:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007BFF] focus-visible:ring-offset-2 sm:h-[52px] sm:text-[17.5px]"
      >
        {submitting ? (
          <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
        ) : null}
        <span>{label}</span>
        {!submitting && (
          <ArrowRight
            className="h-5 w-5 transition-transform duration-200 group-hover:translate-x-1"
            aria-hidden="true"
          />
        )}
      </button>

      {disabledReason && !submitting && (
        <p className="mt-2 text-center text-[12px] font-medium text-[#64748B]">
          {disabledReason}
        </p>
      )}

      {/* Payment Security Information */}
      <div className="mt-3 flex items-center justify-center gap-1.5 text-[12.5px] font-medium text-[#475569]">
        {paymentMethod === 'razorpay' ? (
          <>
            <Lock className="h-4 w-4 shrink-0 text-[#007BFF]" aria-hidden="true" />
            <span>Secure payment via Razorpay</span>
          </>
        ) : (
          <>
            <Banknote className="h-4 w-4 shrink-0 text-[#16A34A]" aria-hidden="true" />
            <span>Pay when your order arrives</span>
          </>
        )}
      </div>
    </div>
  );
}
