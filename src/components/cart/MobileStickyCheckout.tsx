import React from 'react';
import { formatInr } from '@/lib/currency';
import { CheckoutButton } from './CheckoutButton';

interface MobileStickyCheckoutProps {
  visible: boolean;
  subtotal: number | null;
  checkoutLoading: boolean;
  onCheckout: () => void;
}

export function MobileStickyCheckout({
  visible,
  subtotal,
  checkoutLoading,
  onCheckout,
}: MobileStickyCheckoutProps) {
  if (!visible) return null;

  return (
    <div
      role="region"
      aria-label="Quick checkout bar"
      className="cart-sticky-enter fixed inset-x-0 bottom-[calc(62px+env(safe-area-inset-bottom))] z-30 border-t border-[#D6E8F5] bg-white/95 px-4 py-2.5 shadow-[0_-8px_24px_rgba(11,32,56,0.1)] backdrop-blur-md md:hidden"
    >
      <div className="mx-auto flex max-w-lg items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-medium leading-tight text-[#64748B]">
            Estimated Total
          </p>
          <p className="truncate font-display text-[19px] font-bold leading-tight tabular-nums text-[#0B2038]">
            {subtotal != null ? formatInr(subtotal) : 'On enquiry'}
          </p>
        </div>

        <CheckoutButton
          onClick={onCheckout}
          loading={checkoutLoading}
          compact
          className="shrink-0"
        />
      </div>
    </div>
  );
}
