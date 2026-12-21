import React, { useEffect, useRef } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Banknote,
  FileText,
  Heart,
  Lock,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingCart,
  Trash2,
} from 'lucide-react';
import { BrandLoader } from '@/components/BrandLoader';
import { useAuth } from '@/context/AuthContext';
import { getCartItemKey, useCart } from '@/context/CartContext';
import { useToast } from '@/context/ToastContext';
import { useWishlist } from '@/context/WishlistContext';
import { apiFetch } from '@/lib/api';
import { formatInr } from '@/lib/currency';
import { usePageMeta } from '@/lib/usePageMeta';

export function CartPage() {
  usePageMeta(
    'Shopping Cart & Wishlist',
    'Review your Auro Water cart and saved wishlist items, then proceed to Cash on Delivery checkout.',
    '/cart',
    { noIndex: true }
  );

  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const { showToast } = useToast();
  const handledPaymentReturnRef = useRef(false);
  const blockPaymentBackRef = useRef(false);

  useEffect(() => {
    const paymentCancelled = searchParams.get('payment_cancelled') === '1';
    const paymentError = (searchParams.get('payment_error') || '').trim();
    const orderRef = (searchParams.get('order') || '').trim();
    const tokenParam = (searchParams.get('token') || '').trim();

    if (!paymentCancelled && !paymentError) return;
    if (handledPaymentReturnRef.current) return;
    handledPaymentReturnRef.current = true;
    blockPaymentBackRef.current = true;

    let storedToken = '';
    try {
      storedToken = window.sessionStorage.getItem('auro_rzp_in_flight_token_v1') || '';
      window.sessionStorage.removeItem('auro_rzp_in_flight_order_v1');
      window.sessionStorage.removeItem('auro_rzp_in_flight_token_v1');
    } catch {
      // ignore sessionStorage errors
    }

    if (paymentCancelled) {
      if (orderRef) {
        void apiFetch('/api/orders/razorpay/cancel', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ orderNumber: orderRef, token: tokenParam || storedToken }),
          keepalive: true,
        }).catch(() => {});
      }
      showToast({
        tone: 'info',
        placement: 'bottom-center',
        title: 'Payment cancelled',
        description: 'Your payment was cancelled before completion. Your cart items are still saved here.',
        durationMs: 4500,
      });
    } else if (paymentError) {
      showToast({
        tone: 'error',
        placement: 'bottom-center',
        title: 'Payment could not be completed',
        description: orderRef ? `${paymentError} (Order ${orderRef})` : paymentError,
        durationMs: 5000,
      });
    }

    // Replace the callback query URL and push a guard state so pressing Back exits to Home
    // instead of returning to the Razorpay payment gateway page.
    window.history.replaceState({ rzpGuardBase: true }, '', '/cart');
    window.history.pushState({ rzpGuardCart: true }, '', '/cart');
  }, [searchParams, showToast]);

  useEffect(() => {
    const handlePopState = () => {
      if (!blockPaymentBackRef.current) return;
      blockPaymentBackRef.current = false;
      navigate('/', { replace: true });
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [navigate]);

  const {
    items,
    totalItems,
    hydrated,
    storageError,
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();
  const {
    items: wishlistItems,
    toggleWishlist,
    isWishlisted,
    removeFromWishlist,
    clearWishlist,
  } = useWishlist();

  const allPriced = items.length > 0 && items.every((i) => i.unitPrice != null);
  const subtotal = allPriced
    ? items.reduce((sum, i) => sum + (i.unitPrice || 0) * i.quantity, 0)
    : null;

  return (
    <div className="mx-auto max-w-[1440px] px-4 pt-2 pb-8 sm:px-6 sm:pt-2.5 lg:px-8">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-3 hidden flex-wrap items-center gap-2 text-xs text-slate-500 md:flex">
        <Link to="/" className="hover:text-[#0369A1]">
          Home
        </Link>
        <span>/</span>
        <span className="font-semibold text-[#172338]">Cart &amp; Wishlist</span>
      </nav>

      {/* Error State (if browser storage failed) */}
      {storageError && (
        <div
          role="alert"
          className="mb-6 flex items-start gap-2.5 rounded-2xl border border-[#FF4208]/30 bg-orange-50 px-4 py-3 text-xs font-medium text-[#C93000]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{storageError}</span>
        </div>
      )}

      {/* Loading State while hydrating localStorage cart */}
      {!hydrated ? (
        <BrandLoader label="Loading your shopping cart..." />
      ) : items.length === 0 ? (
        <>
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5">
            <div>
              <h1 className="font-display text-2xl font-bold tracking-tight text-[#172338] sm:text-3xl">
                Shopping cart
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                0 items in cart{wishlistItems.length > 0 ? ` • ${wishlistItems.length} saved in wishlist` : ''}.
              </p>
            </div>
            <Link
              to="/products"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0369A1] underline-offset-4 hover:underline"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Continue shopping</span>
            </Link>
          </div>

          <div className="mt-8 rounded-2xl border border-slate-200 bg-white px-6 py-14 text-center shadow-sm">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#E0F2FE] text-[#0369A1]">
              <ShoppingCart className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="mt-4 font-display text-xl font-bold text-[#172338]">
              {!user ? 'Sign in to access your cart' : 'Your cart is empty'}
            </h2>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-600">
              {!user
                ? 'Please sign in to your Auro Water customer account to add products to your cart and place orders.'
                : 'Browse domestic RO purifiers, commercial systems, or filtration spares—or move a saved item from your wishlist below.'}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              {!user && (
                <Link
                  to="/auth/signin?redirect=%2Fcart"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0369A1] px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#075985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1] focus-visible:ring-offset-2"
                >
                  <span>Sign In</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              )}
              <Link
                to="/products"
                className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1] focus-visible:ring-offset-2 ${
                  !user
                    ? 'border border-slate-300 bg-white text-[#172338] hover:border-[#0369A1] hover:text-[#0369A1]'
                    : 'bg-[#0369A1] text-white hover:bg-[#075985]'
                }`}
              >
                <span>Browse Products</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </>
      ) : (
        <div className="grid items-start gap-8 lg:grid-cols-12">
          {/* LEFT: Shopping cart header + Item Cards */}
          <div className="min-w-0 space-y-4 lg:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-baseline gap-3">
                <h1 className="font-display text-2xl font-bold tracking-tight text-[#172338] sm:text-3xl">
                  Shopping cart
                </h1>
                <button
                  type="button"
                  onClick={() => {
                    const count = items.length;
                    clearCart();
                    showToast({
                      tone: 'info',
                      title: 'Cart cleared',
                      description: `${count} ${count === 1 ? 'item' : 'items'} removed from cart`,
                    });
                  }}
                  className="text-xs font-semibold text-slate-400 transition-colors hover:text-[#FF4208]"
                >
                  Clear cart
                </button>
              </div>

              <Link
                to="/products"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0369A1] underline underline-offset-4 hover:text-[#075985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1]"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Continue shopping</span>
              </Link>
            </div>

            <div className="space-y-3.5">
              {items.map((item) => {
                const itemKey = getCartItemKey(item);
                const linePrice =
                  item.unitPrice != null ? item.unitPrice * item.quantity : null;
                const displaySku = item.variantSku || item.sku;

                return (
                  <article
                    key={itemKey}
                    className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_1px_4px_rgba(15,23,42,0.04)] transition-colors hover:border-[#0369A1]/30 sm:flex-row sm:items-center sm:justify-between sm:p-5"
                  >
                    <div className="flex min-w-0 flex-1 items-center gap-4">
                      <Link
                        to={`/products/${item.slug}`}
                        className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-100 bg-slate-50/80 p-2 sm:h-28 sm:w-28"
                      >
                        <img
                          src={item.imageUrl}
                          alt={item.imageAlt}
                          className="h-full w-full object-contain"
                        />
                      </Link>

                      <div className="min-w-0 flex-1">
                        <span className="inline-flex rounded-full bg-[#E0F2FE] px-2.5 py-0.5 text-[11px] font-semibold text-[#0369A1]">
                          {item.categoryName}
                        </span>

                        <Link
                          to={`/products/${item.slug}`}
                          className="mt-1.5 block font-display text-base font-bold leading-snug text-[#172338] hover:text-[#0369A1] sm:text-lg"
                        >
                          {item.name}
                        </Link>

                        {item.variantLabel && (
                          <p className="mt-1 inline-flex rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                            {item.variantLabel}
                          </p>
                        )}

                        <p className="mt-1 text-xs text-slate-500">
                          Brand: <span className="font-medium text-slate-700">{item.brandName}</span>
                          {displaySku ? ` • SKU: ${displaySku}` : ''}
                        </p>

                        <div className="mt-2 flex flex-wrap items-baseline gap-2">
                          <p className="font-display text-base font-bold text-[#172338] sm:text-lg">
                            {linePrice != null
                              ? formatInr(linePrice)
                              : 'Price confirmed on enquiry'}
                          </p>
                          {item.unitPrice != null && item.quantity > 1 && (
                            <span className="text-xs text-slate-500">
                              ({formatInr(item.unitPrice)} each)
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Quantity Stepper + Remove */}
                    <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-3 sm:justify-end sm:border-t-0 sm:pt-0">
                      <div
                        role="group"
                        aria-label={`Quantity for ${item.name}`}
                        className="inline-flex items-center rounded-xl border border-slate-200 bg-white shadow-xs"
                      >
                        <button
                          type="button"
                          onClick={() => {
                            updateQuantity(itemKey, item.quantity - 1);
                            if (item.quantity <= 1) {
                              showToast({
                                tone: 'info',
                                title: 'Removed from cart',
                                description: item.name,
                              });
                            }
                          }}
                          aria-label={`Decrease quantity of ${item.name}`}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-l-xl text-slate-600 transition-colors hover:bg-slate-50 hover:text-[#0369A1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1]"
                        >
                          <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <span className="min-w-[2.25rem] text-center text-sm font-bold text-[#172338]">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(itemKey, item.quantity + 1)}
                          aria-label={`Increase quantity of ${item.name}`}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-r-xl text-slate-600 transition-colors hover:bg-slate-50 hover:text-[#0369A1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1]"
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>

                      <div className="hidden h-6 w-px bg-slate-200 sm:block" aria-hidden="true" />

                      <button
                        type="button"
                        onClick={() => {
                          if (!user) {
                            navigate('/auth/signin?redirect=/cart');
                            return;
                          }
                          if (!isWishlisted(item.slug)) {
                            toggleWishlist({
                              slug: item.slug,
                              name: item.name,
                              sku: item.variantSku || item.sku,
                              categoryName: item.categoryName,
                              brandName: item.brandName,
                              imageUrl: item.imageUrl,
                              imageAlt: item.imageAlt,
                              unitPrice: item.unitPrice,
                            });
                          }
                          removeItem(itemKey);
                          showToast({
                            tone: 'wishlist',
                            title: 'Moved to wishlist',
                            description: item.name,
                            imageUrl: item.imageUrl,
                            imageAlt: item.imageAlt,
                            actionLabel: 'Wishlist',
                            actionTo: '/wishlist',
                          });
                        }}
                        aria-label={user ? `Save ${item.name} to wishlist` : `Sign in to save ${item.name} to wishlist`}
                        title={user ? 'Move to Wishlist' : 'Sign in to move to Wishlist'}
                        className="inline-flex h-9 items-center gap-1 rounded-xl border border-slate-200 px-2.5 text-xs font-semibold text-slate-600 transition-colors hover:border-[#FF4208]/40 hover:bg-orange-50/70 hover:text-[#FF4208] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4208]"
                      >
                        <Heart className="h-3.5 w-3.5" aria-hidden="true" />
                        <span className="hidden xl:inline">Save</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          removeItem(itemKey);
                          showToast({
                            tone: 'info',
                            title: 'Removed from cart',
                            description: item.name,
                            imageUrl: item.imageUrl,
                            imageAlt: item.imageAlt,
                          });
                        }}
                        aria-label={`Remove ${item.name} from cart`}
                        title={`Remove ${item.name}`}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 transition-colors hover:bg-orange-50 hover:text-[#FF4208] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4208]"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          {/* RIGHT: Order Summary Card */}
          <aside className="min-w-0 lg:sticky lg:top-44 lg:col-span-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_2px_10px_rgba(15,23,42,0.05)] sm:p-6">
              <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
                <FileText className="h-5 w-5 text-[#172338]" aria-hidden="true" />
                <h2 className="font-display text-lg font-bold text-[#172338]">Order Summary</h2>
              </div>

              {/* Itemized Breakdown: Name, Quantity & Price */}
              <ul className="mt-4 max-h-60 divide-y divide-slate-100 overflow-y-auto border-b border-slate-100 pb-2 text-xs">
                {items.map((item) => {
                  const lineTotal =
                    item.unitPrice != null ? item.unitPrice * item.quantity : null;
                  return (
                    <li
                      key={`summary-${getCartItemKey(item)}`}
                      className="flex items-start justify-between gap-3 py-2.5"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-semibold text-[#172338]">
                          {item.name}
                          {item.variantLabel ? ` (${item.variantLabel})` : ''}
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-500">
                          Qty: <strong className="text-slate-700">{item.quantity}</strong>
                          {item.unitPrice != null ? ` × ${formatInr(item.unitPrice)}` : ''}
                        </p>
                      </div>
                      <span className="shrink-0 font-bold text-[#172338]">
                        {lineTotal != null ? formatInr(lineTotal) : 'Enquire'}
                      </span>
                    </li>
                  );
                })}
              </ul>

              <dl className="mt-4 space-y-2.5 text-sm">
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-slate-600">Total Items</dt>
                  <dd className="font-bold text-[#172338]">{totalItems}</dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="font-medium text-slate-700">Estimated Subtotal</dt>
                  <dd className="font-display text-lg font-bold text-[#172338]">
                    {subtotal != null ? formatInr(subtotal) : 'Confirmed on enquiry'}
                  </dd>
                </div>
              </dl>

              <Link
                to="/checkout"
                className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0369A1] px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#075985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1] focus-visible:ring-offset-2"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>

              {/* Concise Reassurance Strip */}
              <div className="mt-5 grid grid-cols-3 gap-2 border-t border-slate-100 pt-4 text-[11px] text-slate-600">
                <div className="flex items-center gap-1.5">
                  <Lock className="h-3.5 w-3.5 shrink-0 text-slate-500" aria-hidden="true" />
                  <span className="leading-tight font-medium">Secure Checkout</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#009B1C]" aria-hidden="true" />
                  <span className="leading-tight font-medium">Safe Ordering</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Banknote className="h-3.5 w-3.5 shrink-0 text-[#0369A1]" aria-hidden="true" />
                  <span className="leading-tight font-medium">COD Available</span>
                </div>
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* Saved Wishlist Inside Cart Page (only shown when signed in) */}
      {user && (
        <section id="wishlist" className="mt-12 border-t border-slate-200 pt-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-50 text-[#FF4208]">
              <Heart className="h-5 w-5 fill-[#FF4208]" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-[#172338]">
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
              onClick={() => {
                const count = wishlistItems.length;
                clearWishlist();
                showToast({
                  tone: 'info',
                  title: 'Wishlist cleared',
                  description: `${count} saved ${count === 1 ? 'item' : 'items'} removed`,
                });
              }}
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
                    className="h-20 w-24 shrink-0 overflow-hidden rounded-xl border border-slate-100 bg-slate-50 p-1.5"
                  >
                    <img
                      src={wItem.imageUrl}
                      alt={wItem.imageAlt}
                      className="h-full w-full object-contain"
                    />
                  </Link>
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-semibold text-[#0369A1]">{wItem.categoryName}</p>
                    <Link
                      to={`/products/${wItem.slug}`}
                      className="mt-0.5 line-clamp-2 font-display text-sm font-bold text-[#172338] hover:text-[#0369A1]"
                    >
                      {wItem.name}
                    </Link>
                    <p className="mt-1 text-xs font-bold text-[#172338]">
                      {wItem.unitPrice != null
                        ? formatInr(wItem.unitPrice)
                        : 'Price on enquiry'}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-3">
                  <button
                    type="button"
                    onClick={() => {
                      const ok = addItem(wItem, 1);
                      if (ok) {
                        removeFromWishlist(wItem.slug);
                        showToast({
                          tone: 'cart',
                          placement: 'bottom-right',
                          title: 'Added to cart',
                          description: wItem.name,
                          imageUrl: wItem.imageUrl,
                          imageAlt: wItem.imageAlt,
                          durationMs: 5000,
                        });
                      } else {
                        showToast({
                          tone: 'error',
                          placement: 'bottom-right',
                          title: 'Unable to add to cart',
                          description: storageError || 'Could not save this item to your cart. Please try again.',
                          durationMs: 5000,
                        });
                      }
                    }}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#0369A1] px-3 py-2 text-xs font-semibold text-white hover:bg-[#075985]"
                  >
                    <ShoppingCart className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Move to Cart</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      removeFromWishlist(wItem.slug);
                      showToast({
                        tone: 'info',
                        title: 'Removed from wishlist',
                        description: wItem.name,
                      });
                    }}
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
      )}
    </div>
  );
}
