import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X, ShoppingCart, User } from 'lucide-react';
import { BrandMark } from './BrandMark';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';

const NAV_LINKS = [
  { href: '/products', label: 'Products' },
  { href: '/categories', label: 'Categories' },
  { href: '/brands', label: 'Brands' },
  // { href: '/b2b', label: 'B2B Services' }, // B2B temporarily disabled
  { href: '/#faq', label: 'FAQ' },
];

export function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { totalItems } = useCart();
  const { user } = useAuth();

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Brand Identity */}
        <Link to="/" className="flex items-center gap-3 focus-visible:rounded-lg">
          <BrandMark className="h-9 w-9 shrink-0" />
          <div className="leading-tight">
            <span className="block font-display text-lg font-bold tracking-tight text-slate-900">
              Auro Water
            </span>
            <span className="block text-[11px] font-medium tracking-wide text-[#8B8B8B]">
              Water Treatment Catalogue
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-6 lg:flex">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              to={item.href}
              className="text-sm font-medium text-slate-700 transition-colors hover:text-[#0061FE]"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Desktop Actions */}
        <div className="hidden items-center gap-2.5 lg:flex">
          <Link
            to="/cart"
            className="relative inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:border-[#0061FE]/40 hover:text-[#0061FE]"
            aria-label={`Shopping cart with ${totalItems} items`}
          >
            <ShoppingCart className="h-4 w-4" aria-hidden="true" />
            <span>Cart</span>
            {totalItems > 0 && (
              <span className="inline-flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-[#009B1C] px-1.5 text-[11px] font-bold text-white">
                {totalItems}
              </span>
            )}
          </Link>

          {user ? (
            <Link
              to="/account"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:border-[#0061FE]/40 hover:text-[#0061FE]"
            >
              <User className="h-4 w-4 text-[#0061FE]" aria-hidden="true" />
              <span className="max-w-[110px] truncate">{user.fullName.split(' ')[0]}</span>
            </Link>
          ) : (
            <Link
              to="/auth/signin"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:border-[#0061FE]/40 hover:text-[#0061FE]"
            >
              <User className="h-4 w-4" aria-hidden="true" />
              <span>Sign In</span>
            </Link>
          )}

          <Link
            to="/enquiry"
            className="inline-flex items-center justify-center rounded-lg bg-[#0061FE] px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#004AC4]"
          >
            Get Product Guidance
          </Link>
        </div>

        {/* Mobile Cart + Menu Button */}
        <div className="flex items-center gap-2 lg:hidden">
          <Link
            to="/cart"
            className="relative inline-flex items-center justify-center rounded-lg border border-slate-200 p-2 text-slate-700"
            aria-label={`Cart (${totalItems} items)`}
          >
            <ShoppingCart className="h-5 w-5" />
            {totalItems > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-[#009B1C] px-1 text-[10px] font-bold text-white">
                {totalItems}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex items-center justify-center rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-50"
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-menu"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Nav Drawer */}
      {mobileOpen && (
        <div id="mobile-nav-menu" className="border-t border-slate-200 bg-white px-4 pb-5 pt-3 lg:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                to={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-50 hover:text-[#0061FE]"
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="mt-4 flex flex-col gap-2.5 border-t border-slate-100 pt-4">
            <Link
              to={user ? '/account' : '/auth/signin'}
              onClick={() => setMobileOpen(false)}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-800"
            >
              <User className="h-4 w-4 text-[#0061FE]" />
              {user ? `Account (${user.fullName.split(' ')[0]})` : 'Sign In / Sign Up'}
            </Link>
            <Link
              to="/enquiry"
              onClick={() => setMobileOpen(false)}
              className="inline-flex items-center justify-center rounded-lg bg-[#0061FE] px-4 py-2.5 text-sm font-semibold text-white"
            >
              Get Product Guidance
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
