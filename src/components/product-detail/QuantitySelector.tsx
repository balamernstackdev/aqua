import React from 'react';
import { Minus, Plus } from 'lucide-react';

interface QuantitySelectorProps {
  quantity: number;
  min?: number;
  max?: number;
  disabled?: boolean;
  onChange: (next: number) => void;
}

export function QuantitySelector({
  quantity,
  min = 1,
  max = 500,
  disabled = false,
  onChange,
}: QuantitySelectorProps) {
  const canDecrease = !disabled && quantity > min;
  const canIncrease = !disabled && quantity < max;

  return (
    <div
      className={`inline-flex h-[46px] w-[108px] shrink-0 items-center justify-between rounded-[10px] border border-[#D6E8F5] bg-white px-1 shadow-[0_2px_6px_-4px_rgba(11,32,56,0.12)] sm:h-[48px] sm:w-[116px] ${
        disabled ? 'opacity-55' : ''
      }`}
      role="group"
      aria-label="Product quantity"
    >
      <button
        type="button"
        onClick={() => canDecrease && onChange(quantity - 1)}
        disabled={!canDecrease}
        aria-label="Decrease quantity"
        className="inline-flex h-9 w-8 items-center justify-center rounded-[8px] text-[#0B2038] transition-colors hover:bg-[#EAF7FF] hover:text-[#007BFF] disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007BFF]"
      >
        <Minus className="h-4 w-4" aria-hidden="true" />
      </button>

      <span
        key={quantity}
        aria-live="polite"
        className="pdp-qty-pop min-w-[1.75rem] select-none text-center font-display text-[15px] font-semibold text-[#0B2038]"
      >
        {quantity}
      </span>

      <button
        type="button"
        onClick={() => canIncrease && onChange(quantity + 1)}
        disabled={!canIncrease}
        aria-label="Increase quantity"
        className="inline-flex h-9 w-8 items-center justify-center rounded-[8px] text-[#0B2038] transition-colors hover:bg-[#EAF7FF] hover:text-[#007BFF] disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007BFF]"
      >
        <Plus className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}
