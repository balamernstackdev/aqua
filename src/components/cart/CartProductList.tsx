import React from 'react';
import { Trash2 } from 'lucide-react';
import { getCartItemKey, type CartItem } from '@/context/CartContext';
import { CartProductRow } from './CartProductRow';

interface CartProductListProps {
  items: CartItem[];
  signedIn: boolean;
  onQuantityChange: (itemKey: string, nextQty: number, item: CartItem) => void;
  onSaveItem: (itemKey: string, item: CartItem) => void;
  onRemoveItem: (itemKey: string, item: CartItem) => void;
  onRequestClearCart: () => void;
}

export function CartProductList({
  items,
  signedIn,
  onQuantityChange,
  onSaveItem,
  onRemoveItem,
  onRequestClearCart,
}: CartProductListProps) {
  return (
    <div className="min-w-0 md:rounded-[18px] md:border md:border-[#D6E8F5] md:bg-white md:p-5 md:shadow-[0_6px_24px_-14px_rgba(0,86,214,0.14)]">
      {/* Desktop Table Header */}
      <div
        aria-hidden="true"
        className="hidden grid-cols-[minmax(0,1fr)_140px_138px] items-center gap-4 border-b border-[#E3EEF7] pb-3 text-[15px] font-semibold text-[#0B2038] md:grid lg:grid-cols-[minmax(0,1fr)_150px_150px] lg:gap-5"
      >
        <span>Product</span>
        <span className="text-center">Quantity</span>
        <span className="text-right">Total</span>
      </div>

      {/* Product Rows (stacked cards on mobile, divided table rows on desktop) */}
      <div className="flex flex-col gap-3 md:block md:divide-y md:divide-[#E6F0F8]">
        {items.map((item, idx) => {
          const itemKey = getCartItemKey(item);
          return (
            <CartProductRow
              key={itemKey}
              item={item}
              index={idx}
              signedIn={signedIn}
              onQuantityChange={(nextQty) => onQuantityChange(itemKey, nextQty, item)}
              onSave={() => onSaveItem(itemKey, item)}
              onRemove={() => onRemoveItem(itemKey, item)}
            />
          );
        })}
      </div>

      {/* Clear Cart Action */}
      <div className="mt-4 flex items-center justify-start md:mt-2 md:border-t md:border-[#E6F0F8] md:pt-4">
        <button
          type="button"
          onClick={onRequestClearCart}
          className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-[13px] font-medium text-[#475569] transition-colors hover:bg-red-50 hover:text-[#DC2626] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626]"
        >
          <Trash2 className="h-4 w-4" strokeWidth={1.85} aria-hidden="true" />
          <span className="underline decoration-slate-300 underline-offset-4 hover:decoration-[#DC2626]">
            Clear Cart
          </span>
        </button>
      </div>
    </div>
  );
}
