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
    <div className="mt-2 grid grid-cols-1 gap-1.5 lg:mt-3 lg:grid-cols-2 lg:gap-2">
      {/* Add to Cart (Full-width compact 40px button on mobile/tablet, primary left col on desktop) */}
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
        className={`inline-flex h-[40px] w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-[9px] px-2 text-[12.5px] font-semibold text-white transition-all duration-200 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007BFF] focus-visible:ring-offset-1 lg:h-[42px] lg:rounded-[10px] lg:px-2.5 lg:text-[13.5px] ${
          isOutOfStock
            ? 'cursor-not-allowed bg-slate-300 text-slate-600 shadow-none'
            : cartState === 'added'
              ? 'bg-[#16A34A] shadow-[0_6px_14px_-6px_rgba(22,163,74,0.58)]'
              : 'bg-gradient-to-r from-[#007BFF] via-[#0066E6] to-[#0056D6] bg-[length:160%_100%] bg-left shadow-[0_4px_12px_-5px_rgba(0,86,214,0.52)] hover:bg-right lg:shadow-[0_6px_16px_-6px_rgba(0,86,214,0.58)] lg:hover:shadow-[0_10px_20px_-6px_rgba(0,123,255,0.62)]'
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

      {/* View Details (Desktop only — mobile opens product details by tapping image or title) */}
      <Link
        to={`/products/${slug}`}
        className="group/btn hidden h-[42px] w-full items-center justify-center gap-1 whitespace-nowrap rounded-[10px] border border-[#D6E8F5] bg-white px-2.5 text-[13.5px] font-semibold text-[#0B2038] transition-all duration-200 hover:border-[#007BFF] hover:bg-[#EAF7FF]/70 hover:text-[#0056D6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007BFF] focus-visible:ring-offset-1 lg:inline-flex"
      >
        <span>View Details</span>
        <ArrowRight
          className="h-3.5 w-3.5 shrink-0 text-[#007BFF] transition-transform duration-200 group-hover/btn:translate-x-0.5"
          aria-hidden="true"
        />
      </Link>
    </div>
  );
}
