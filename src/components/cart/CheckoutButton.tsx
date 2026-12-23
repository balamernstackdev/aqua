import React from 'react';
import { ArrowRight, Loader2 } from 'lucide-react';

interface CheckoutButtonProps {
  onClick: () => void;
  loading?: boolean;
  disabled?: boolean;
  compact?: boolean;
  className?: string;
}

export function CheckoutButton({
  onClick,
  loading = false,
  disabled = false,
  compact = false,
  className = '',
}: CheckoutButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled || loading}
      className={`group/cta inline-flex items-center justify-center gap-2 rounded-[12px] bg-gradient-to-r from-[#007BFF] to-[#0056D6] font-semibold text-white shadow-[0_8px_20px_-8px_rgba(0,86,214,0.58)] transition-all duration-200 hover:-translate-y-0.5 hover:from-[#006DF0] hover:to-[#004CBE] hover:shadow-[0_12px_24px_-8px_rgba(0,86,214,0.68)] active:translate-y-0 active:scale-[0.985] disabled:cursor-not-allowed disabled:opacity-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007BFF] focus-visible:ring-offset-2 ${
        compact
          ? 'h-[44px] px-4 text-[13.5px] whitespace-nowrap'
          : 'h-[50px] w-full px-5 text-[15.5px] sm:text-[16px]'
      } ${className}`}
    >
      {loading ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          <span>Opening Checkout...</span>
        </>
      ) : (
        <>
          <span>{compact ? 'Checkout' : 'Proceed to Checkout'}</span>
          <ArrowRight
            className="h-4 w-4 transition-transform duration-200 group-hover/cta:translate-x-1"
            strokeWidth={2.3}
            aria-hidden="true"
          />
        </>
      )}
    </button>
  );
}
