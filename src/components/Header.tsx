import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, Search, ShoppingCart, User, X } from 'lucide-react';
import { BrandMark } from './BrandMark';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';

interface NavItem {
  label: string;
  to: string;
  highlighted?: boolean;
  isHelpAnchor?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { label: 'All Products', to: '/products', highlighted: true },
  { label: 'Home Purifiers', to: '/products?segment=domestic' },
  { label: 'Commercial Systems', to: '/categories/commercial-industrial-ro' },
  { label: 'Filters & Parts', to: '/products?segment=spares' },
  { label: 'Brands', to: '/brands' },
  { label: 'Help', to: '/#faq', isHelpAnchor: true },
];

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const { totalItems } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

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

  function handleSearchSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = searchTerm.trim();
    if (trimmed) {
      navigate(`/products?q=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/products');
    }
    setMobileMenuOpen(false);
  }

  function handleHelpClick(e: React.MouseEvent<HTMLAnchorElement>) {
    setMobileMenuOpen(false);
    if (location.pathname === '/') {
      const faqEl = document.getElementById('faq');
      if (faqEl) {
        e.preventDefault();
        faqEl.scrollIntoView({ behavior: 'smooth' });
      }
    } else {
      e.preventDefault();
      navigate('/');
      setTimeout(() => {
        document.getElementById('faq')?.scrollIntoView({ behavior: 'smooth' });
      }, 120);
    }
  }

  return (
    <header className="sticky top-0 z-40 bg-white shadow-sm">
      {/* Row 1: White utility bar (Logo, Search, Account, Cart, Guidance CTA) */}
      <div className="border-b border-slate-200/80">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3 px-4 py-3 sm:gap-5 sm:px-6 lg:gap-8 lg:px-8">
          {/* Left: Auro Water Logo & Subtitle */}
          <Link
            to="/"
            className="flex shrink-0 items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0061FE] focus-visible:ring-offset-2 sm:gap-3"
          >
            <BrandMark className="h-9 w-9 shrink-0 sm:h-10 sm:w-10" />
            <div className="leading-tight">
              <span className="block font-display text-base font-bold tracking-tight text-[#172338] sm:text-lg">
                Auro Water
              </span>
              <span className="block text-[11px] font-medium tracking-wide text-slate-500">
                Water Treatment Catalogue
              </span>
            </div>
          </Link>

          {/* Center: Wide Desktop Search Field */}
          <form
            role="search"
            aria-label="Search products or brands"
            onSubmit={handleSearchSubmit}
            className="hidden flex-1 justify-center lg:flex"
          >
            <div className="relative w-full max-w-2xl">
              <label htmlFor="desktop-header-search" className="sr-only">
                Search products or brands
              </label>
              <Search
                className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="desktop-header-search"
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search products or brands"
                className="w-full rounded-full border border-slate-300 bg-slate-50/70 py-2.5 pl-11 pr-24 text-sm text-[#172338] placeholder:text-slate-400 transition-colors focus:border-[#0061FE] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0061FE]/20"
              />
              <button
                type="submit"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-full bg-[#172338] px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#0061FE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0061FE] focus-visible:ring-offset-1"
              >
                Search
              </button>
            </div>
          </form>

          {/* Right: Desktop Account Icon, Cart Icon & Guidance CTA */}
          <div className="hidden shrink-0 items-center gap-2 lg:flex">
            <Link
              to={user ? '/account' : '/auth/signin'}
              aria-label={user ? `Account (${user.fullName})` : 'Sign in to your account'}
              title={user ? user.fullName : 'Account / Sign In'}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 text-[#172338] transition-colors hover:border-[#0061FE]/40 hover:bg-[#EEF4FF] hover:text-[#0061FE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0061FE] focus-visible:ring-offset-2"
            >
              <User className="h-5 w-5" aria-hidden="true" />
            </Link>

            <Link
              to="/cart"
              aria-label={`Shopping cart with ${totalItems} ${totalItems === 1 ? 'item' : 'items'}`}
              title="Cart"
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 text-[#172338] transition-colors hover:border-[#0061FE]/40 hover:bg-[#EEF4FF] hover:text-[#0061FE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0061FE] focus-visible:ring-offset-2"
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
              className="ml-1 inline-flex items-center justify-center rounded-lg bg-[#0061FE] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#004AC4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0061FE] focus-visible:ring-offset-2"
            >
              Get Product Guidance
            </Link>
          </div>

          {/* Mobile Right Controls: Guidance CTA, Cart & Menu Button */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2 lg:hidden">
            <Link
              to="/enquiry"
              className="inline-flex items-center justify-center whitespace-nowrap rounded-lg bg-[#0061FE] px-2.5 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#004AC4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0061FE] focus-visible:ring-offset-1 sm:px-3.5 sm:text-sm"
            >
              <span className="sm:hidden">Guidance</span>
              <span className="hidden sm:inline">Get Product Guidance</span>
            </Link>

            <Link
              to="/cart"
              aria-label={`Shopping cart with ${totalItems} ${totalItems === 1 ? 'item' : 'items'}`}
              className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-[#172338] hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0061FE]"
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
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-[#172338] hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0061FE]"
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
        <div className="border-t border-slate-100 px-4 py-2.5 sm:px-6 lg:hidden">
          <form
            role="search"
            aria-label="Search products or brands"
            onSubmit={handleSearchSubmit}
            className="relative w-full"
          >
            <label htmlFor="mobile-header-search" className="sr-only">
              Search products or brands
            </label>
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="mobile-header-search"
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search products or brands"
              className="w-full rounded-full border border-slate-300 bg-slate-50/70 py-2 pl-10 pr-20 text-sm text-[#172338] placeholder:text-slate-400 focus:border-[#0061FE] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0061FE]/20"
            />
            <button
              type="submit"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-full bg-[#172338] px-3 py-1 text-xs font-semibold text-white hover:bg-[#0061FE]"
            >
              Search
            </button>
          </form>
        </div>
      </div>

      {/* Row 2 (Desktop): Full-width Royal Blue (#0061FE) Navigation Bar */}
      <nav
        aria-label="Primary catalogue navigation"
        className="hidden bg-[#0061FE] lg:block"
      >
        <div className="mx-auto flex max-w-[1440px] items-center gap-2 px-4 py-2.5 sm:px-6 lg:gap-4 lg:px-8">
          {NAV_ITEMS.map((item) => {
            if (item.highlighted) {
              return (
                <Link
                  key={item.label}
                  to={item.to}
                  className="inline-flex items-center rounded-full bg-[#FFD101] px-4 py-1.5 text-sm font-bold text-[#172338] shadow-sm transition-transform hover:brightness-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0061FE]"
                >
                  {item.label}
                </Link>
              );
            }

            return (
              <Link
                key={item.label}
                to={item.to}
                onClick={item.isHelpAnchor ? handleHelpClick : undefined}
                className="inline-flex items-center rounded-full px-3.5 py-1.5 text-sm font-semibold text-white transition-colors hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD101] focus-visible:ring-offset-1 focus-visible:ring-offset-[#0061FE]"
              >
                {item.label}
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Mobile Collapsible Category Menu */}
      {mobileMenuOpen && (
        <div
          id="mobile-category-menu"
          className="border-t border-[#004AC4] bg-[#0061FE] px-4 pb-4 pt-3 text-white shadow-md lg:hidden"
        >
          <nav aria-label="Mobile category navigation" className="flex flex-col gap-1.5">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.label}
                to={item.to}
                onClick={item.isHelpAnchor ? handleHelpClick : () => setMobileMenuOpen(false)}
                className={
                  item.highlighted
                    ? 'inline-flex w-fit items-center rounded-full bg-[#FFD101] px-4 py-2 text-sm font-bold text-[#172338]'
                    : 'rounded-lg px-3 py-2 text-sm font-semibold text-white hover:bg-white/15'
                }
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="mt-3 border-t border-white/20 pt-3">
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
      )}
    </header>
  );
}
