import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Bell,
  CheckCircle2,
  ChevronDown,
  CreditCard,
  Heart,
  LogOut,
  Menu,
  Package,
  ShieldCheck,
  ShoppingCart,
  Truck,
  User,
  X,
} from 'lucide-react';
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
  { label: 'Commercial & Industrial RO', to: '/categories/commercial-industrial-ro' },
  { label: 'Water Dispensers', to: '/categories/water-dispensers' },
];

const MOBILE_CHIP_LABELS: Record<string, string> = {
  'Domestic RO Systems': 'Domestic RO',
  'Domestic Spares & Filters': 'Spares & Filters',
  'Commercial & Industrial RO': 'Commercial RO',
  'Industrial Spares & Membranes': 'Industrial Spares',
};

function getMobileChipLabel(label: string): string {
  return MOBILE_CHIP_LABELS[label] || label;
}

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [notifMenuOpen, setNotifMenuOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const accountMenuRef = useRef<HTMLDivElement>(null);
  const notifMenuRef = useRef<HTMLDivElement>(null);
  const hoverCloseTimerRef = useRef<number | null>(null);
  const navigate = useNavigate();

  const clearHoverCloseTimer = () => {
    if (hoverCloseTimerRef.current !== null) {
      window.clearTimeout(hoverCloseTimerRef.current);
      hoverCloseTimerRef.current = null;
    }
  };

  const openAccountMenu = () => {
    clearHoverCloseTimer();
    setAccountMenuOpen(true);
  };

  const scheduleCloseAccountMenu = () => {
    clearHoverCloseTimer();
    hoverCloseTimerRef.current = window.setTimeout(() => {
      setAccountMenuOpen(false);
    }, 140);
  };

  useEffect(() => {
    return () => clearHoverCloseTimer();
  }, []);
  const { totalItems } = useCart();
  const { totalItems: wishlistCount } = useWishlist();
  const {
    user,
    isAdmin,
    notifications,
    unreadNotificationsCount,
    notificationsLoading,
    notificationsLoaded,
    refreshNotifications,
    markNotificationRead,
    markAllNotificationsRead,
    signOut,
  } = useAuth();
  const { categories } = useCatalogue();
  const location = useLocation();

  const userInitials = React.useMemo(() => {
    if (!user?.fullName) return 'U';
    const parts = user.fullName.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }, [user?.fullName]);

  const userFirstName = React.useMemo(() => {
    if (!user?.fullName) return 'Account';
    return user.fullName.trim().split(/\s+/)[0] || 'Account';
  }, [user?.fullName]);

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

  // Close menus on route change
  useEffect(() => {
    setMobileMenuOpen(false);
    setAccountMenuOpen(false);
    setNotifMenuOpen(false);
  }, [location.pathname, location.search]);

  // Close desktop dropdowns on outside click or Escape
  useEffect(() => {
    if (!accountMenuOpen && !notifMenuOpen) return;
    function handleOutside(e: MouseEvent) {
      if (accountMenuRef.current && !accountMenuRef.current.contains(e.target as Node)) {
        setAccountMenuOpen(false);
      }
      if (notifMenuRef.current && !notifMenuRef.current.contains(e.target as Node)) {
        setNotifMenuOpen(false);
      }
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setAccountMenuOpen(false);
        setNotifMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [accountMenuOpen, notifMenuOpen]);

  // Close mobile drawer on Escape
  useEffect(() => {
    if (!mobileMenuOpen) return;
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    }
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [mobileMenuOpen]);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white lg:border-b-0">
      {/* Row 1: White utility bar (Logo, Search, Account, Cart, Guidance CTA) */}
      <div className="mx-auto max-w-[1440px] px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-2 py-2.5 sm:gap-4 sm:py-3.5 lg:gap-5 lg:border-b lg:border-slate-200/80 lg:py-4 xl:gap-7">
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
              decoding="sync"
              fetchPriority="high"
              className="h-7 w-auto max-w-[125px] object-contain sm:h-9 sm:max-w-[170px] lg:h-10 lg:max-w-[175px] xl:h-11 xl:max-w-[200px]"
            />
          </Link>

          {/* Center: Wide Desktop Search Field */}
          <div className="hidden min-w-0 flex-1 justify-center lg:flex">
            <HeaderSearchBar
              variant="desktop"
              value={searchTerm}
              onChange={setSearchTerm}
              onAfterNavigate={() => setMobileMenuOpen(false)}
            />
          </div>

          {/* Right: Unified Account Menu, Wishlist, Cart & Guidance CTA */}
          <div className="hidden shrink-0 items-center gap-2 xl:gap-2.5 lg:flex">
            {user ? (
              <div
                ref={accountMenuRef}
                onMouseEnter={openAccountMenu}
                onMouseLeave={scheduleCloseAccountMenu}
                className="relative"
              >
                <button
                  type="button"
                  onClick={() => {
                    clearHoverCloseTimer();
                    setAccountMenuOpen((prev) => !prev);
                  }}
                  aria-expanded={accountMenuOpen}
                  aria-haspopup="menu"
                  aria-label={`Account menu for ${user.fullName}`}
                  className={`inline-flex h-11 items-center gap-2 whitespace-nowrap rounded-full border pl-1.5 pr-3 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1] focus-visible:ring-offset-2 ${accountMenuOpen
                    ? 'border-[#0369A1] bg-[#F7FAFF] shadow-sm'
                    : 'border-slate-200 bg-white hover:border-[#0369A1]/45 hover:bg-slate-50/80'
                    }`}
                >
                  <span className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#0F2942] to-[#0369A1] text-xs font-bold tracking-tight text-white shadow-xs">
                    {userInitials}
                    {isAdmin && (
                      <span
                        className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-[#009B1C]"
                        aria-hidden="true"
                      />
                    )}
                  </span>
                  <span className="max-w-[104px] truncate text-xs font-semibold text-[#0B1F33]">
                    My Account
                  </span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 shrink-0 text-slate-400 transition-transform ${accountMenuOpen ? 'rotate-180 text-[#0369A1]' : ''
                      }`}
                    aria-hidden="true"
                  />
                </button>

                {accountMenuOpen && (
                  <div className="absolute right-0 top-full z-50 w-64 pt-2">
                    <div
                      role="menu"
                      aria-label="Account navigation"
                      className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl"
                    >
                      <div className="border-b border-slate-100 bg-slate-50/80 px-4 py-3">
                        <div className="flex items-center justify-between gap-2">
                          <p className="truncate text-sm font-bold text-[#172338]">{user.fullName}</p>
                          {isAdmin && (
                            <span className="shrink-0 rounded-full bg-[#E0F2FE] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#0369A1]">
                              Admin
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 truncate text-xs text-slate-500">
                          {user.email || user.mobileNumber}
                        </p>
                      </div>

                      <div className="space-y-0.5 p-1.5 text-xs font-medium text-slate-700">
                        {isAdmin && (
                          <Link
                            to="/admin"
                            role="menuitem"
                            onClick={() => setAccountMenuOpen(false)}
                            className="flex items-center gap-2.5 rounded-xl bg-[#F0F9FF] px-3 py-2.5 font-semibold text-[#0369A1] transition-colors hover:bg-[#E0F2FE]"
                          >
                            <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                            <span>Admin Panel</span>
                          </Link>
                        )}
                        <Link
                          to="/account"
                          role="menuitem"
                          onClick={() => setAccountMenuOpen(false)}
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2 transition-colors hover:bg-slate-50 hover:text-[#0369A1]"
                        >
                          <User className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                          <span>My Profile</span>
                        </Link>
                        <Link
                          to="/account?section=orders"
                          role="menuitem"
                          onClick={() => setAccountMenuOpen(false)}
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2 transition-colors hover:bg-slate-50 hover:text-[#0369A1]"
                        >
                          <Package className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                          <span>Orders</span>
                        </Link>
                        <Link
                          to="/account?section=notifications"
                          role="menuitem"
                          onClick={() => setAccountMenuOpen(false)}
                          className="flex items-center justify-between gap-2.5 rounded-xl px-3 py-2 transition-colors hover:bg-slate-50 hover:text-[#0369A1]"
                        >
                          <span className="flex items-center gap-2.5">
                            <Bell className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                            <span>Notifications</span>
                          </span>
                          {unreadNotificationsCount > 0 && (
                            <span className="rounded-full bg-[#FF4208] px-1.5 py-0.5 text-[10px] font-bold text-white">
                              {unreadNotificationsCount > 9 ? '9+' : unreadNotificationsCount}
                            </span>
                          )}
                        </Link>
                      </div>

                      <div className="border-t border-slate-100 p-1.5">
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setAccountMenuOpen(false);
                            void signOut().then(() => navigate('/'));
                          }}
                          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-[#FF4208] transition-colors hover:bg-orange-50"
                        >
                          <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
                          <span>Sign Out</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/auth/signin"
                aria-label="My Account — Sign in or register"
                title="My Account"
                className="inline-flex h-11 items-center gap-2 whitespace-nowrap rounded-full border border-slate-200 bg-white pl-2 pr-3.5 text-xs font-semibold text-[#0B1F33] transition-all hover:border-[#0878D1]/45 hover:bg-slate-50/80 hover:text-[#0878D1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0878D1] focus-visible:ring-offset-2"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-100 text-[#0B1F33]">
                  <User className="h-4 w-4" aria-hidden="true" />
                </span>
                <span>My Account</span>
                <ChevronDown className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
              </Link>
            )}

            {user && (
              <div ref={notifMenuRef} className="relative">
                <button
                  type="button"
                  onClick={() => {
                    const next = !notifMenuOpen;
                    setNotifMenuOpen(next);
                    setAccountMenuOpen(false);
                    if (next) void refreshNotifications({ silent: notificationsLoaded });
                  }}
                  aria-label={`Notifications${unreadNotificationsCount > 0 ? ` (${unreadNotificationsCount} unread)` : ''}`}
                  aria-expanded={notifMenuOpen}
                  title="Order Notifications"
                  className={`relative inline-flex h-11 w-11 items-center justify-center rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1] focus-visible:ring-offset-2 ${
                    notifMenuOpen
                      ? 'border-[#0369A1] bg-[#E0F2FE] text-[#0369A1]'
                      : 'border-slate-200 text-[#172338] hover:border-[#0369A1]/40 hover:bg-[#F0F9FF] hover:text-[#0369A1]'
                  }`}
                >
                  <Bell className="h-5 w-5" aria-hidden="true" />
                  {unreadNotificationsCount > 0 && (
                    <span className="absolute -right-1 -top-1 inline-flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-[#FF4208] px-1 text-[11px] font-bold text-white shadow-sm">
                      {unreadNotificationsCount > 9 ? '9+' : unreadNotificationsCount}
                    </span>
                  )}
                </button>

                {notifMenuOpen && (
                  <div className="absolute right-0 top-full z-50 w-80 pt-2 sm:w-96">
                    <div
                      role="region"
                      aria-label="Order notifications"
                      className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl"
                    >
                      <div className="flex items-center justify-between gap-2 border-b border-slate-100 bg-slate-50/80 px-4 py-3">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-[#172338]">Order Updates</span>
                          {unreadNotificationsCount > 0 && (
                            <span className="rounded-full bg-[#FF4208] px-1.5 py-0.5 text-[10px] font-bold text-white">
                              {unreadNotificationsCount} new
                            </span>
                          )}
                        </div>
                        {unreadNotificationsCount > 0 && (
                          <button
                            type="button"
                            onClick={() => void markAllNotificationsRead()}
                            className="text-[11px] font-semibold text-[#0369A1] hover:underline"
                          >
                            Mark all read
                          </button>
                        )}
                      </div>

                      <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                        {!notificationsLoaded && notificationsLoading && notifications.length === 0 ? (
                          <p className="px-4 py-6 text-center text-xs text-slate-500">
                            Loading updates...
                          </p>
                        ) : notifications.length === 0 ? (
                          <p className="px-4 py-6 text-center text-xs text-slate-500">
                            No order updates yet. Updates on orders, payments, and tracking will appear here.
                          </p>
                        ) : (
                          notifications.slice(0, 6).map((n) => {
                            const Icon =
                              n.eventType === 'tracking_updated'
                                ? Truck
                                : n.eventType === 'payment_paid'
                                  ? CheckCircle2
                                  : n.eventType === 'payment_failed'
                                    ? AlertCircle
                                    : n.eventType === 'payment_updated'
                                      ? CreditCard
                                      : Package;
                            const iconTone =
                              n.eventType === 'payment_failed'
                                ? 'bg-orange-50 text-[#C93000]'
                                : n.eventType === 'payment_paid'
                                  ? 'bg-[#ECFDF0] text-[#007B16]'
                                  : n.eventType === 'tracking_updated'
                                    ? 'bg-amber-50 text-amber-700'
                                    : 'bg-[#E0F2FE] text-[#0369A1]';
                            return (
                              <button
                                key={n.id}
                                type="button"
                                onClick={() => {
                                  if (!n.isRead) void markNotificationRead(n.id);
                                  setNotifMenuOpen(false);
                                  navigate(
                                    n.orderNumber
                                      ? `/account/orders/${encodeURIComponent(n.orderNumber)}`
                                      : '/account?section=notifications'
                                  );
                                }}
                                className={`flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-slate-50 ${
                                  !n.isRead ? 'bg-[#F0F9FF]/60' : 'bg-white'
                                }`}
                              >
                                <span
                                  className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${iconTone}`}
                                >
                                  <Icon className="h-4 w-4" aria-hidden="true" />
                                </span>
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-start justify-between gap-2">
                                    <p className="truncate text-xs font-bold text-[#172338]">
                                      {n.title}
                                    </p>
                                    {!n.isRead && (
                                      <span
                                        className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#0369A1]"
                                        aria-hidden="true"
                                      />
                                    )}
                                  </div>
                                  <p className="mt-0.5 line-clamp-2 text-[11px] text-slate-600">
                                    {n.message}
                                  </p>
                                  <p className="mt-1 text-[10px] text-slate-400">
                                    {new Date(n.createdAt).toLocaleString('en-IN', {
                                      day: '2-digit',
                                      month: 'short',
                                      hour: '2-digit',
                                      minute: '2-digit',
                                    })}
                                  </p>
                                </div>
                              </button>
                            );
                          })
                        )}
                      </div>

                      <div className="border-t border-slate-100 bg-slate-50/70 p-2">
                        <Link
                          to="/account?section=notifications"
                          onClick={() => setNotifMenuOpen(false)}
                          className="block rounded-xl px-3 py-2 text-center text-xs font-semibold text-[#0369A1] hover:bg-white"
                        >
                          View all notifications →
                        </Link>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {user && (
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
            )}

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
              className="ml-0.5 inline-flex h-11 shrink-0 items-center justify-center whitespace-nowrap rounded-xl bg-[#0878D1] px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#0663AE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0878D1] focus-visible:ring-offset-2 xl:px-5"
            >
              Get Product Guidance
            </Link>
          </div>

          {/* Mobile Right Controls: Guidance CTA, Cart & Menu Button */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2 lg:hidden">
            <Link
              to="/enquiry"
              className="inline-flex min-h-[38px] items-center justify-center whitespace-nowrap rounded-lg bg-[#0369A1] px-2.5 py-1.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#075985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1] focus-visible:ring-offset-1 sm:px-3.5 sm:text-sm"
            >
              <span className="sm:hidden">Guidance</span>
              <span className="hidden sm:inline">Get Product Guidance</span>
            </Link>

            {user && (
              <Link
                to="/cart"
                aria-label={`Shopping cart with ${totalItems} ${totalItems === 1 ? 'item' : 'items'}`}
                className="relative inline-flex h-[38px] w-[38px] items-center justify-center rounded-lg border border-slate-200 text-[#172338] hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1]"
              >
                <ShoppingCart className="h-[18px] w-[18px] sm:h-5 sm:w-5" aria-hidden="true" />
                {totalItems > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-[#009B1C] px-1 text-[10px] font-bold text-white">
                    {totalItems}
                  </span>
                )}
              </Link>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation-drawer"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="inline-flex h-[38px] w-[38px] items-center justify-center rounded-lg border border-slate-200 text-[#172338] hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1]"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Search Bar */}
        <div className="border-t border-slate-100 py-2.5 lg:hidden">
          <HeaderSearchBar
            variant="mobile"
            value={searchTerm}
            onChange={setSearchTerm}
            onAfterNavigate={() => setMobileMenuOpen(false)}
          />
        </div>

        {/* Mobile Horizontal Category Chips (hidden on product detail pages to keep focus on product gallery & specs) */}
        {!(
          location.pathname.startsWith('/products/') &&
          location.pathname.length > '/products/'.length
        ) && (
          <nav
            aria-label="Mobile quick category chips"
            className="no-scrollbar -mx-3 flex items-center gap-2 overflow-x-auto px-3 pb-2.5 pt-0.5 sm:-mx-6 sm:px-6 lg:hidden"
          >
            {navItems.map((item) => {
              const isActive =
                location.pathname === item.to ||
                (item.to !== '/products' && location.pathname.startsWith(`${item.to}/`));

              return (
                <Link
                  key={item.to}
                  to={item.to}
                  aria-current={isActive ? 'page' : undefined}
                  className={`inline-flex shrink-0 items-center whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1] ${
                    isActive
                      ? 'bg-[#0F2942] text-white shadow-xs'
                      : item.highlighted
                        ? 'bg-[#0369A1] text-white shadow-xs hover:bg-[#075985]'
                        : 'border border-slate-200 bg-slate-50 text-slate-600 hover:border-[#0369A1]/40 hover:bg-[#E0F2FE]/60 hover:text-[#0369A1]'
                  }`}
                >
                  {getMobileChipLabel(item.label)}
                </Link>
              );
            })}
          </nav>
        )}
      </div>

      {/* Row 2 (Desktop): Contained Deep Navy (#0B1F33) Navigation Bar aligned with header/content container */}
      <nav
        aria-label="Primary catalogue navigation"
        className="hidden pb-3 pt-2.5 lg:block"
      >
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#0B1F33] px-3.5 py-2 shadow-sm">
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
                    className={`inline-flex items-center rounded-full px-5 py-2 text-sm font-bold shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B1F33] ${isActive
                      ? 'bg-white text-[#0B1F33]'
                      : 'bg-[#0878D1] text-white hover:bg-[#0284C7]'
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
                  className={`inline-flex items-center rounded-full px-3.5 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] focus-visible:ring-offset-1 focus-visible:ring-offset-[#0B1F33] ${isActive
                    ? 'bg-white text-[#0B1F33] shadow-sm'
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

      {/* Mobile Slide-Over Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            aria-hidden="true"
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
          />
          <div
            id="mobile-navigation-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation menu"
            className="relative ml-auto flex h-full w-full max-w-xs flex-col overflow-y-auto bg-[#0F2942] px-4 pb-6 pt-4 text-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/15 pb-3">
              <span className="font-display text-base font-bold tracking-tight text-white">
                Browse Auro Water
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-white hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <nav aria-label="Mobile category navigation" className="mt-4 flex flex-col gap-1.5">
              {navItems.map((item) => {
                const isActive =
                  location.pathname === item.to ||
                  (item.to !== '/products' && location.pathname.startsWith(`${item.to}/`));
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileMenuOpen(false)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                      isActive
                        ? 'bg-white text-[#0F2942]'
                        : item.highlighted
                          ? 'bg-[#0369A1] text-white hover:bg-[#0284C7]'
                          : 'text-slate-100 hover:bg-white/12 hover:text-white'
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            <div className="mt-5 space-y-2 border-t border-white/15 pt-4">
              {isAdmin && (
                <Link
                  to="/admin"
                  onClick={() => setMobileMenuOpen(false)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0369A1] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#0284C7]"
                >
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  <span>Admin Panel</span>
                </Link>
              )}

              <Link
                to={user ? '/account' : '/auth/signin'}
                onClick={() => setMobileMenuOpen(false)}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white/15 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/25"
              >
                <User className="h-4 w-4" aria-hidden="true" />
                <span>{user ? `My Account (${userFirstName})` : 'Sign In / Sign Up'}</span>
              </Link>

              {user && (
                <Link
                  to="/account?section=notifications"
                  onClick={() => setMobileMenuOpen(false)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white/10 px-4 py-2 text-xs font-semibold text-white hover:bg-white/20"
                >
                  <Bell className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    Notifications
                    {unreadNotificationsCount > 0 ? ` (${unreadNotificationsCount})` : ''}
                  </span>
                </Link>
              )}

              {user && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    void signOut().then(() => navigate('/'));
                  }}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/20 px-4 py-2 text-xs font-semibold text-orange-200 hover:bg-white/10"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Sign Out</span>
                </button>
              )}
            </div>

            <div className="mt-auto border-t border-white/15 pt-4 text-xs text-slate-300">
              <div className="flex flex-wrap gap-3">
                <Link to="/enquiry" onClick={() => setMobileMenuOpen(false)} className="hover:text-white">
                  Product Guidance
                </Link>
                <Link to="/contact" onClick={() => setMobileMenuOpen(false)} className="hover:text-white">
                  Contact Us
                </Link>
                <Link to="/help" onClick={() => setMobileMenuOpen(false)} className="hover:text-white">
                  Help
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
