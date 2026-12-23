import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AlertCircle, Heart, ShoppingCart } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useCart, type CartItem } from '@/context/CartContext';
import { useToast } from '@/context/ToastContext';
import { useWishlist } from '@/context/WishlistContext';
import { apiFetch } from '@/lib/api';
import { formatInr } from '@/lib/currency';
import { usePageMeta } from '@/lib/usePageMeta';
import { TransparentProductImage } from '@/components/TransparentProductImage';
import { CartPageBanner } from '@/components/cart/CartPageBanner';
import { CartProductList } from '@/components/cart/CartProductList';
import { CartSkeleton } from '@/components/cart/CartSkeleton';
import { ClearCartConfirmation } from '@/components/cart/ClearCartConfirmation';
import { EmptyCart } from '@/components/cart/EmptyCart';
import { MobileStickyCheckout } from '@/components/cart/MobileStickyCheckout';
import { OrderSummary } from '@/components/cart/OrderSummary';
import { ProductGuidanceCard } from '@/components/cart/ProductGuidanceCard';

export function CartPage() {
  usePageMeta(
    'Shopping Cart',
    'Review your Auro Water cart and proceed to secure checkout.',
    '/cart',
    { noIndex: true }
  );

  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const { showToast } = useToast();
  const handledPaymentReturnRef = useRef(false);
  const blockPaymentBackRef = useRef(false);

  // ---- Razorpay cancel / error return handling (preserved) ----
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
  } = useWishlist();

  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [mainCheckoutVisible, setMainCheckoutVisible] = useState(true);
  const checkoutAnchorRef = useRef<HTMLDivElement | null>(null);

  // Single source of truth: derived from cart context (no duplicated pricing state)
  const allPriced = items.length > 0 && items.every((i) => i.unitPrice != null);
  const subtotal = allPriced
    ? items.reduce((sum, i) => sum + (i.unitPrice || 0) * i.quantity, 0)
    : null;

  const hasItems = hydrated && items.length > 0;

  // Hide mobile sticky bar while the main checkout button is on screen
  useEffect(() => {
    if (!hasItems) return;
    const el = checkoutAnchorRef.current;
    if (!el || typeof window === 'undefined' || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) setMainCheckoutVisible(entry.isIntersecting);
      },
      { threshold: 0.15 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [hasItems]);

  const handleCheckout = useCallback(() => {
    if (checkoutLoading) return; // prevent duplicate checkout requests
    setCheckoutLoading(true);
    navigate('/checkout');
  }, [checkoutLoading, navigate]);

  const handleQuantityChange = useCallback(
    (itemKey: string, nextQty: number, _item: CartItem) => {
      updateQuantity(itemKey, nextQty);
    },
    [updateQuantity]
  );

  const handleRemoveItem = useCallback(
    (itemKey: string, item: CartItem) => {
      removeItem(itemKey);
      showToast({
        tone: 'info',
        title: 'Removed from cart',
        description: item.name,
        imageUrl: item.imageUrl,
        imageAlt: item.imageAlt,
      });
    },
    [removeItem, showToast]
  );

  // Preserves existing behaviour: Save moves the item to the wishlist and out of the cart
  const handleSaveItem = useCallback(
    (itemKey: string, item: CartItem) => {
      if (!user) {
        navigate('/auth/signin?redirect=/cart');
        return;
      }
      if (!isWishlisted(item.slug)) {
        const ok = toggleWishlist({
          slug: item.slug,
          name: item.name,
          sku: item.variantSku || item.sku,
          categoryName: item.categoryName,
          brandName: item.brandName,
          imageUrl: item.imageUrl,
          imageAlt: item.imageAlt,
          unitPrice: item.unitPrice,
        });
        if (!ok) {
          showToast({
            tone: 'error',
            title: 'Could not save item',
            description: 'Please try again in a moment.',
          });
          return;
        }
      }
      removeItem(itemKey);
      showToast({
        tone: 'wishlist',
        title: 'Saved to wishlist',
        description: item.name,
        imageUrl: item.imageUrl,
        imageAlt: item.imageAlt,
        actionLabel: 'Wishlist',
        actionTo: '/wishlist',
      });
    },
    [user, navigate, isWishlisted, toggleWishlist, removeItem, showToast]
  );

  const handleConfirmClear = useCallback(() => {
    const count = items.length;
    clearCart();
    setConfirmClearOpen(false);
    showToast({
      tone: 'info',
      title: 'Cart cleared',
      description: `${count} ${count === 1 ? 'item' : 'items'} removed from cart`,
    });
  }, [items.length, clearCart, showToast]);

  const closeConfirm = useCallback(() => setConfirmClearOpen(false), []);

  return (
    <div className="min-h-[60vh] bg-[#F5FAFE]">
      <CartPageBanner totalItems={hydrated ? totalItems : 0} showContinueShopping />

      <div
        className={`mx-auto max-w-[1440px] px-4 pt-5 sm:px-6 sm:pt-6 lg:px-8 ${
          hasItems ? 'pb-[150px] md:pb-24 lg:pb-12' : 'pb-24 lg:pb-12'
        }`}
      >
        {storageError && (
          <div
            role="alert"
            className="mb-5 flex items-start gap-2.5 rounded-[14px] border border-red-200 bg-red-50 px-4 py-3 text-[13px] font-medium text-[#B91C1C]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{storageError}</span>
          </div>
        )}

        {!hydrated ? (
          <CartSkeleton />
        ) : items.length === 0 ? (
          <EmptyCart signedIn={Boolean(user)} wishlistCount={wishlistItems.length} />
        ) : (
          <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,67fr)_minmax(0,33fr)] xl:gap-6">
            {/* LEFT: Cart products */}
            <CartProductList
              items={items}
              signedIn={Boolean(user)}
              onQuantityChange={handleQuantityChange}
              onSaveItem={handleSaveItem}
              onRemoveItem={handleRemoveItem}
              onRequestClearCart={() => setConfirmClearOpen(true)}
            />

            {/* RIGHT: Order summary + guidance (sticky on tall desktop viewports) */}
            <aside className="min-w-0 space-y-4 lg:grid lg:grid-cols-2 lg:items-start lg:gap-5 lg:space-y-0 xl:top-[164px] xl:block xl:space-y-4 xl:[@media(min-height:760px)]:sticky">
              <OrderSummary
                totalItems={totalItems}
                subtotal={subtotal}
                checkoutLoading={checkoutLoading}
                onCheckout={handleCheckout}
                checkoutAnchorRef={checkoutAnchorRef}
              />
              <ProductGuidanceCard />
            </aside>
          </div>
        )}

        {/* Saved for later (existing wishlist → cart flow preserved) */}
        {hydrated && user && wishlistItems.length > 0 && (
          <section
            id="wishlist"
            aria-labelledby="saved-items-heading"
            className="mt-8 rounded-[18px] border border-[#D6E8F5] bg-white p-4 shadow-[0_6px_24px_-16px_rgba(0,86,214,0.14)] sm:p-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EAF7FF] text-[#007BFF]">
                  <Heart className="h-[18px] w-[18px]" aria-hidden="true" />
                </span>
                <h2
                  id="saved-items-heading"
                  className="font-display text-[17px] font-bold text-[#0B2038]"
                >
                  Saved for Later ({wishlistItems.length})
                </h2>
              </div>
              <Link
                to="/wishlist"
                className="text-[13px] font-semibold text-[#0066CC] underline-offset-4 hover:underline"
              >
                View Wishlist
              </Link>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {wishlistItems.slice(0, 6).map((wItem) => (
                <div
                  key={wItem.slug}
                  className="flex items-center gap-3 rounded-[12px] border border-[#E3EEF7] bg-white p-2.5"
                >
                  <Link
                    to={`/products/${wItem.slug}`}
                    className="flex h-16 w-16 shrink-0 items-center justify-center rounded-[10px] bg-gradient-to-b from-[#EAF7FF] to-[#D9F3FF] p-1.5"
                  >
                    <TransparentProductImage
                      src={wItem.imageUrl}
                      alt={wItem.imageAlt}
                      loading="lazy"
                      className="h-full w-full object-contain"
                    />
                  </Link>
                  <div className="min-w-0 flex-1">
                    <Link
                      to={`/products/${wItem.slug}`}
                      className="line-clamp-1 font-display text-[13.5px] font-bold text-[#0B2038] hover:text-[#007BFF]"
                    >
                      {wItem.name}
                    </Link>
                    <p className="text-[12.5px] font-semibold text-[#0B2038]">
                      {wItem.unitPrice != null ? formatInr(wItem.unitPrice) : 'Price on enquiry'}
                    </p>
                    <div className="mt-1 flex items-center gap-3 text-[12px]">
                      <button
                        type="button"
                        onClick={() => {
                          const ok = addItem(wItem, 1);
                          if (ok) {
                            removeFromWishlist(wItem.slug);
                            showToast({
                              tone: 'cart',
                              placement: 'bottom-right',
                              title: 'Moved to cart',
                              description: wItem.name,
                              imageUrl: wItem.imageUrl,
                              imageAlt: wItem.imageAlt,
                            });
                          } else {
                            showToast({
                              tone: 'error',
                              title: 'Unable to add to cart',
                              description: storageError || 'Please try again.',
                            });
                          }
                        }}
                        className="inline-flex items-center gap-1 font-semibold text-[#0066CC] hover:text-[#0056D6]"
                      >
                        <ShoppingCart className="h-3.5 w-3.5" aria-hidden="true" />
                        Move to Cart
                      </button>
                      <button
                        type="button"
                        onClick={() => removeFromWishlist(wItem.slug)}
                        aria-label={`Remove ${wItem.name} from wishlist`}
                        className="font-medium text-[#64748B] hover:text-[#DC2626]"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>

      <MobileStickyCheckout
        visible={hasItems && !mainCheckoutVisible}
        subtotal={subtotal}
        checkoutLoading={checkoutLoading}
        onCheckout={handleCheckout}
      />

      <ClearCartConfirmation
        isOpen={confirmClearOpen}
        itemCount={items.length}
        onCancel={closeConfirm}
        onConfirm={handleConfirmClear}
      />
    </div>
  );
}
