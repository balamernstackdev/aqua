import React, { useState } from 'react';
import { ChevronDown, Receipt } from 'lucide-react';
import { getCartItemKey, type CartItem } from '@/context/CartContext';
import type { AppliedCoupon, AvailableCoupon } from './types';
import { CheckoutProductItem } from './CheckoutProductItem';
import { CouponInput } from './CouponInput';
import { PaymentButton } from './PaymentButton';
import { PriceBreakdown } from './PriceBreakdown';

interface CheckoutOrderSummaryProps {
  items: CartItem[];
  totalItems: number;
  allItemsHavePrice: boolean;
  estimatedSubtotal: number | null;
  payableTotal: number | null;
  paymentMethod: 'cod' | 'razorpay';
  submitting: boolean;
  statusLabel: string;
  disabledReason?: string | null;
  couponInput: string;
  appliedCoupon: AppliedCoupon | null;
  availableCoupons: AvailableCoupon[];
  couponApplying: boolean;
  couponError: string;
  couponSuccess: string;
  onChangeCouponInput: (val: string) => void;
  onApplyCoupon: (codeOverride?: string) => void;
  onRemoveCoupon: () => void;
  onUpdateQuantity: (cartKey: string, quantity: number) => void;
  onRemoveItem: (cartKey: string) => void;
  payButtonRef?: React.RefObject<HTMLButtonElement | null>;
}

const INITIAL_VISIBLE_ITEMS = 3;

export function CheckoutOrderSummary({
  items,
  totalItems,
  allItemsHavePrice,
  estimatedSubtotal,
  payableTotal,
  paymentMethod,
  submitting,
  statusLabel,
  disabledReason,
  couponInput,
  appliedCoupon,
  availableCoupons,
  couponApplying,
  couponError,
  couponSuccess,
  onChangeCouponInput,
  onApplyCoupon,
  onRemoveCoupon,
  onUpdateQuantity,
  onRemoveItem,
  payButtonRef,
}: CheckoutOrderSummaryProps) {
  const [expanded, setExpanded] = useState(false);
  const hasOverflowItems = items.length > INITIAL_VISIBLE_ITEMS;
  const visibleItems =
    hasOverflowItems && !expanded ? items.slice(0, INITIAL_VISIBLE_ITEMS) : items;

  return (
    <aside className="min-w-0 lg:sticky lg:top-[128px]">
      <div className="chk-fade-up overflow-hidden rounded-[14px] border border-[#D6E8F5] bg-white shadow-[0_12px_32px_-20px_rgba(0,86,214,0.22)] sm:rounded-[16px]">
        {/* Header with soft cyan gradient */}
        <div
          className="flex items-center justify-between gap-2 border-b border-[#D6E8F5] px-4 py-3.5 sm:px-6 sm:py-4"
          style={{
            background:
              'linear-gradient(135deg, #F3FAFF 0%, #E4F5FF 100%)',
          }}
        >
          <div className="flex items-center gap-2.5">
            <Receipt className="h-6 w-6 shrink-0 text-[#007BFF]" strokeWidth={1.9} aria-hidden="true" />
            <h2 className="font-display text-[18px] font-bold tracking-tight text-[#0B2038] sm:text-[20px]">
              Order Summary
            </h2>
          </div>

          <span className="inline-flex shrink-0 items-center rounded-full border border-[#BAE6FD] bg-white px-2.5 py-0.5 text-[12px] font-bold text-[#0056D6]">
            {totalItems} {totalItems === 1 ? 'Item' : 'Items'}
          </span>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-6">
          {/* Product Items with Thumbnails */}
          <ul className="divide-y divide-[#E8F2FA]">
            {visibleItems.map((item) => {
              const itemKey = getCartItemKey(item);
              return (
                <CheckoutProductItem
                  key={itemKey}
                  item={item}
                  disabled={submitting}
                  onDecrease={() => onUpdateQuantity(itemKey, item.quantity - 1)}
                  onIncrease={() => onUpdateQuantity(itemKey, item.quantity + 1)}
                  onRemove={() => onRemoveItem(itemKey)}
                />
              );
            })}
          </ul>

          {hasOverflowItems && (
            <button
              type="button"
              onClick={() => setExpanded((e) => !e)}
              className="mt-1 inline-flex w-full items-center justify-center gap-1 rounded-[8px] bg-[#F5FAFE] py-2 text-[12.5px] font-semibold text-[#0056D6] transition-colors hover:bg-[#EAF7FF]"
            >
              <span>
                {expanded
                  ? 'Show fewer items'
                  : `Show all ${items.length} items (+${items.length - INITIAL_VISIBLE_ITEMS} more)`}
              </span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform ${expanded ? 'rotate-180' : ''}`}
                aria-hidden="true"
              />
            </button>
          )}

          {/* Coupon Code */}
          {allItemsHavePrice && (
            <div className="mt-3">
              <CouponInput
                couponInput={couponInput}
                appliedCoupon={appliedCoupon}
                availableCoupons={availableCoupons}
                couponApplying={couponApplying}
                couponError={couponError}
                couponSuccess={couponSuccess}
                onChangeInput={onChangeCouponInput}
                onApply={onApplyCoupon}
                onRemove={onRemoveCoupon}
              />
            </div>
          )}

          {/* Price Breakdown & Order Total */}
          <PriceBreakdown
            estimatedSubtotal={estimatedSubtotal}
            appliedCoupon={appliedCoupon}
            payableTotal={payableTotal}
          />

          {/* Primary Payment Button + Security Info */}
          <PaymentButton
            paymentMethod={paymentMethod}
            payableTotal={payableTotal}
            submitting={submitting}
            statusLabel={statusLabel}
            disabledReason={disabledReason}
            buttonRef={payButtonRef}
          />
        </div>
      </div>
    </aside>
  );
}
