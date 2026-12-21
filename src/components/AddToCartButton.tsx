import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Minus, Plus, ShoppingCart } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { useToast } from '@/context/ToastContext';

interface AddToCartButtonProps {
  product: {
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
    unitPrice?: number | null;
  };
  variant?: 'compact' | 'full';
}

export function AddToCartButton({ product, variant = 'compact' }: AddToCartButtonProps) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { addItem, storageError } = useCart();
  const { showToast } = useToast();
  const [quantity, setQuantity] = useState(1);

  function handleAdd(e: React.MouseEvent<HTMLButtonElement>) {
    if (variant === 'compact') {
      e.preventDefault();
      e.stopPropagation();
    }
    if (!user) {
      const returnPath = `${location.pathname}${location.search}`;
      navigate(`/auth/signin?redirect=${encodeURIComponent(returnPath)}`);
      return;
    }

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
        unitPrice: product.unitPrice ?? null,
      },
      quantity
    );
    if (ok) {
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
    } else {
      showToast({
        tone: 'error',
        title: 'Unable to add to cart',
        description: storageError || 'Could not save this product to your cart. Please try again.',
        durationMs: 4500,
      });
    }
  }

  if (variant === 'compact') {
    return (
      <button
        type="button"
        onClick={handleAdd}
        aria-label={
          !user
            ? `Sign in to add ${product.name} to cart`
            : `Add ${product.name} to cart`
        }
        title={!user ? 'Sign in to add to cart' : 'Add to Cart'}
        className="inline-flex min-h-[36px] w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-[#0369A1] px-2.5 py-1.5 text-[11px] font-semibold text-white transition-colors hover:bg-[#075985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1] focus-visible:ring-offset-1 sm:min-h-0 sm:w-auto sm:px-3 sm:text-xs"
      >
        <ShoppingCart className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>Add to Cart</span>
      </button>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      {user && (
        <div className="inline-flex items-center rounded-lg border border-slate-300 bg-white">
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            aria-label="Decrease quantity"
            className="px-3 py-2.5 text-slate-600 hover:bg-slate-50 hover:text-slate-900"
          >
            <Minus className="h-4 w-4" />
          </button>
          <span className="min-w-[2.5rem] text-center text-sm font-semibold text-slate-900">
            {quantity}
          </span>
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.min(500, q + 1))}
            aria-label="Increase quantity"
            className="px-3 py-2.5 text-slate-600 hover:bg-slate-50 hover:text-slate-900"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
      )}

      <button
        type="button"
        onClick={handleAdd}
        className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#0369A1] px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#075985]"
      >
        <ShoppingCart className="h-4 w-4" aria-hidden="true" />
        <span>{!user ? 'Sign In to Add to Cart' : 'Add to Cart'}</span>
      </button>
    </div>
  );
}
