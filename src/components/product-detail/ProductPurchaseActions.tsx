import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Check, Headphones, Loader2, ShoppingCart } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { useToast } from '@/context/ToastContext';
import { QuantitySelector } from './QuantitySelector';

export interface PurchaseProductPayload {
  slug: string;
  name: string;
  sku: string | null;
  variantId?: number | null;
  variantSku?: string | null;
  variantLabel?: string | null;
  categoryName: string;
  brandName: string;
  imageUrl: string;
  imageAlt: string;
  unitPrice: number | null;
}

interface ProductPurchaseActionsProps {
  product: PurchaseProductPayload;
  quantity: number;
  maxQuantity?: number;
  isUnavailable: boolean;
  onQuantityChange: (next: number) => void;
  onAddToCart: () => void;
  cartState: 'idle' | 'adding' | 'added';
  containerRef?: React.RefObject<HTMLDivElement | null>;
}

export function ProductPurchaseActions({
  product,
  quantity,
  maxQuantity = 500,
  isUnavailable,
  onQuantityChange,
  onAddToCart,
  cartState,
  containerRef,
}: ProductPurchaseActionsProps) {
  return (
    <div
      ref={containerRef}
      className="pdp-fade-up mt-4 flex flex-wrap items-center gap-2.5 sm:flex-nowrap sm:gap-3"
      style={{ animationDelay: '160ms' }}
    >
      {/* Quantity Selector */}
      <QuantitySelector
        quantity={quantity}
        max={maxQuantity}
        disabled={isUnavailable}
        onChange={onQuantityChange}
      />

      {/* Primary Add to Cart Button (flexible width, 46–48px height) */}
      <button
        type="button"
        onClick={onAddToCart}
        disabled={isUnavailable || cartState === 'adding'}
        className={`group inline-flex h-[46px] min-w-[140px] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-[10px] px-5 text-[14.5px] font-semibold text-white transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007BFF] focus-visible:ring-offset-2 sm:h-[48px] sm:rounded-[11px] sm:text-[15px] ${
          isUnavailable
            ? 'cursor-not-allowed bg-slate-300 text-slate-600 shadow-none'
            : cartState === 'added'
              ? 'bg-[#16A34A] shadow-[0_6px_14px_-6px_rgba(22,163,74,0.6)]'
              : 'bg-gradient-to-r from-[#007BFF] via-[#0068E8] to-[#0056D6] shadow-[0_8px_18px_-8px_rgba(0,86,214,0.58)] hover:-translate-y-0.5 hover:shadow-[0_12px_22px_-8px_rgba(0,123,255,0.62)] active:translate-y-0'
        }`}
      >
        {cartState === 'adding' ? (
          <Loader2 className="h-[18px] w-[18px] animate-spin" aria-hidden="true" />
        ) : cartState === 'added' ? (
          <Check className="h-[18px] w-[18px]" aria-hidden="true" />
        ) : (
          <ShoppingCart
            className="h-[18px] w-[18px] shrink-0 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:scale-105"
            aria-hidden="true"
          />
        )}
        <span>
          {isUnavailable
            ? 'Unavailable'
            : cartState === 'adding'
              ? 'Adding...'
              : cartState === 'added'
                ? 'Added to Cart'
                : 'Add to Cart'}
        </span>
      </button>

      {/* Get Guidance (links to existing /enquiry with product preselected) */}
      <Link
        to={`/enquiry?product=${encodeURIComponent(product.slug)}`}
        className="group inline-flex h-[46px] w-full shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-[10px] border border-[#60A5FA] bg-white px-4 text-[14.5px] font-semibold text-[#0B2038] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#007BFF] hover:bg-[#F0F7FF] hover:text-[#0056D6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007BFF] sm:h-[48px] sm:w-auto sm:min-w-[158px] sm:rounded-[11px] sm:px-5 sm:text-[15px]"
      >
        <Headphones
          className="h-[18px] w-[18px] shrink-0 text-[#007BFF] transition-transform duration-200 group-hover:scale-110"
          strokeWidth={1.9}
          aria-hidden="true"
        />
        <span>Get Guidance</span>
      </Link>
    </div>
  );
}

/**
 * Helper hook for Add to Cart logic shared between desktop PurchaseActions and MobileStickyCart.
 */
export function useProductAddToCart(
  product: PurchaseProductPayload | null,
  quantity: number,
  isUnavailable: boolean
) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { addItem, storageError } = useCart();
  const { showToast } = useToast();
  const [cartState, setCartState] = useState<'idle' | 'adding' | 'added'>('idle');

  const handleAddToCart = () => {
    if (!product || isUnavailable) return;

    if (!user) {
      const returnPath = `${location.pathname}${location.search}`;
      navigate(`/auth/signin?redirect=${encodeURIComponent(returnPath)}`);
      return;
    }

    setCartState('adding');
    const ok = addItem(
      {
        slug: product.slug,
        name: product.name,
        sku: product.variantSku || product.sku,
        variantId: product.variantId ?? null,
        variantSku: product.variantSku ?? null,
        variantLabel: product.variantLabel ?? null,
        categoryName: product.categoryName,
        brandName: product.brandName,
        imageUrl: product.imageUrl,
        imageAlt: product.imageAlt,
        unitPrice: product.unitPrice,
      },
      quantity
    );

    if (ok) {
      setCartState('added');
      showToast({
        tone: 'cart',
        title: 'Added to cart',
        description: quantity > 1 ? `${product.name} (×${quantity})` : product.name,
        imageUrl: product.imageUrl,
        imageAlt: product.imageAlt,
        actionLabel: 'View Cart',
        actionTo: '/cart',
        durationMs: 3500,
      });
      window.setTimeout(() => setCartState('idle'), 1600);
    } else {
      setCartState('idle');
      showToast({
        tone: 'error',
        title: 'Unable to add to cart',
        description: storageError || 'Could not save this product to your cart. Please try again.',
        durationMs: 4500,
      });
    }
  };

  return { cartState, handleAddToCart };
}
