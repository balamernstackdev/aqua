import React from 'react';
import { Minus, Plus } from 'lucide-react';

interface CartQuantitySelectorProps {
  productName: string;
  quantity: number;
  min?: number;
  max?: number;
  disabled?: boolean;
  onChange: (nextQuantity: number) => void;
}

export function CartQuantitySelector({
  productName,
  quantity,
  min = 1,
  max = 500,
  disabled = false,
  onChange,
}: CartQuantitySelectorProps) {
  const canDecrement = !disabled && quantity > 0;
  const canIncrement = !disabled && quantity < max;

  return (
    <div
      role="group"
      aria-label={`Quantity for ${productName}`}
      className={`inline-flex h-[40px] w-[112px] shrink-0 items-center justify-between rounded-[10px] border border-[#CFE3F2] bg-white px-1 shadow-[0_1px_3px_rgba(11,32,56,0.04)] sm:h-[42px] sm:w-[120px] ${
        disabled ? 'opacity-60' : ''
      }`}
    >
      <button
        type="button"
        onClick={() => canDecrement && onChange(quantity - 1)}
        disabled={!canDecrement}
        aria-label={
          quantity <= min
            ? `Remove ${productName} from cart`
            : `Decrease quantity of ${productName}`
        }
        className="inline-flex h-8 w-8 items-center justify-center rounded-[8px] text-[#0B2038] transition-all duration-150 hover:bg-[#EAF7FF] hover:text-[#007BFF] active:scale-90 disabled:cursor-not-allowed disabled:opacity-35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007BFF]"
      >
        <Minus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
      </button>

      <span
        key={quantity}
        aria-live="polite"
        className="pdp-qty-pop min-w-[2rem] select-none text-center font-display text-[15px] font-semibold tabular-nums text-[#0B2038]"
      >
        {quantity}
      </span>

      <button
        type="button"
        onClick={() => canIncrement && onChange(quantity + 1)}
        disabled={!canIncrement}
        aria-label={`Increase quantity of ${productName}`}
        className="inline-flex h-8 w-8 items-center justify-center rounded-[8px] text-[#0B2038] transition-all duration-150 hover:bg-[#EAF7FF] hover:text-[#007BFF] active:scale-90 disabled:cursor-not-allowed disabled:opacity-35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007BFF]"
      >
        <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
      </button>
    </div>
  );
}
