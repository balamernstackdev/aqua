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
    <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
      {/* Add to Cart (Primary blue gradient, 40–44px height, 10px radius) */}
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
        className={`inline-flex h-[44px] w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-[10px] px-2.5 text-[13px] font-semibold text-white transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007BFF] focus-visible:ring-offset-1 sm:h-[40px] lg:h-[42px] lg:text-[13.5px] ${
          isOutOfStock
            ? 'cursor-not-allowed bg-slate-300 text-slate-600 shadow-none'
            : cartState === 'added'
              ? 'bg-[#16A34A] shadow-[0_6px_14px_-6px_rgba(22,163,74,0.58)]'
              : 'bg-gradient-to-r from-[#007BFF] via-[#0066E6] to-[#0056D6] bg-[length:160%_100%] bg-left shadow-[0_6px_16px_-6px_rgba(0,86,214,0.58)] hover:bg-right hover:shadow-[0_10px_20px_-6px_rgba(0,123,255,0.62)]'
        }`}
      >
        {cartState === 'adding' ? (
          <Loader2 className="h-4 w-4 shrink-0 animate-spin" aria-hidden="true" />
        ) : cartState === 'added' ? (
          <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
        ) : (
          <ShoppingCart className="h-4 w-4 shrink-0" aria-hidden="true" />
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

      {/* View Details (White bg, light-blue border, dark navy text, blue arrow, equal height) */}
      <Link
        to={`/products/${slug}`}
        className="group/btn inline-flex h-[44px] w-full items-center justify-center gap-1 whitespace-nowrap rounded-[10px] border border-[#D6E8F5] bg-white px-2.5 text-[13px] font-semibold text-[#0B2038] transition-all duration-200 hover:border-[#007BFF] hover:bg-[#EAF7FF]/70 hover:text-[#0056D6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007BFF] focus-visible:ring-offset-1 sm:h-[40px] lg:h-[42px] lg:text-[13.5px]"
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
