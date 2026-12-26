import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, Loader2, ShoppingCart } from 'lucide-react';

interface ProductActionsProps {
  slug: string;
  productName: string;
  isOutOfStock: boolean;
  isSignedIn: boolean;
  cartState: 'idle' | 'adding' | 'added';
  onAddToCart: (e: React.MouseEvent<HTMLButtonElement>) => void;
}

export function ProductActions({
  slug,
  productName,
  isOutOfStock,
  isSignedIn,
  cartState,
  onAddToCart,
}: ProductActionsProps) {
  return (
    <div className="mt-2.5 flex items-center gap-1.5 lg:mt-3 lg:gap-2">
      {/* Primary Add to Cart (~58% desktop, 100% mobile with 44px touch target) */}
      <button
        type="button"
        onClick={onAddToCart}
        disabled={isOutOfStock || cartState === 'adding'}
        aria-label={
          isOutOfStock
            ? `${productName} is currently unavailable`
            : !isSignedIn
              ? `Sign in to add ${productName} to cart`
              : `Add ${productName} to cart`
        }
        className={`inline-flex h-[44px] w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-[10px] px-2 text-[12.5px] font-semibold text-white transition-all duration-200 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007BFF] focus-visible:ring-offset-1 lg:h-[42px] lg:basis-[58%] lg:px-2.5 lg:text-[13.5px] ${
          isOutOfStock
            ? 'cursor-not-allowed bg-slate-300 text-slate-600 shadow-none'
            : cartState === 'added'
              ? 'bg-[#16A34A] shadow-[0_6px_14px_-6px_rgba(22,163,74,0.58)]'
              : 'bg-gradient-to-r from-[#007BFF] to-[#0056D6] shadow-[0_6px_14px_-6px_rgba(0,86,214,0.52)] hover:-translate-y-0.5 hover:shadow-[0_10px_18px_-6px_rgba(0,123,255,0.6)] active:translate-y-0'
        }`}
      >
        {cartState === 'adding' ? (
          <Loader2 className="h-[15px] w-[15px] shrink-0 animate-spin lg:h-4 lg:w-4" aria-hidden="true" />
        ) : cartState === 'added' ? (
          <Check className="h-[15px] w-[15px] shrink-0 lg:h-4 lg:w-4" aria-hidden="true" />
        ) : (
          <ShoppingCart className="h-[15px] w-[15px] shrink-0 lg:h-4 lg:w-4" aria-hidden="true" />
        )}
        <span>
          {isOutOfStock
            ? 'Unavailable'
            : cartState === 'adding'
              ? 'Adding...'
              : cartState === 'added'
                ? 'Added!'
                : 'Add to Cart'}
        </span>
      </button>

      {/* Secondary Details (~42% desktop only — mobile opens details via image/title) */}
      <Link
        to={`/products/${slug}`}
        className="group/btn hidden h-[42px] basis-[42%] items-center justify-center gap-1 whitespace-nowrap rounded-[10px] border border-[#93C5FD] bg-white px-2 text-[13.5px] font-semibold text-[#0B2038] transition-all duration-200 hover:border-[#007BFF] hover:bg-[#F0F7FF] hover:text-[#0056D6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007BFF] focus-visible:ring-offset-1 lg:inline-flex"
      >
        <span>Details</span>
        <ArrowRight
          className="h-3.5 w-3.5 shrink-0 text-[#007BFF] transition-transform duration-200 group-hover/btn:translate-x-0.5"
          aria-hidden="true"
        />
      </Link>
    </div>
  );
}
