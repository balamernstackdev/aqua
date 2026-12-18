import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Check, Minus, Plus, ShoppingCart } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';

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
  const { addItem } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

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
      setAdded(true);
      setTimeout(() => setAdded(false), 1800);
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
        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
          added
            ? 'bg-[#009B1C] text-white'
            : 'bg-[#0369A1] text-white hover:bg-[#075985]'
        }`}
      >
        {added ? (
          <>
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Added</span>
          </>
        ) : (
          <>
            <ShoppingCart className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add to Cart</span>
          </>
        )}
      </button>
    );
  }

  return (
    <div className="space-y-3">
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
          className={`inline-flex flex-1 items-center justify-center gap-2 rounded-lg px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors ${
            added ? 'bg-[#009B1C]' : 'bg-[#0369A1] hover:bg-[#075985]'
          }`}
        >
          {added ? (
            <>
              <Check className="h-4 w-4" aria-hidden="true" />
              <span>Added to Cart</span>
            </>
          ) : (
            <>
              <ShoppingCart className="h-4 w-4" aria-hidden="true" />
              <span>{!user ? 'Sign In to Add to Cart' : 'Add to Cart'}</span>
            </>
          )}
        </button>
      </div>

      {added && (
        <div className="flex items-center justify-between rounded-lg border border-[#009B1C]/25 bg-[#ECFDF0] px-3.5 py-2 text-xs text-[#007B16]">
          <span>Item added to your cart (Cash on Delivery available at checkout).</span>
          <Link to="/checkout" className="font-bold underline">
            Checkout &rarr;
          </Link>
        </div>
      )}
    </div>
  );
}
