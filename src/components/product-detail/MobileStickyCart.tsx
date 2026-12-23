import React from 'react';
import { Check, Loader2, ShoppingCart } from 'lucide-react';
import { formatInr } from '@/lib/currency';

interface MobileStickyCartProps {
  price: number | null;
  isUnavailable: boolean;
  cartState: 'idle' | 'adding' | 'added';
  onAddToCart: () => void;
}

export function MobileStickyCart({
  price,
  isUnavailable,
  cartState,
  onAddToCart,
}: MobileStickyCartProps) {
  return (
    <div
      className="fixed inset-x-0 bottom-[calc(58px+env(safe-area-inset-bottom))] z-30 border-t border-[#D6E8F5] bg-white/95 px-4 py-2 shadow-[0_-6px_20px_rgba(11,32,56,0.1)] backdrop-blur-md lg:hidden"
      role="region"
      aria-label="Quick purchase bar"
    >
      <div className="mx-auto flex max-w-lg items-center justify-between gap-3">
        <div className="min-w-0">
          {price != null ? (
            <>
              <p className="font-display text-[18px] font-bold leading-tight text-[#0B2038]">
                {formatInr(price)}
              </p>
              <p className="text-[11px] font-semibold text-[#16A34A]">Inclusive of GST</p>
            </>
          ) : (
            <p className="font-display text-[13px] font-semibold text-[#0056D6]">Price on Enquiry</p>
          )}
        </div>

        <button
          type="button"
          onClick={onAddToCart}
          disabled={isUnavailable || cartState === 'adding'}
          className={`inline-flex h-[44px] min-h-[44px] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-[10px] px-4 text-[14px] font-semibold text-white transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007BFF] ${
            isUnavailable
              ? 'cursor-not-allowed bg-slate-300 text-slate-600'
              : cartState === 'added'
                ? 'bg-[#16A34A] shadow-[0_6px_14px_-6px_rgba(22,163,74,0.6)]'
                : 'bg-gradient-to-r from-[#007BFF] to-[#0056D6] shadow-[0_6px_16px_-6px_rgba(0,86,214,0.58)]'
          }`}
        >
          {cartState === 'adding' ? (
            <Loader2 className="h-[18px] w-[18px] animate-spin" aria-hidden="true" />
          ) : cartState === 'added' ? (
            <Check className="h-[18px] w-[18px]" aria-hidden="true" />
          ) : (
            <ShoppingCart className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
          )}
          <span>
            {isUnavailable
              ? 'Unavailable'
              : cartState === 'adding'
                ? 'Adding...'
                : cartState === 'added'
                  ? 'Added!'
                  : 'Add to Cart'}
          </span>
        </button>
      </div>
    </div>
  );
}
