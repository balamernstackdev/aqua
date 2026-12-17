import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Banknote, Heart, Minus, Plus, ShoppingCart, Trash2 } from 'lucide-react';
import { getCartItemKey, useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';
import { usePageMeta } from '@/lib/usePageMeta';

export function CartPage() {
  usePageMeta('Your Cart & Wishlist', 'Review your cart and saved wishlist items, then proceed to Cash on Delivery checkout.', '/cart', { noIndex: true });
  const { items, totalItems, addItem, updateQuantity, removeItem, clearCart } = useCart();
  const { items: wishlistItems, removeFromWishlist, clearWishlist } = useWishlist();

  const allPriced = items.length > 0 && items.every((i) => i.unitPrice != null);
  const subtotal = allPriced
    ? items.reduce((sum, i) => sum + (i.unitPrice || 0) * i.quantity, 0)
    : null;

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8">
      <nav aria-label="Breadcrumb" className="mb-3 text-xs text-slate-500">
        <Link to="/" className="hover:text-[#0061FE]">
          Home
        </Link>
        <span className="mx-2">/</span>
        <span className="font-medium text-slate-900">Cart &amp; Wishlist</span>
      </nav>

      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-950">
            Your Cart
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {totalItems} {totalItems === 1 ? 'item' : 'items'} in cart
            {wishlistItems.length > 0 ? ` • ${wishlistItems.length} saved in wishlist` : ''}.
          </p>
        </div>
        {items.length > 0 && (
          <button
            type="button"
            onClick={clearCart}
            className="text-xs font-semibold text-slate-500 hover:text-[#FF4208]"
          >
            Clear cart
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-slate-200 bg-white px-6 py-14 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#EEF4FF] text-[#0061FE]">
            <ShoppingCart className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="mt-4 font-display text-xl font-bold text-slate-900">Your cart is empty</h2>
          <p className="mt-1.5 text-sm text-slate-600">
            Browse domestic RO units, industrial plants, or filtration spares—or move an item from your wishlist below.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              to="/products"
              className="rounded-lg bg-[#0061FE] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#004AC4]"
            >
              Browse Products
            </Link>
          </div>
        </div>
      ) : (
      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        <div className="min-w-0 space-y-4 lg:col-span-8">
          {items.map((item) => {
            const itemKey = getCartItemKey(item);
            return (
            <div
              key={itemKey}
              className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center"
            >
              <Link
                to={`/products/${item.slug}`}
                className="h-36 w-full shrink-0 overflow-hidden rounded-xl bg-slate-50 p-2 sm:h-24 sm:w-32 sm:p-0"
              >
                  <img src={item.imageUrl} alt={item.imageAlt} className="h-full w-full object-contain" />
                </Link>

                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-[#0061FE]">{item.categoryName}</p>
                  <Link
                    to={`/products/${item.slug}`}
                    className="mt-0.5 block font-display text-base font-bold text-slate-900 hover:text-[#0061FE]"
                  >
                    {item.name}
                  </Link>
                  {item.variantLabel && (
                    <p className="mt-0.5 inline-flex rounded bg-[#EEF4FF] px-2 py-0.5 text-[11px] font-semibold text-[#0061FE]">
                      {item.variantLabel}
                    </p>
                  )}
                  <p className="mt-0.5 text-xs text-[#8B8B8B]">
                    Brand: {item.brandName}
                    {(item.variantSku || item.sku) ? ` • SKU: ${item.variantSku || item.sku}` : ''}
                  </p>
                  <p className="mt-1.5 text-xs font-medium text-slate-700">
                    {item.unitPrice != null
                      ? `INR ${(item.unitPrice * item.quantity).toLocaleString('en-IN')}`
                      : 'Price confirmed on order confirmation'}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-3 sm:justify-end">
                  <div className="inline-flex items-center rounded-lg border border-slate-300 bg-white">
                    <button
                      type="button"
                      onClick={() => updateQuantity(itemKey, item.quantity - 1)}
                      aria-label={`Decrease quantity of ${item.name}`}
                      className="px-2.5 py-2 text-slate-600 hover:bg-slate-50"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="min-w-[2rem] text-center text-sm font-semibold text-slate-900">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(itemKey, item.quantity + 1)}
                      aria-label={`Increase quantity of ${item.name}`}
                      className="px-2.5 py-2 text-slate-600 hover:bg-slate-50"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeItem(itemKey)}
                    aria-label={`Remove ${item.name}`}
                    className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-orange-50 hover:text-[#FF4208]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
              );
            })}
          </div>

          <aside className="min-w-0 lg:col-span-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card sm:p-6">
              <h2 className="font-display text-lg font-bold text-slate-900">Order Summary</h2>
              <dl className="mt-4 space-y-2.5 border-b border-slate-100 pb-4 text-sm">
                <div className="flex justify-between">
                  <dt className="text-slate-600">Total Items</dt>
                  <dd className="font-semibold text-slate-900">{totalItems}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-600">Estimated Subtotal</dt>
                  <dd className="font-semibold text-slate-900">
                    {subtotal != null
                      ? `INR ${subtotal.toLocaleString('en-IN')}`
                      : 'Confirmed on call / invoice'}
                  </dd>
                </div>
              </dl>

              <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-[#009B1C]/20 bg-[#ECFDF0] p-3 text-xs text-[#007B16]">
                <Banknote className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  <strong>Cash on Delivery (COD)</strong> is available at checkout.
                </span>
              </div>

              <Link
                to="/checkout"
                className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#0061FE] px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#004AC4]"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </aside>
        </div>
      )}

      {/* Saved Wishlist Inside Cart Page */}
      <section id="wishlist" className="mt-14 border-t border-slate-200 pt-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-50 text-[#FF4208]">
              <Heart className="h-5 w-5 fill-[#FF4208]" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-slate-950">
                Saved in Wishlist ({wishlistItems.length})
              </h2>
              <p className="text-xs text-slate-600">
                Move saved products straight into your cart whenever you are ready to check out.
              </p>
            </div>
          </div>

          {wishlistItems.length > 0 && (
            <button
              type="button"
              onClick={clearWishlist}
              className="text-xs font-semibold text-slate-500 hover:text-[#FF4208]"
            >
              Clear wishlist
            </button>
          )}
        </div>

        {wishlistItems.length === 0 ? (
          <div className="mt-5 rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 px-6 py-10 text-center text-sm text-slate-600">
            No products saved in your wishlist yet. Click the heart icon on any product card or
            product page to save it here.
          </div>
        ) : (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {wishlistItems.map((wItem) => (
              <div
                key={wItem.slug}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
              >
                <div className="flex gap-3.5">
                  <Link
                    to={`/products/${wItem.slug}`}
                    className="h-20 w-24 shrink-0 overflow-hidden rounded-xl bg-slate-50"
                  >
                    <img
                      src={wItem.imageUrl}
                      alt={wItem.imageAlt}
                      className="h-full w-full object-cover"
                    />
                  </Link>
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-semibold text-[#0061FE]">{wItem.categoryName}</p>
                    <Link
                      to={`/products/${wItem.slug}`}
                      className="mt-0.5 line-clamp-2 font-display text-sm font-bold text-slate-900 hover:text-[#0061FE]"
                    >
                      {wItem.name}
                    </Link>
                    <p className="mt-1 text-xs font-semibold text-[#172338]">
                      {wItem.unitPrice != null
                        ? `₹${wItem.unitPrice.toLocaleString('en-IN')}`
                        : 'Price on enquiry'}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-3">
                  <button
                    type="button"
                    onClick={() => {
                      addItem(wItem, 1);
                      removeFromWishlist(wItem.slug);
                    }}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#0061FE] px-3 py-2 text-xs font-semibold text-white hover:bg-[#004AC4]"
                  >
                    <ShoppingCart className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Move to Cart</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => removeFromWishlist(wItem.slug)}
                    aria-label={`Remove ${wItem.name} from wishlist`}
                    className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:border-[#FF4208]/40 hover:text-[#FF4208]"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
