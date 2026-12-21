import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Heart, LogIn, ShoppingCart, Trash2 } from 'lucide-react';
import { BrandLoader } from '@/components/BrandLoader';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { useToast } from '@/context/ToastContext';
import { useWishlist } from '@/context/WishlistContext';
import { formatInr } from '@/lib/currency';
import { usePageMeta } from '@/lib/usePageMeta';

export function WishlistPage() {
  usePageMeta(
    'My Wishlist',
    'View and manage products saved to your Auro Water wishlist, or move them straight into your cart for Cash on Delivery checkout.',
    '/wishlist',
    { noIndex: true }
  );

  const { user, loading: authLoading } = useAuth();
  const { items: wishlistItems, removeFromWishlist, clearWishlist } = useWishlist();
  const { addItem } = useCart();
  const { showToast } = useToast();

  function moveAllToCart() {
    const count = wishlistItems.length;
    if (count === 0) return;
    let movedCount = 0;
    for (const item of wishlistItems) {
      if (addItem(item, 1)) {
        removeFromWishlist(item.slug);
        movedCount += 1;
      }
    }
    if (movedCount === 0) {
      showToast({
        tone: 'error',
        placement: 'bottom-right',
        title: 'Unable to move items to cart',
        description: 'Could not save wishlist items to your cart. Please try again.',
        durationMs: 5000,
      });
      return;
    }
    showToast({
      tone: 'cart',
      placement: 'bottom-right',
      title: 'Added to cart',
      description: `${movedCount} ${movedCount === 1 ? 'item' : 'items'} moved from wishlist`,
      imageUrl: wishlistItems[0].imageUrl,
      imageAlt: wishlistItems[0].imageAlt,
      actionLabel: 'View Cart',
      actionTo: '/cart',
      durationMs: 5000,
    });
  }

  if (authLoading) {
    return (
      <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-8">
        <BrandLoader label="Loading your wishlist..." />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-[1440px] px-4 pt-2 pb-10 sm:px-6 sm:pt-2.5 lg:px-8">
        <nav aria-label="Breadcrumb" className="mb-3 hidden flex-wrap items-center gap-2 text-xs text-slate-500 md:flex">
          <Link to="/" className="hover:text-[#0369A1]">
            Home
          </Link>
          <span>/</span>
          <span className="font-semibold text-[#172338]">Wishlist</span>
        </nav>

        <div className="mt-4 rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-orange-50 text-[#FF4208]">
            <Heart className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="mt-4 font-display text-2xl font-bold text-[#172338]">
            Sign in to view your wishlist
          </h1>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
            Log in to your customer account to save products to your wishlist and manage them across
            sessions.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              to="/auth/signin?redirect=/wishlist"
              className="inline-flex items-center gap-2 rounded-xl bg-[#0369A1] px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#075985]"
            >
              <LogIn className="h-4 w-4" aria-hidden="true" />
              <span>Sign In</span>
            </Link>
            <Link
              to="/auth/signup"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-[#172338] hover:border-[#0369A1]"
            >
              <span>Create Account</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1440px] px-4 pt-2 pb-8 sm:px-6 sm:pt-2.5 lg:px-8">
      <nav aria-label="Breadcrumb" className="mb-3 hidden flex-wrap items-center gap-2 text-xs text-slate-500 md:flex">
        <Link to="/" className="hover:text-[#0369A1]">
          Home
        </Link>
        <span>/</span>
        <span className="font-semibold text-[#172338]">Wishlist</span>
      </nav>

      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-[#FF4208]">
            <Heart className="h-5 w-5 fill-[#FF4208]" aria-hidden="true" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-[#172338] sm:text-3xl">
              My Wishlist ({wishlistItems.length})
            </h1>
            <p className="mt-0.5 text-sm text-slate-600">
              Saved water purifiers and spares ready to move into your cart anytime.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {wishlistItems.length > 0 && (
            <>
              <button
                type="button"
                onClick={moveAllToCart}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0369A1] px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#075985]"
              >
                <ShoppingCart className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Move All to Cart</span>
              </button>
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
                className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 hover:border-[#FF4208]/40 hover:text-[#FF4208]"
              >
                Clear wishlist
              </button>
            </>
          )}

          <Link
            to="/products"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0369A1] underline underline-offset-4 hover:text-[#075985]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Continue shopping</span>
          </Link>
        </div>
      </div>

      {wishlistItems.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-orange-50 text-[#FF4208]">
            <Heart className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="mt-4 font-display text-xl font-bold text-[#172338]">Your wishlist is empty</h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-600">
            Click the heart icon on any product card or product detail page to save items here for quick
            comparison and checkout.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              to="/products"
              className="inline-flex items-center gap-2 rounded-xl bg-[#0369A1] px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#075985]"
            >
              <span>Browse Catalogue</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              to="/cart"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-[#172338] hover:border-[#0369A1]"
            >
              <span>Go to Cart</span>
            </Link>
          </div>
        </div>
      ) : (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {wishlistItems.map((item) => (
            <article
              key={item.slug}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_1px_4px_rgba(15,23,42,0.04)] transition-all hover:border-[#0369A1]/35 hover:shadow-card"
            >
              <div>
                <Link
                  to={`/products/${item.slug}`}
                  className="flex h-44 w-full items-center justify-center overflow-hidden rounded-xl border border-slate-100 bg-slate-50/70 p-3"
                >
                  <img
                    src={item.imageUrl}
                    alt={item.imageAlt}
                    className="h-full w-full object-contain"
                  />
                </Link>

                <div className="mt-3.5">
                  <span className="inline-flex rounded-full bg-[#E0F2FE] px-2.5 py-0.5 text-[11px] font-semibold text-[#0369A1]">
                    {item.categoryName}
                  </span>
                  <Link
                    to={`/products/${item.slug}`}
                    className="mt-1.5 line-clamp-2 block font-display text-base font-bold text-[#172338] hover:text-[#0369A1]"
                  >
                    {item.name}
                  </Link>
                  <p className="mt-1 text-xs text-slate-500">
                    Brand: <span className="font-medium text-slate-700">{item.brandName}</span>
                    {item.sku ? ` • SKU: ${item.sku}` : ''}
                  </p>
                  <p className="mt-2 font-display text-base font-bold text-[#172338]">
                    {item.unitPrice != null ? formatInr(item.unitPrice) : 'Price confirmed on enquiry'}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => {
                    const ok = addItem(item, 1);
                    if (ok) {
                      removeFromWishlist(item.slug);
                      showToast({
                        tone: 'cart',
                        placement: 'bottom-right',
                        title: 'Added to cart',
                        description: item.name,
                        imageUrl: item.imageUrl,
                        imageAlt: item.imageAlt,
                        actionLabel: 'View Cart',
                        actionTo: '/cart',
                        durationMs: 5000,
                      });
                    } else {
                      showToast({
                        tone: 'error',
                        placement: 'bottom-right',
                        title: 'Unable to add to cart',
                        description: 'Could not save this item to your cart. Please try again.',
                        durationMs: 5000,
                      });
                    }
                  }}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#0369A1] px-3 py-2.5 text-xs font-semibold text-white hover:bg-[#075985]"
                >
                  <ShoppingCart className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Move to Cart</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    removeFromWishlist(item.slug);
                    showToast({
                      tone: 'info',
                      title: 'Removed from wishlist',
                      description: item.name,
                    });
                  }}
                  aria-label={`Remove ${item.name} from wishlist`}
                  title="Remove from Wishlist"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-400 transition-colors hover:border-[#FF4208]/40 hover:bg-orange-50 hover:text-[#FF4208]"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
