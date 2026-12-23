import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Check, Heart, Loader2, ShoppingCart } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { useToast } from '@/context/ToastContext';
import { useWishlist } from '@/context/WishlistContext';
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
}

export function ProductPurchaseActions({
  product,
  quantity,
  maxQuantity = 500,
  isUnavailable,
  onQuantityChange,
  onAddToCart,
  cartState,
}: ProductPurchaseActionsProps) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { showToast } = useToast();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const saved = isWishlisted(product.slug);
  const [heartPop, setHeartPop] = useState(false);

  const handleWishlist = () => {
    if (!user) {
      const returnPath = `${location.pathname}${location.search}`;
      navigate(`/auth/signin?redirect=${encodeURIComponent(returnPath)}`);
      return;
    }

    const wasSaved = saved;
    const ok = toggleWishlist({
      slug: product.slug,
      name: product.name,
      sku: product.sku,
      categoryName: product.categoryName,
      brandName: product.brandName,
      imageUrl: product.imageUrl,
      imageAlt: product.imageAlt,
      unitPrice: product.unitPrice,
    });

    if (ok) {
      if (!wasSaved) {
        setHeartPop(true);
        window.setTimeout(() => setHeartPop(false), 380);
      }
      showToast({
        tone: wasSaved ? 'info' : 'wishlist',
        title: wasSaved ? 'Removed from wishlist' : 'Added to wishlist',
        description: product.name,
        imageUrl: product.imageUrl,
        imageAlt: product.imageAlt,
        actionLabel: wasSaved ? undefined : 'Wishlist',
        actionTo: wasSaved ? undefined : '/wishlist',
      });
    }
  };

  return (
    <div
      className="pdp-fade-up mt-4 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:gap-3"
      style={{ animationDelay: '160ms' }}
    >
      {/* Quantity Selector (106px x 44-46px) */}
      <div className="flex items-center justify-between gap-3 sm:justify-start">
        <span className="pdp-label font-semibold uppercase tracking-wider text-[#64748B] sm:hidden">
          Quantity
        </span>
        <QuantitySelector
          quantity={quantity}
          max={maxQuantity}
          disabled={isUnavailable}
          onChange={onQuantityChange}
        />
      </div>

      {/* Primary Add to Cart Button (44-46px height, 14px font, 18px icon) */}
      <button
        type="button"
        onClick={onAddToCart}
        disabled={isUnavailable || cartState === 'adding'}
        className={`group inline-flex h-[44px] min-h-[44px] w-full shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-[10px] px-5 text-[14px] font-semibold text-white transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007BFF] focus-visible:ring-offset-2 sm:h-[46px] sm:min-w-[170px] sm:w-auto sm:flex-1 ${
          isUnavailable
            ? 'cursor-not-allowed bg-slate-300 text-slate-600 shadow-none'
            : cartState === 'added'
              ? 'bg-[#16A34A] shadow-[0_8px_18px_-8px_rgba(22,163,74,0.62)]'
              : 'bg-gradient-to-r from-[#007BFF] via-[#0066E6] to-[#0056D6] bg-[length:160%_100%] bg-left shadow-[0_8px_20px_-8px_rgba(0,86,214,0.58)] hover:bg-right hover:shadow-[0_12px_24px_-8px_rgba(0,123,255,0.65)]'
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
            ? 'Currently Unavailable'
            : cartState === 'adding'
              ? 'Adding...'
              : cartState === 'added'
                ? 'Added to Cart'
                : 'Add to Cart'}
        </span>
      </button>

      {/* Secondary Add to Wishlist Button (44-46px height, compact icon-only at tight lg widths) */}
      <button
        type="button"
        onClick={handleWishlist}
        aria-pressed={saved}
        aria-label={saved ? 'Remove from wishlist' : 'Add to wishlist'}
        title={saved ? 'Saved in Wishlist' : 'Add to Wishlist'}
        className={`inline-flex h-[44px] min-h-[44px] w-full shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-[10px] border px-4 text-[13.5px] font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007BFF] focus-visible:ring-offset-2 sm:h-[46px] sm:w-auto lg:px-3 xl:px-4 ${
          saved
            ? 'border-[#FF4208]/35 bg-orange-50/90 text-[#FF4208] shadow-[0_2px_10px_-6px_rgba(255,66,8,0.28)]'
            : 'border-[#D6E8F5] bg-white text-[#0B2038] shadow-[0_2px_10px_-8px_rgba(11,32,56,0.16)] hover:border-[#007BFF] hover:bg-[#EAF7FF]/60 hover:text-[#0056D6]'
        }`}
      >
        <Heart
          className={`h-[18px] w-[18px] shrink-0 transition-transform duration-200 ${
            saved ? 'fill-[#FF4208] text-[#FF4208]' : 'text-[#0B2038]'
          } ${heartPop ? 'popular-heart-pop' : ''}`}
          aria-hidden="true"
        />
        <span className="lg:hidden xl:inline">
          {saved ? 'Saved in Wishlist' : 'Add to Wishlist'}
        </span>
      </button>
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
