import React from 'react';
import { ReceiptText } from 'lucide-react';
import { formatInr } from '@/lib/currency';
import { CheckoutButton } from './CheckoutButton';
import { PaymentInformation } from './PaymentInformation';

interface OrderSummaryProps {
  totalItems: number;
  subtotal: number | null;
  checkoutLoading: boolean;
  onCheckout: () => void;
  checkoutAnchorRef?: React.RefObject<HTMLDivElement | null>;
}

export function OrderSummary({
  totalItems,
  subtotal,
  checkoutLoading,
  onCheckout,
  checkoutAnchorRef,
}: OrderSummaryProps) {
  return (
    <section
      aria-labelledby="order-summary-heading"
      className="overflow-hidden rounded-[18px] border border-[#CFE4F5] bg-white shadow-[0_8px_28px_-16px_rgba(0,86,214,0.18)]"
    >
      {/* Light Cyan Gradient Header */}
      <div
        className="flex items-center gap-2.5 border-b border-[#D6E8F5] px-5 py-3.5"
        style={{
          background:
            'linear-gradient(100deg, #E3F5FF 0%, #D9F3FF 55%, #EAF8FF 100%)',
        }}
      >
        <ReceiptText
          className="h-5 w-5 shrink-0 text-[#0B2038]"
          strokeWidth={2}
          aria-hidden="true"
        />
        <h2
          id="order-summary-heading"
          className="font-display text-[19px] font-bold tracking-tight text-[#0B2038] sm:text-[20px]"
        >
          Order Summary
        </h2>
      </div>

      {/* Body */}
      <div className="p-5">
        <dl className="space-y-3 text-[14.5px]">
          <div className="flex items-center justify-between gap-3">
            <dt className="text-[#475569]">Items</dt>
            <dd
              key={`items-${totalItems}`}
              className="cart-price-pop font-display text-[15.5px] font-semibold tabular-nums text-[#0B2038]"
            >
              {totalItems}
            </dd>
          </div>

          <div className="flex items-center justify-between gap-3">
            <dt className="text-[#475569]">Subtotal</dt>
            <dd
              key={`sub-${subtotal}`}
              className="cart-price-pop font-display text-[15.5px] font-semibold tabular-nums text-[#0B2038]"
            >
              {subtotal != null ? formatInr(subtotal) : 'Confirmed on enquiry'}
            </dd>
          </div>

          <div className="flex items-center justify-between gap-3">
            <dt className="text-[#475569]">Delivery</dt>
            <dd className="text-right text-[13.5px] text-[#64748B]">
              Calculated at checkout
            </dd>
          </div>
        </dl>

        <div className="my-4 h-px bg-[#E3EEF7]" aria-hidden="true" />

        <div className="flex items-baseline justify-between gap-3">
          <span className="font-display text-[16px] font-bold text-[#0B2038] sm:text-[17px]">
            Estimated Total
          </span>
          <span
            key={`tot-${subtotal}`}
            className="cart-price-pop font-display text-[23px] font-bold tracking-tight tabular-nums text-[#0B2038] sm:text-[25px]"
          >
            {subtotal != null ? formatInr(subtotal) : 'On enquiry'}
          </span>
        </div>

        <p className="mt-1 text-right text-[11.5px] text-[#64748B]">
          Applicable taxes included in listed product prices
        </p>

        <div ref={checkoutAnchorRef} className="mt-4">
          <CheckoutButton onClick={onCheckout} loading={checkoutLoading} />
        </div>

        <PaymentInformation />
      </div>
    </section>
  );
}
