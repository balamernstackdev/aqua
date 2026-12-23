import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Bell,
  Building2,
  CheckCircle2,
  ChevronDown,
  CreditCard,
  Droplets,
  Headphones,
  Heart,
  LayoutGrid,
  LogOut,
  Menu,
  Package,
  Phone,
  ShieldCheck,
  ShoppingCart,
  Tag,
  Truck,
  User,
  X,
} from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';
import { useAuth } from '@/context/AuthContext';
import { useCatalogue } from '@/context/CatalogueContext';
import { HeaderSearchBar } from './HeaderSearchBar';
import { MainNavigation } from './navigation/MainNavigation';
import { MobileCategoryNavigation } from './navigation/MobileCategoryNavigation';
import { renderNavIcon } from './navigation/NavigationItem';

interface NavItem {
  label: string;
  to: string;
  highlighted?: boolean;
}

const FALLBACK_CATEGORY_LINKS: NavItem[] = [
  { label: 'Domestic RO Systems', to: '/categories/domestic-ro-systems' },
  { label: 'Commercial & Industrial RO', to: '/categories/commercial-industrial-ro' },
  { label: 'Water Dispensers', to: '/categories/water-dispensers' },
];

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [notifMenuOpen, setNotifMenuOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const accountMenuRef = useRef<HTMLDivElement>(null);
  const notifMenuRef = useRef<HTMLDivElement>(null);
  const drawerCloseBtnRef = useRef<HTMLButtonElement>(null);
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
      { label: 'Contact Us', to: '/contact' },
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

  // Close mobile drawer on Escape, lock body scroll, and focus close button
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const focusTimer = window.setTimeout(() => {
      drawerCloseBtnRef.current?.focus();
    }, 30);
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    }
    document.addEventListener('keydown', handleKey);
    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', handleKey);
    };
  }, [mobileMenuOpen]);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white lg:border-b-0">
      {/* Row 1: White utility bar (Logo, Search, Account, Cart, Guidance CTA) */}
      <div className="mx-auto max-w-[1440px] px-3 sm:px-6 lg:px-8">
        <div className="flex h-[60px] items-center justify-between gap-1.5 sm:h-[64px] sm:gap-4 lg:h-auto lg:gap-5 lg:border-b lg:border-slate-200/80 lg:py-4 xl:gap-7">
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
              className="h-7 w-auto max-w-[104px] object-contain min-[360px]:max-w-[120px] sm:h-8 sm:max-w-[155px] lg:h-10 lg:max-w-[175px] xl:h-11 xl:max-w-[200px]"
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

          {/* Mobile Right Controls: Guidance, Wishlist, Cart & Menu (44px touch targets) */}
          <div className="flex shrink-0 items-center gap-0.5 min-[360px]:gap-1 sm:gap-2 lg:hidden">
            <Link
              to="/enquiry"
              aria-label="Get Product Guidance"
              title="Get Product Guidance"
              className="inline-flex h-11 min-w-[44px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-gradient-to-r from-[#0056D6] to-[#007BFF] text-[12.5px] font-semibold text-white shadow-[0_4px_12px_-4px_rgba(0,86,214,0.55)] transition-colors hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007BFF] focus-visible:ring-offset-1 sm:px-3.5 sm:text-[13px]"
            >
              <Headphones className="h-[19px] w-[19px] shrink-0 sm:h-4 sm:w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Guidance</span>
            </Link>

            <Link
              to="/wishlist"
              aria-label={`Wishlist with ${wishlistCount} ${wishlistCount === 1 ? 'item' : 'items'}`}
              title="Wishlist"
              className="relative inline-flex h-11 w-11 items-center justify-center rounded-xl text-[#0B2038] transition-colors hover:bg-[#EAF7FF] hover:text-[#FF4208] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007BFF] sm:border sm:border-slate-200"
            >
              <Heart
                className={`h-[20px] w-[20px] ${wishlistCount > 0 ? 'fill-[#FF4208] text-[#FF4208]' : ''}`}
                aria-hidden="true"
              />
              {wishlistCount > 0 && (
                <span className="absolute right-1 top-1 flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-[#FF4208] px-1 text-[10px] font-bold text-white shadow-xs">
                  {wishlistCount > 9 ? '9+' : wishlistCount}
                </span>
              )}
            </Link>

            <Link
              to="/cart"
              aria-label={`Shopping cart with ${totalItems} ${totalItems === 1 ? 'item' : 'items'}`}
              title="Cart"
              className="relative inline-flex h-11 w-11 items-center justify-center rounded-xl text-[#0B2038] transition-colors hover:bg-[#EAF7FF] hover:text-[#0056D6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007BFF] sm:border sm:border-slate-200"
            >
              <ShoppingCart className="h-[20px] w-[20px]" aria-hidden="true" />
              {totalItems > 0 && (
                <span className="absolute right-1 top-1 flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-[#16A34A] px-1 text-[10px] font-bold text-white shadow-xs">
                  {totalItems > 9 ? '9+' : totalItems}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation-drawer"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-[#0B2038] transition-colors hover:bg-[#EAF7FF] hover:text-[#0056D6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007BFF] sm:border sm:border-slate-200"
            >
              {mobileMenuOpen ? (
                <X className="h-[22px] w-[22px]" aria-hidden="true" />
              ) : (
                <Menu className="h-[22px] w-[22px]" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Search Bar */}
        <div className="border-t border-slate-100/90 py-2 lg:hidden">
          <HeaderSearchBar
            variant="mobile"
            value={searchTerm}
            onChange={setSearchTerm}
            onAfterNavigate={() => setMobileMenuOpen(false)}
          />
        </div>

        {/* Mobile Horizontal Gradient Category Navigation (hidden on product detail pages) */}
        {!(
          location.pathname.startsWith('/products/') &&
          location.pathname.length > '/products/'.length
        ) && (
          <MobileCategoryNavigation items={navItems} pathname={location.pathname} />
        )}
      </div>

      {/* Row 2 (Desktop): Animated Blue-to-Teal Gradient Navigation Bar */}
      <MainNavigation items={navItems} pathname={location.pathname} />

      {/* Mobile Slide-Over Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            aria-hidden="true"
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 bg-[#0B2038]/50 backdrop-blur-[2px]"
          />
          <div
            id="mobile-navigation-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation menu"
            className="relative ml-auto flex h-full w-full max-w-[300px] flex-col overflow-y-auto bg-white text-[#0B2038] shadow-2xl"
          >
            {/* Top Brand Bar with Original Logo */}
            <div className="flex h-[60px] shrink-0 items-center justify-between border-b border-[#D6E8F5] bg-[#F5FAFF] px-4">
              <Link
                to="/"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center"
              >
                <img
                  src="/images/ultra-groups-logo.webp"
                  alt="Ultra Groups"
                  className="h-7 w-auto max-w-[128px] object-contain"
                />
              </Link>
              <button
                ref={drawerCloseBtnRef}
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#D6E8F5] bg-white text-[#0B2038] hover:bg-[#EAF7FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007BFF]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {/* Signed-in Account Info Card */}
            {user && (
              <Link
                to="/account"
                onClick={() => setMobileMenuOpen(false)}
                className="mx-3 mt-3 flex items-center gap-3 rounded-xl border border-[#D6E8F5] bg-gradient-to-r from-[#F0F9FF] to-[#E6F4FF] p-3"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#0B2038] to-[#007BFF] text-xs font-bold text-white shadow-xs">
                  {userInitials}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13.5px] font-bold text-[#0B2038]">
                    {user.fullName}
                  </p>
                  <p className="truncate text-[11px] text-[#64748B]">
                    {user.email || user.mobileNumber}
                  </p>
                </div>
              </Link>
            )}

            {/* Quick Action Tiles: Wishlist, Cart, Guidance */}
            <div className="mx-3 mt-3 grid grid-cols-3 gap-2">
              <Link
                to="/wishlist"
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-[54px] flex-col items-center justify-center gap-1 rounded-xl border border-[#D6E8F5] bg-[#F8FBFF] px-2 py-2 text-[11px] font-semibold text-[#0B2038] hover:border-[#7DD3FC]"
              >
                <span className="relative">
                  <Heart
                    className={`h-4 w-4 ${wishlistCount > 0 ? 'fill-[#FF4208] text-[#FF4208]' : 'text-[#007BFF]'}`}
                    aria-hidden="true"
                  />
                  {wishlistCount > 0 && (
                    <span className="absolute -right-2 -top-1.5 flex h-3.5 min-w-[14px] items-center justify-center rounded-full bg-[#FF4208] px-0.5 text-[9px] font-bold text-white">
                      {wishlistCount}
                    </span>
                  )}
                </span>
                <span>Wishlist</span>
              </Link>
              <Link
                to="/cart"
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-[54px] flex-col items-center justify-center gap-1 rounded-xl border border-[#D6E8F5] bg-[#F8FBFF] px-2 py-2 text-[11px] font-semibold text-[#0B2038] hover:border-[#7DD3FC]"
              >
                <span className="relative">
                  <ShoppingCart className="h-4 w-4 text-[#007BFF]" aria-hidden="true" />
                  {totalItems > 0 && (
                    <span className="absolute -right-2 -top-1.5 flex h-3.5 min-w-[14px] items-center justify-center rounded-full bg-[#16A34A] px-0.5 text-[9px] font-bold text-white">
                      {totalItems}
                    </span>
                  )}
                </span>
                <span>Cart</span>
              </Link>
              <Link
                to="/enquiry"
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-[54px] flex-col items-center justify-center gap-1 rounded-xl border border-[#BAE6FD] bg-[#EAF7FF] px-2 py-2 text-[11px] font-semibold text-[#0056D6] hover:bg-[#D8F0FF]"
              >
                <Headphones className="h-4 w-4" aria-hidden="true" />
                <span>Guidance</span>
              </Link>
            </div>

            {/* Categories & Navigation */}
            <nav aria-label="Mobile category navigation" className="mt-4 px-3">
              <p className="mb-1.5 px-2 text-[10.5px] font-bold uppercase tracking-[0.08em] text-[#64748B]">
                Browse Catalogue
              </p>
              <div className="flex flex-col gap-1">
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
                      className={`flex min-h-[44px] items-center gap-2.5 rounded-xl px-3 text-[13.5px] font-semibold transition-colors ${
                        isActive
                          ? 'bg-gradient-to-r from-[#0056D6] to-[#007BFF] text-white shadow-xs'
                          : 'text-[#0B2038] hover:bg-[#EAF7FF] hover:text-[#0056D6]'
                      }`}
                    >
                      {renderNavIcon(
                        item.to,
                        item.label,
                        `h-4 w-4 shrink-0 ${isActive ? 'text-white' : 'text-[#007BFF]'}`
                      )}
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            </nav>

            {/* Account Actions */}
            <div className="mt-4 space-y-2 border-t border-[#E6F2FA] px-3 pt-4">
              {isAdmin && (
                <Link
                  to="/admin"
                  onClick={() => setMobileMenuOpen(false)}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#0B2038] px-4 text-[13.5px] font-semibold text-white hover:bg-[#123154]"
                >
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  <span>Admin Panel</span>
                </Link>
              )}

              <Link
                to={user ? '/account' : '/auth/signin'}
                onClick={() => setMobileMenuOpen(false)}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0056D6] to-[#007BFF] px-4 text-[13.5px] font-semibold text-white shadow-xs"
              >
                <User className="h-4 w-4" aria-hidden="true" />
                <span>{user ? `My Account (${userFirstName})` : 'Sign In / Sign Up'}</span>
              </Link>

              {user && (
                <Link
                  to="/account?section=notifications"
                  onClick={() => setMobileMenuOpen(false)}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#D6E8F5] bg-[#F8FBFF] px-4 text-[13px] font-semibold text-[#0B2038] hover:bg-[#EAF7FF]"
                >
                  <Bell className="h-4 w-4 text-[#007BFF]" aria-hidden="true" />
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
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-orange-200 bg-orange-50/70 px-4 text-[13px] font-semibold text-[#C93000] hover:bg-orange-100"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  <span>Sign Out</span>
                </button>
              )}
            </div>

            <div className="mt-auto border-t border-[#E6F2FA] px-4 py-4 pb-[calc(1rem+env(safe-area-inset-bottom))] text-xs text-[#64748B]">
              <div className="flex flex-wrap gap-x-4 gap-y-2">
                <Link to="/enquiry" onClick={() => setMobileMenuOpen(false)} className="font-medium hover:text-[#0056D6]">
                  Product Guidance
                </Link>
                <Link to="/contact" onClick={() => setMobileMenuOpen(false)} className="font-medium hover:text-[#0056D6]">
                  Contact Us
                </Link>
                <Link to="/help" onClick={() => setMobileMenuOpen(false)} className="font-medium hover:text-[#0056D6]">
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
