import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Heart, Home, LayoutGrid, LogIn, ShoppingCart, Tag } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';

export function MobileBottomNav() {
  const { pathname } = useLocation();
  const { user } = useAuth();
  const { totalItems } = useCart();
  const { totalItems: wishlistCount } = useWishlist();

  const isHome = pathname === '/';
  const isCategories = pathname === '/categories' || pathname.startsWith('/categories/');
  const isBrands = pathname === '/brands' || pathname.startsWith('/brands/');
  const isSignIn = pathname === '/auth/signin' || pathname === '/auth/signup';
  const isWishlist = pathname === '/wishlist';
  const isCart = pathname === '/cart' || pathname === '/checkout';

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-6px_24px_rgba(15,23,42,0.08)] backdrop-blur-md lg:hidden"
    >
      <div className="mx-auto grid max-w-lg grid-cols-4">
        <Link
          to="/"
          aria-current={isHome ? 'page' : undefined}
          className={`flex min-h-[58px] flex-col items-center justify-center gap-1 px-1 py-1.5 text-[11px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0369A1] ${
            isHome ? 'text-[#0369A1]' : 'text-slate-500 hover:text-[#172338]'
          }`}
        >
          <span
            className={`flex h-7 w-11 items-center justify-center rounded-full transition-colors ${
              isHome ? 'bg-[#E0F2FE] text-[#0369A1]' : ''
            }`}
          >
            <Home className="h-[18px] w-[18px]" aria-hidden="true" />
          </span>
          <span>Home</span>
        </Link>

        <Link
          to="/categories"
          aria-current={isCategories ? 'page' : undefined}
          className={`flex min-h-[58px] flex-col items-center justify-center gap-1 px-1 py-1.5 text-[11px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0369A1] ${
            isCategories ? 'text-[#0369A1]' : 'text-slate-500 hover:text-[#172338]'
          }`}
        >
          <span
            className={`flex h-7 w-11 items-center justify-center rounded-full transition-colors ${
              isCategories ? 'bg-[#E0F2FE] text-[#0369A1]' : ''
            }`}
          >
            <LayoutGrid className="h-[18px] w-[18px]" aria-hidden="true" />
          </span>
          <span>Categories</span>
        </Link>

        {user ? (
          <>
            <Link
              to="/wishlist"
              aria-current={isWishlist ? 'page' : undefined}
              aria-label={`Wishlist with ${wishlistCount} ${wishlistCount === 1 ? 'item' : 'items'}`}
              className={`relative flex min-h-[58px] flex-col items-center justify-center gap-1 px-1 py-1.5 text-[11px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0369A1] ${
                isWishlist ? 'text-[#FF4208]' : 'text-slate-500 hover:text-[#172338]'
              }`}
            >
              <span
                className={`relative flex h-7 w-11 items-center justify-center rounded-full transition-colors ${
                  isWishlist ? 'bg-orange-50 text-[#FF4208]' : ''
                }`}
              >
                <Heart
                  className={`h-[18px] w-[18px] ${wishlistCount > 0 ? 'fill-[#FF4208] text-[#FF4208]' : ''}`}
                  aria-hidden="true"
                />
                {wishlistCount > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 inline-flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-[#FF4208] px-1 text-[10px] font-bold text-white">
                    {wishlistCount}
                  </span>
                )}
              </span>
              <span>Wishlist</span>
            </Link>

            <Link
              to="/cart"
              aria-current={isCart ? 'page' : undefined}
              aria-label={`Cart with ${totalItems} ${totalItems === 1 ? 'item' : 'items'}`}
              className={`relative flex min-h-[58px] flex-col items-center justify-center gap-1 px-1 py-1.5 text-[11px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0369A1] ${
                isCart ? 'text-[#0369A1]' : 'text-slate-500 hover:text-[#172338]'
              }`}
            >
              <span
                className={`relative flex h-7 w-11 items-center justify-center rounded-full transition-colors ${
                  isCart ? 'bg-[#E0F2FE] text-[#0369A1]' : ''
                }`}
              >
                <ShoppingCart className="h-[18px] w-[18px]" aria-hidden="true" />
                {totalItems > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 inline-flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-[#009B1C] px-1 text-[10px] font-bold text-white">
                    {totalItems}
                  </span>
                )}
              </span>
              <span>Cart</span>
            </Link>
          </>
        ) : (
          <>
            <Link
              to="/brands"
              aria-current={isBrands ? 'page' : undefined}
              className={`flex min-h-[58px] flex-col items-center justify-center gap-1 px-1 py-1.5 text-[11px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0369A1] ${
                isBrands ? 'text-[#0369A1]' : 'text-slate-500 hover:text-[#172338]'
              }`}
            >
              <span
                className={`flex h-7 w-11 items-center justify-center rounded-full transition-colors ${
                  isBrands ? 'bg-[#E0F2FE] text-[#0369A1]' : ''
                }`}
              >
                <Tag className="h-[18px] w-[18px]" aria-hidden="true" />
              </span>
              <span>Brands</span>
            </Link>

            <Link
              to="/auth/signin"
              aria-current={isSignIn ? 'page' : undefined}
              className={`flex min-h-[58px] flex-col items-center justify-center gap-1 px-1 py-1.5 text-[11px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0369A1] ${
                isSignIn ? 'text-[#0369A1]' : 'text-slate-500 hover:text-[#172338]'
              }`}
            >
              <span
                className={`flex h-7 w-11 items-center justify-center rounded-full transition-colors ${
                  isSignIn ? 'bg-[#E0F2FE] text-[#0369A1]' : ''
                }`}
              >
                <LogIn className="h-[18px] w-[18px]" aria-hidden="true" />
              </span>
              <span>Sign In</span>
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}
