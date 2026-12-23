import React from 'react';
import type { CartItem } from '@/context/CartContext';
import { formatInr } from '@/lib/currency';
import {
  hasTransparentCutout,
  resolveProductImageUrl,
} from '@/lib/transparentImageMap';

interface CheckoutProductItemProps {
  item: CartItem;
}

export function CheckoutProductItem({ item }: CheckoutProductItemProps) {
  const rawUrl = item.imageUrl || '/images/cat-domestic.webp';
  const resolvedUrl = resolveProductImageUrl(rawUrl);
  const isTransparent = hasTransparentCutout(rawUrl);
  const displaySku = item.variantSku || item.sku;

  return (
    <li className="flex items-center gap-3 py-3">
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

      {/* Center: Name, Variant, Qty & SKU */}
      <div className="min-w-0 flex-1">
        <p className="line-clamp-2 font-display text-[13.5px] font-semibold leading-snug text-[#0B2038] sm:text-[14.5px]">
          {item.name}
        </p>

        {item.variantLabel && (
          <p className="mt-0.5 truncate text-[11.5px] font-medium text-[#0056D6]">
            {item.variantLabel}
          </p>
        )}

        <p className="mt-1 flex flex-wrap items-center gap-x-2 text-[12px] text-[#64748B]">
          <span>
            Qty: <strong className="font-semibold text-[#334155]">{item.quantity}</strong>
          </span>
          {displaySku && (
            <>
              <span className="text-[#CBD5E1]" aria-hidden="true">
                •
              </span>
              <span className="truncate">SKU: {displaySku}</span>
            </>
          )}
        </p>
      </div>

      {/* Right: Calculated Line Total */}
      <div className="shrink-0 text-right">
        <p className="font-display text-[15px] font-bold text-[#0B2038] sm:text-[16.5px]">
          {item.unitPrice != null
            ? formatInr(item.unitPrice * item.quantity)
            : 'Confirm'}
        </p>
      </div>
    </li>
  );
}
