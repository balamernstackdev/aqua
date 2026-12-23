import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import type { CartItem } from '@/context/CartContext';
import { formatInr } from '@/lib/currency';
import { CartItemActions } from './CartItemActions';
import { CartProductShowcase } from './CartProductShowcase';
import { CartQuantitySelector } from './CartQuantitySelector';

interface CartProductRowProps {
  item: CartItem;
  index: number;
  signedIn: boolean;
  onQuantityChange: (nextQty: number) => void;
  onSave: () => void;
  onRemove: () => void;
}

export function CartProductRow({
  item,
  index,
  signedIn,
  onQuantityChange,
  onSave,
  onRemove,
}: CartProductRowProps) {
  const [removing, setRemoving] = useState(false);

  const linePrice = item.unitPrice != null ? item.unitPrice * item.quantity : null;
  const displaySku = item.variantSku || item.sku;
  const productUrl = `/products/${item.slug}`;

  const triggerRemove = () => {
    if (removing) return;
    setRemoving(true);
    window.setTimeout(() => {
      onRemove();
    }, 220);
  };

  const handleQtyChange = (nextQty: number) => {
    if (nextQty <= 0) {
      triggerRemove();
      return;
    }
    onQuantityChange(nextQty);
  };

  return (
    <article
      style={{ animationDelay: `${Math.min(index, 6) * 55}ms` }}
      className={`cart-row-enter transition-all duration-200 ${
        removing
          ? 'pointer-events-none -translate-x-2 scale-[0.985] opacity-0'
          : 'opacity-100'
      }`}
    >
      {/* Desktop / Tablet Row (>= 768px): Aligned 3-column grid */}
      <div className="hidden grid-cols-[minmax(0,1fr)_140px_138px] items-center gap-4 py-4 md:grid lg:grid-cols-[minmax(0,1fr)_150px_150px] lg:gap-5">
        {/* LEFT: Product showcase + details + actions */}
        <div className="flex min-w-0 items-center gap-[18px]">
          <CartProductShowcase
            to={productUrl}
            src={item.imageUrl}
            alt={item.imageAlt}
            index={index}
          />

          <div className="flex min-w-0 flex-1 flex-col justify-center gap-1">
            <span className="inline-flex w-fit items-center rounded-full bg-[#E0F2FE] px-2.5 py-[3px] text-[11px] font-semibold leading-snug text-[#0077CC] sm:text-[12px]">
              {item.categoryName}
            </span>

            <Link
              to={productUrl}
              className="mt-0.5 font-display text-[15.5px] font-bold leading-[1.38] text-[#0B2038] transition-colors hover:text-[#007BFF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007BFF] lg:text-[16.5px]"
            >
              {item.name}
            </Link>

            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[12px] text-[#64748B] lg:text-[12.5px]">
              <span>
                Brand: <span className="font-medium text-[#334155]">{item.brandName}</span>
              </span>
              {displaySku && (
                <>
                  <span aria-hidden="true" className="text-slate-300">
                    •
                  </span>
                  <span>
                    SKU: <span className="font-medium text-[#334155]">{displaySku}</span>
                  </span>
                </>
              )}
              {item.variantLabel && (
                <span className="rounded-md bg-[#F0F7FC] px-1.5 py-0.5 text-[11px] font-semibold text-[#0056D6]">
                  {item.variantLabel}
                </span>
              )}
            </div>

            <div className="mt-1">
              <CartItemActions
                productName={item.name}
                signedIn={signedIn}
                disabled={removing}
                onSave={onSave}
                onRemove={triggerRemove}
              />
            </div>
          </div>
        </div>

        {/* CENTER: Quantity selector */}
        <div className="flex justify-center">
          <CartQuantitySelector
            productName={item.name}
            quantity={item.quantity}
            disabled={removing}
            onChange={handleQtyChange}
          />
        </div>

        {/* RIGHT: Line total */}
        <div className="text-right">
          <p
            key={`${item.quantity}-${linePrice}`}
            className="cart-price-pop font-display text-[19px] font-bold tabular-nums text-[#0B2038] lg:text-[20px]"
          >
            {linePrice != null ? formatInr(linePrice) : 'On enquiry'}
          </p>
          {item.unitPrice != null && item.quantity > 1 && (
            <p className="mt-0.5 text-[11.5px] text-[#64748B]">
              {formatInr(item.unitPrice)} each
            </p>
          )}
        </div>
      </div>

      {/* Mobile Card (< 768px): Compact card without table scrolling */}
      <div className="rounded-[12px] border border-[#D6E8F5] bg-white p-3 shadow-[0_2px_10px_-6px_rgba(11,32,56,0.1)] md:hidden">
        <div className="flex items-start gap-3">
          <CartProductShowcase
            to={productUrl}
            src={item.imageUrl}
            alt={item.imageAlt}
            index={index}
          />

          <div className="min-w-0 flex-1">
            <span className="inline-flex w-fit items-center rounded-full bg-[#E0F2FE] px-2 py-[2px] text-[10.5px] font-semibold text-[#0077CC]">
              {item.categoryName}
            </span>

            <Link
              to={productUrl}
              className="mt-1 line-clamp-2 block font-display text-[13.5px] font-bold leading-snug text-[#0B2038] hover:text-[#007BFF]"
            >
              {item.name}
            </Link>

            <p className="mt-0.5 text-[11px] leading-relaxed text-[#64748B]">
              {item.brandName}
              {displaySku ? ` • SKU: ${displaySku}` : ''}
            </p>

            {item.variantLabel && (
              <p className="mt-1 inline-flex rounded bg-[#F0F7FC] px-1.5 py-0.5 text-[10.5px] font-semibold text-[#0056D6]">
                {item.variantLabel}
              </p>
            )}

            <div className="mt-1.5 flex flex-wrap items-baseline gap-1.5">
              <p
                key={`m-${item.quantity}-${linePrice}`}
                className="cart-price-pop font-display text-[17px] font-bold tabular-nums text-[#0B2038]"
              >
                {linePrice != null ? formatInr(linePrice) : 'On enquiry'}
              </p>
              {item.unitPrice != null && item.quantity > 1 && (
                <span className="text-[11px] text-[#64748B]">
                  ({formatInr(item.unitPrice)} ea)
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2.5 border-t border-[#EAF3FA] pt-2.5">
          <CartQuantitySelector
            productName={item.name}
            quantity={item.quantity}
            disabled={removing}
            onChange={handleQtyChange}
          />
          <CartItemActions
            productName={item.name}
            signedIn={signedIn}
            disabled={removing}
            onSave={onSave}
            onRemove={triggerRemove}
          />
        </div>
      </div>
    </article>
  );
}
