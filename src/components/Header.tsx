import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Heart, Menu, ShieldCheck, ShoppingCart, User, X } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';
import { useAuth } from '@/context/AuthContext';
import { useCatalogue } from '@/context/CatalogueContext';
import { HeaderSearchBar } from './HeaderSearchBar';

interface NavItem {
  label: string;
  to: string;
  highlighted?: boolean;
}

const FALLBACK_CATEGORY_LINKS: NavItem[] = [
  { label: 'Domestic RO Systems', to: '/categories/domestic-ro-systems' },
  { label: 'Domestic Spares & Filters', to: '/categories/domestic-spares-filters' },
  { label: 'Water Dispensers', to: '/categories/water-dispensers' },
];

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const { totalItems } = useCart();
  const { totalItems: wishlistCount } = useWishlist();
  const { user, isAdmin } = useAuth();
  const { categories } = useCatalogue();
  const location = useLocation();

  const navItems: NavItem[] = React.useMemo(() => {
    const categoryItems: NavItem[] =
      categories.length > 0
        ? categories.slice(0, 6).map((cat) => ({
            label: cat.name,
            to: `/categories/${cat.slug}`,
          }))
        : FALLBACK_CATEGORY_LINKS;

    return [
      { label: 'All Products', to: '/products', highlighted: true },
      ...categoryItems,
      { label: 'Brands', to: '/brands' },
    ];
  }, [categories]);

  // Keep header search input synced when navigating to /products?q=...
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const q = params.get('q') || '';
    if (location.pathname === '/products') {
      setSearchTerm(q);
    }
  }, [location.pathname, location.search]);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname, location.search]);

  return (
    <header className="sticky top-0 z-40 bg-white">
      {/* Row 1: White utility bar (Logo, Search, Account, Cart, Guidance CTA) */}
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-3 border-b border-slate-200/80 py-3 sm:gap-5 sm:py-3.5 lg:gap-8 lg:py-4">
          {/* Left: Website Logo */}
          <Link
            to="/"
            aria-label="Auro Water home"
            title="Auro Water"
            className="flex shrink-0 items-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1] focus-visible:ring-offset-2"
          >
            <img
              src="/images/ultra-groups-logo.webp"
              alt="Ultra Groups"
              className="h-8 w-auto max-w-[145px] object-contain sm:h-9 sm:max-w-[175px] lg:h-11 lg:max-w-[200px]"
            />
          </Link>

          {/* Center: Wide Desktop Search Field */}
          <div className="hidden flex-1 justify-center lg:flex">
            <HeaderSearchBar
              variant="desktop"
              value={searchTerm}
              onChange={setSearchTerm}
              onAfterNavigate={() => setMobileMenuOpen(false)}
            />
          </div>

          {/* Right: Desktop Account Icon, Admin Badge (if admin), Cart Icon & Guidance CTA */}
          <div className="hidden shrink-0 items-center gap-2.5 lg:flex">
            {isAdmin && (
              <Link
                to="/admin"
                className="inline-flex h-11 items-center gap-1.5 rounded-full border border-[#0369A1]/30 bg-[#E0F2FE] px-3.5 text-xs font-bold text-[#0369A1] transition-colors hover:bg-[#0369A1] hover:text-white"
              >
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                <span>Admin Panel</span>
              </Link>
            )}

            <Link
              to={user ? '/account' : '/auth/signin'}
              aria-label={user ? `Account (${user.fullName})` : 'Sign in to your account'}
              title={user ? `${user.fullName} (${user.role})` : 'Account / Sign In'}
              className={`inline-flex h-11 items-center justify-center gap-2 rounded-full border px-3.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1] focus-visible:ring-offset-2 ${
                user
                  ? 'border-[#0369A1]/30 bg-[#F7FAFF] text-[#0369A1] hover:bg-[#E0F2FE]'
                  : 'border-slate-200 text-[#172338] hover:border-[#0369A1]/40 hover:bg-[#E0F2FE] hover:text-[#0369A1]'
              }`}
            >
              <User className="h-4 w-4" aria-hidden="true" />
              <span>{user ? user.fullName.split(' ')[0] : 'Sign In'}</span>
            </Link>

            <Link
              to="/wishlist"
              aria-label={`Wishlist with ${wishlistCount} ${wishlistCount === 1 ? 'item' : 'items'}`}
              title="Wishlist"
              className="relative inline-flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 text-[#172338] transition-colors hover:border-[#FF4208]/40 hover:bg-orange-50/70 hover:text-[#FF4208] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1] focus-visible:ring-offset-2"
            >
              <Heart
                className={`h-5 w-5 ${wishlistCount > 0 ? 'fill-[#FF4208] text-[#FF4208]' : ''}`}
                aria-hidden="true"
              />
              {wishlistCount > 0 && (
                <span className="absolute -right-1 -top-1 inline-flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-[#FF4208] px-1 text-[11px] font-bold text-white shadow-sm">
                  {wishlistCount}
                </span>
              )}
            </Link>

            <Link
              to="/cart"
              aria-label={`Shopping cart with ${totalItems} ${totalItems === 1 ? 'item' : 'items'}`}
              title="Cart"
              className="relative inline-flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 text-[#172338] transition-colors hover:border-[#0369A1]/40 hover:bg-[#E0F2FE] hover:text-[#0369A1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1] focus-visible:ring-offset-2"
            >
              <ShoppingCart className="h-5 w-5" aria-hidden="true" />
              {totalItems > 0 && (
                <span className="absolute -right-1 -top-1 inline-flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-[#009B1C] px-1 text-[11px] font-bold text-white shadow-sm">
                  {totalItems}
                </span>
              )}
            </Link>

            <Link
              to="/enquiry"
              className="ml-1 inline-flex h-11 items-center justify-center rounded-lg bg-[#0369A1] px-5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#075985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1] focus-visible:ring-offset-2"
            >
              Get Product Guidance
            </Link>
          </div>

          {/* Mobile Right Controls: Guidance CTA, Cart & Menu Button */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2 lg:hidden">
            <Link
              to="/enquiry"
              className="inline-flex items-center justify-center whitespace-nowrap rounded-lg bg-[#0369A1] px-2.5 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#075985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1] focus-visible:ring-offset-1 sm:px-3.5 sm:text-sm"
            >
              <span className="sm:hidden">Guidance</span>
              <span className="hidden sm:inline">Get Product Guidance</span>
            </Link>

            <Link
              to="/wishlist"
              aria-label={`Wishlist with ${wishlistCount} ${wishlistCount === 1 ? 'item' : 'items'}`}
              className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-[#172338] hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1]"
            >
              <Heart
                className={`h-4 w-4 sm:h-5 sm:w-5 ${wishlistCount > 0 ? 'fill-[#FF4208] text-[#FF4208]' : ''}`}
                aria-hidden="true"
              />
              {wishlistCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-[#FF4208] px-1 text-[10px] font-bold text-white">
                  {wishlistCount}
                </span>
              )}
            </Link>

            <Link
              to="/cart"
              aria-label={`Shopping cart with ${totalItems} ${totalItems === 1 ? 'item' : 'items'}`}
              className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-[#172338] hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1]"
            >
              <ShoppingCart className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
              {totalItems > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-[#009B1C] px-1 text-[10px] font-bold text-white">
                  {totalItems}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-category-menu"
              aria-label={mobileMenuOpen ? 'Close category menu' : 'Open category menu'}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-[#172338] hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1]"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Search Bar (Always accessible without horizontal overflow) */}
        <div className="border-t border-slate-100 py-3 lg:hidden">
          <HeaderSearchBar
            variant="mobile"
            value={searchTerm}
            onChange={setSearchTerm}
            onAfterNavigate={() => setMobileMenuOpen(false)}
          />
        </div>
      </div>

      {/* Row 2 (Desktop): Contained Deep Ocean Navy (#0F2942) Navigation Bar aligned with header/content container */}
      <nav
        aria-label="Primary catalogue navigation"
        className="hidden pb-3 pt-2.5 lg:block"
      >
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-2.5 rounded-xl bg-[#0F2942] px-4 py-2.5 shadow-sm lg:gap-3.5">
            {navItems.map((item) => {
              const isActive =
                location.pathname === item.to ||
                (item.to !== '/products' && location.pathname.startsWith(`${item.to}/`));

              if (item.highlighted) {
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    aria-current={isActive ? 'page' : undefined}
                    className={`inline-flex items-center rounded-full px-4 py-2 text-sm font-bold shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0F2942] ${
                      isActive
                        ? 'bg-white text-[#0F2942]'
                        : 'bg-[#0369A1] text-white hover:bg-[#0284C7]'
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              }

              return (
                <Link
                  key={item.to}
                  to={item.to}
                  aria-current={isActive ? 'page' : undefined}
                  className={`inline-flex items-center rounded-full px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] focus-visible:ring-offset-1 focus-visible:ring-offset-[#0F2942] ${
                    isActive
                      ? 'bg-white text-[#0F2942] shadow-sm'
                      : 'text-slate-100 hover:bg-white/12 hover:text-white'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Mobile Collapsible Category Menu */}
      {mobileMenuOpen && (
        <div
          id="mobile-category-menu"
          className="mx-auto max-w-[1440px] px-4 pb-3 pt-1 sm:px-6 lg:hidden"
        >
          <div className="rounded-xl bg-[#0F2942] px-4 pb-4 pt-3 text-white shadow-md">
          <nav aria-label="Mobile category navigation" className="flex flex-col gap-1.5">
            {navItems.map((item) => {
              const isActive = location.pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className={
                    item.highlighted
                      ? isActive
                        ? 'inline-flex w-fit items-center rounded-full bg-white px-4 py-2 text-sm font-bold text-[#0F2942]'
                        : 'inline-flex w-fit items-center rounded-full bg-[#0369A1] px-4 py-2 text-sm font-bold text-white hover:bg-[#0284C7]'
                      : isActive
                        ? 'rounded-lg bg-white px-3 py-2 text-sm font-semibold text-[#0F2942]'
                        : 'rounded-lg px-3 py-2 text-sm font-semibold text-slate-100 hover:bg-white/12 hover:text-white'
                  }
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="mt-3 space-y-2 border-t border-white/20 pt-3">
            {isAdmin && (
              <Link
                to="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#0369A1] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#0284C7]"
              >
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                <span>Admin Management Console</span>
              </Link>
            )}
            <Link
              to={user ? '/account' : '/auth/signin'}
              onClick={() => setMobileMenuOpen(false)}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-white/15 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/25"
            >
              <User className="h-4 w-4" aria-hidden="true" />
              <span>{user ? `My Account (${user.fullName.split(' ')[0]})` : 'Sign In / Sign Up'}</span>
            </Link>
          </div>
          </div>
        </div>
      )}
    </header>
  );
}
