import React from 'react';
import { Minus, Plus, Trash2 } from 'lucide-react';
import type { CartItem } from '@/context/CartContext';
import { formatInr } from '@/lib/currency';
import {
  hasTransparentCutout,
  resolveProductImageUrl,
} from '@/lib/transparentImageMap';

interface CheckoutProductItemProps {
  item: CartItem;
  disabled?: boolean;
  onDecrease: () => void;
  onIncrease: () => void;
  onRemove: () => void;
}

export function CheckoutProductItem({
  item,
  disabled = false,
  onDecrease,
  onIncrease,
  onRemove,
}: CheckoutProductItemProps) {
  const rawUrl = item.imageUrl || '/images/cat-domestic.webp';
  const resolvedUrl = resolveProductImageUrl(rawUrl);
  const isTransparent = hasTransparentCutout(rawUrl);
  const displaySku = item.variantSku || item.sku;

  return (
    <li className="flex items-start gap-3 py-3">
      {/* Left: Product Thumbnail with subtle 3D platform */}
      <div
        className="relative flex h-[68px] w-[74px] shrink-0 items-end justify-center overflow-hidden rounded-[10px] border border-[#CBE8FA] px-1.5 pb-2.5 sm:h-[78px] sm:w-[88px] sm:rounded-[12px]"
        style={{
          background:
            'linear-gradient(150deg, #ECF9FF 0%, #D9F3FF 58%, #C4EBFF 100%)',
        }}
      >
        {/* Subtle 3D circular podium */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-1 left-1/2 h-3.5 w-[78%] -translate-x-1/2 rounded-[50%] border border-white/90"
          style={{
            background:
              'linear-gradient(180deg, #FFFFFF 0%, #DDF3FF 68%, #9DDDFC 100%)',
            boxShadow: '0 3px 6px -2px rgba(0, 86, 214, 0.25)',
          }}
        />

        <img
          src={resolvedUrl}
          alt={item.imageAlt || item.name}
          loading="lazy"
          decoding="async"
          className={`relative z-10 max-h-[54px] max-w-full object-contain sm:max-h-[62px] ${
            isTransparent ? '' : 'rounded-[6px] bg-white p-0.5'
          }`}
        />
      </div>

      {/* Center: Name, Variant, SKU & Quantity/Delete Controls */}
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <p className="line-clamp-2 font-display text-[13.5px] font-semibold leading-snug text-[#0B2038] sm:text-[14.5px]">
              {item.name}
            </p>

            {item.variantLabel && (
              <p className="mt-0.5 truncate text-[11.5px] font-medium text-[#0056D6]">
                {item.variantLabel}
              </p>
            )}

            {displaySku && (
              <p className="mt-0.5 truncate text-[11.5px] text-[#64748B]">
                SKU: {displaySku}
              </p>
            )}
          </div>

          {/* Right: Calculated Line Total */}
          <div className="shrink-0 text-right">
            <p className="font-display text-[15px] font-bold text-[#0B2038] sm:text-[16.5px]">
              {item.unitPrice != null
                ? formatInr(item.unitPrice * item.quantity)
                : 'Confirm'}
            </p>
          </div>
        </div>

        {/* Quantity Stepper + Delete Button */}
        <div className="mt-2 flex items-center justify-between gap-2">
          <div className="inline-flex h-7 items-center overflow-hidden rounded-[8px] border border-[#D6E8F5] bg-[#F8FBFE]">
            <button
              type="button"
              onClick={onDecrease}
              disabled={disabled || item.quantity <= 1}
              aria-label={`Decrease quantity of ${item.name}`}
              className="flex h-full w-7 items-center justify-center text-[#0B2038] transition-colors hover:bg-[#EAF7FF] hover:text-[#007BFF] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Minus className="h-3.5 w-3.5" aria-hidden="true" />
            </button>

            <span
              className="min-w-[26px] select-none border-x border-[#D6E8F5] bg-white px-1.5 text-center text-[12.5px] font-semibold leading-7 text-[#0B2038]"
              aria-live="polite"
            >
              {item.quantity}
            </span>

            <button
              type="button"
              onClick={onIncrease}
              disabled={disabled || item.quantity >= 500}
              aria-label={`Increase quantity of ${item.name}`}
              className="flex h-full w-7 items-center justify-center text-[#0B2038] transition-colors hover:bg-[#EAF7FF] hover:text-[#007BFF] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <button
            type="button"
            onClick={onRemove}
            disabled={disabled}
            aria-label={`Remove ${item.name}`}
            title="Remove item"
            className="inline-flex h-7 items-center gap-1 rounded-[8px] border border-transparent px-2 text-[12px] font-medium text-[#64748B] transition-colors hover:border-[#FECACA] hover:bg-[#FEF2F2] hover:text-[#DC2626] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Remove</span>
          </button>
        </div>
      </div>
    </li>
  );
}
