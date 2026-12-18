import React, { memo, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bell,
  ChevronDown,
  ExternalLink,
  FolderTree,
  LogOut,
  Mail,
  Menu,
  Package,
  Search,
  Settings,
  ShoppingCart,
  Tag,
  User,
} from 'lucide-react';
import { ADMIN_NAV_ITEMS, type AdminTab } from './types';

interface SearchCategoryLite {
  id: number;
  name: string;
  slug: string;
  productCount: number;
}

interface SearchBrandLite {
  id: number;
  name: string;
  slug: string;
  productCount: number;
}

interface NotificationEnquiryLite {
  id: number;
  name: string;
  cityArea: string;
  productName: string | null;
  status: string;
  createdAt: string;
}

interface NotificationOrderLite {
  id: number;
  orderNumber: string;
  customerName: string;
  orderStatus: string;
  createdAt: string;
}

interface AdminTopBarProps {
  activeTab: AdminTab;
  onSelectTab: (tab: AdminTab) => void;
  onOpenMobileSidebar: () => void;
  globalSearch: string;
  onGlobalSearchChange: (q: string) => void;
  onSearchProducts: (q: string) => void;
  categories: SearchCategoryLite[];
  brands: SearchBrandLite[];
  newEnquiriesCount: number;
  pendingOrdersCount: number;
  recentEnquiries: NotificationEnquiryLite[];
  recentOrders: NotificationOrderLite[];
  user: {
    fullName: string;
    email: string;
  };
  onSignOut: () => void;
}

export const AdminTopBar = memo(function AdminTopBar({
  activeTab,
  onSelectTab,
  onOpenMobileSidebar,
  globalSearch,
  onGlobalSearchChange,
  onSearchProducts,
  categories,
  brands,
  newEnquiriesCount,
  pendingOrdersCount,
  recentEnquiries,
  recentOrders,
  user,
  onSignOut,
}: AdminTopBarProps) {
  const [searchFocused, setSearchFocused] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const searchRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      const target = e.target as Node;
      if (searchRef.current && !searchRef.current.contains(target)) {
        setSearchFocused(false);
      }
      if (notifRef.current && !notifRef.current.contains(target)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(target)) {
        setProfileOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const currentNav = ADMIN_NAV_ITEMS.find((item) => item.id === activeTab);
  const unreadTotal = newEnquiriesCount + pendingOrdersCount;

  const trimmed = globalSearch.trim().toLowerCase();
  const quickSuggestions = useMemo(() => {
    if (!trimmed) return { cats: [], brds: [] };
    return {
      cats: categories.filter((c) => c.name.toLowerCase().includes(trimmed)).slice(0, 4),
      brds: brands.filter((b) => b.name.toLowerCase().includes(trimmed)).slice(0, 4),
    };
  }, [trimmed, categories, brands]);

  function handleSearchSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSearchFocused(false);
    onSearchProducts(globalSearch.trim());
  }

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        {/* Left: Mobile Sidebar Toggle + Breadcrumb */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenMobileSidebar}
            aria-label="Open admin menu"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:border-[#0369A1]/40 hover:text-[#0369A1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1] lg:hidden"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>

          <nav aria-label="Admin breadcrumb" className="flex items-center gap-2 text-sm">
            <button
              type="button"
              onClick={() => onSelectTab('overview')}
              className="font-medium text-slate-500 transition-colors hover:text-[#0369A1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1]"
            >
              Admin
            </button>
            <span className="text-slate-300">/</span>
            <span className="font-semibold text-[#172338]">
              {currentNav?.label || 'Overview'}
            </span>
          </nav>
        </div>

        {/* Right: Global Search, Notification Bell, Admin Profile Menu */}
        <div className="flex flex-1 items-center justify-end gap-2.5 sm:gap-3.5">
          {/* Global Search Input */}
          <div ref={searchRef} className="relative w-full max-w-xs sm:max-w-sm">
            <form role="search" aria-label="Global admin search" onSubmit={handleSearchSubmit}>
              <label htmlFor="admin-global-search" className="sr-only">
                Search products, categories, brands
              </label>
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="admin-global-search"
                type="search"
                value={globalSearch}
                onFocus={() => setSearchFocused(true)}
                onChange={(e) => {
                  onGlobalSearchChange(e.target.value);
                  setSearchFocused(true);
                }}
                placeholder="Search products, categories, brands..."
                className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] py-2 pl-9 pr-3 text-sm text-[#172338] placeholder:text-slate-400 transition-colors focus:border-[#0369A1] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0369A1]/20"
              />
            </form>

            {searchFocused && trimmed.length > 0 && (
              <div className="absolute right-0 top-full z-40 mt-2 w-full min-w-[260px] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
                <div className="divide-y divide-slate-100 text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      setSearchFocused(false);
                      onSearchProducts(globalSearch.trim());
                    }}
                    className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left font-semibold text-[#0369A1] hover:bg-[#F7FAFF]"
                  >
                    <Package className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Search products matching &ldquo;{globalSearch.trim()}&rdquo;</span>
                  </button>

                  {quickSuggestions.cats.length > 0 && (
                    <div className="p-2">
                      <p className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Categories
                      </p>
                      {quickSuggestions.cats.map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => {
                            setSearchFocused(false);
                            onSelectTab('categories');
                          }}
                          className="flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-left text-slate-700 hover:bg-slate-50 hover:text-[#0369A1]"
                        >
                          <span className="flex items-center gap-2 font-medium">
                            <FolderTree className="h-3.5 w-3.5 text-[#009B1C]" aria-hidden="true" />
                            <span>{c.name}</span>
                          </span>
                          <span className="text-[11px] text-slate-400">{c.productCount}</span>
                        </button>
                      ))}
                    </div>
                  )}

                  {quickSuggestions.brds.length > 0 && (
                    <div className="p-2">
                      <p className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Brands
                      </p>
                      {quickSuggestions.brds.map((b) => (
                        <button
                          key={b.id}
                          type="button"
                          onClick={() => {
                            setSearchFocused(false);
                            onSelectTab('brands');
                          }}
                          className="flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-left text-slate-700 hover:bg-slate-50 hover:text-[#0369A1]"
                        >
                          <span className="flex items-center gap-2 font-medium">
                            <Tag className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
                            <span>{b.name}</span>
                          </span>
                          <span className="text-[11px] text-slate-400">{b.productCount}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Notification Bell */}
          <div ref={notifRef} className="relative shrink-0">
            <button
              type="button"
              onClick={() => {
                setNotifOpen((prev) => !prev);
                setProfileOpen(false);
              }}
              aria-expanded={notifOpen}
              aria-label={`Notifications (${unreadTotal} pending items)`}
              className="relative inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:border-[#0369A1]/40 hover:text-[#0369A1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1]"
            >
              <Bell className="h-4 w-4" aria-hidden="true" />
              {unreadTotal > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-amber-500 px-1 text-[10px] font-bold text-white ring-2 ring-white">
                  {unreadTotal > 9 ? '9+' : unreadTotal}
                </span>
              )}
            </button>

            {notifOpen && (
              <div
                role="region"
                aria-label="Recent admin notifications"
                className="absolute right-0 top-full z-40 mt-2 w-80 max-w-[90vw] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl"
              >
                <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/70 px-4 py-3">
                  <span className="font-display text-xs font-bold uppercase tracking-wider text-[#172338]">
                    Notifications
                  </span>
                  <span className="text-[11px] font-medium text-slate-500">
                    {newEnquiriesCount} new enquiries · {pendingOrdersCount} pending orders
                  </span>
                </div>

                <div className="max-h-72 divide-y divide-slate-100 overflow-y-auto text-xs">
                  {recentEnquiries.length === 0 && recentOrders.length === 0 ? (
                    <div className="px-4 py-6 text-center text-slate-500">
                      No new enquiries or orders yet.
                    </div>
                  ) : (
                    <>
                      {recentEnquiries.slice(0, 3).map((enq) => (
                        <button
                          key={`n-enq-${enq.id}`}
                          type="button"
                          onClick={() => {
                            setNotifOpen(false);
                            onSelectTab('enquiries');
                          }}
                          className="flex w-full items-start gap-2.5 px-4 py-3 text-left hover:bg-[#F7FAFF]"
                        >
                          <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#0369A1]" aria-hidden="true" />
                          <div className="min-w-0 flex-1">
                            <p className="truncate font-semibold text-slate-900">
                              Enquiry from {enq.name}
                            </p>
                            <p className="truncate text-slate-500">
                              {enq.productName || enq.cityArea} · {enq.status}
                            </p>
                          </div>
                        </button>
                      ))}
                      {recentOrders.slice(0, 3).map((ord) => (
                        <button
                          key={`n-ord-${ord.id}`}
                          type="button"
                          onClick={() => {
                            setNotifOpen(false);
                            onSelectTab('orders');
                          }}
                          className="flex w-full items-start gap-2.5 px-4 py-3 text-left hover:bg-[#F7FAFF]"
                        >
                          <ShoppingCart className="mt-0.5 h-4 w-4 shrink-0 text-[#009B1C]" aria-hidden="true" />
                          <div className="min-w-0 flex-1">
                            <p className="truncate font-semibold text-slate-900">
                              Order {ord.orderNumber}
                            </p>
                            <p className="truncate text-slate-500">
                              {ord.customerName} · {ord.orderStatus}
                            </p>
                          </div>
                        </button>
                      ))}
                    </>
                  )}
                </div>

                <div className="border-t border-slate-100 bg-slate-50/60 px-4 py-2 text-center">
                  <button
                    type="button"
                    onClick={() => {
                      setNotifOpen(false);
                      onSelectTab('enquiries');
                    }}
                    className="text-xs font-semibold text-[#0369A1] hover:underline"
                  >
                    Open Enquiries Inbox &rarr;
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="hidden h-5 w-px bg-slate-200 sm:block" aria-hidden="true" />

          {/* Admin Profile Dropdown */}
          <div ref={profileRef} className="relative shrink-0">
            <button
              type="button"
              onClick={() => {
                setProfileOpen((prev) => !prev);
                setNotifOpen(false);
              }}
              aria-expanded={profileOpen}
              aria-label="Open admin profile menu"
              className="inline-flex items-center gap-2 rounded-xl px-2 py-1.5 text-sm font-semibold text-[#172338] transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1]"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#DCEBFF] text-[#172338]">
                <User className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="hidden sm:inline">Admin</span>
              <ChevronDown className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
            </button>

            {profileOpen && (
              <div
                role="menu"
                aria-label="Admin profile menu"
                className="absolute right-0 top-full z-40 mt-2 w-60 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl"
              >
                <div className="border-b border-slate-100 bg-slate-50/70 px-4 py-3">
                  <p className="truncate text-sm font-bold text-[#172338]">{user.fullName}</p>
                  <p className="truncate text-xs text-slate-500">{user.email}</p>
                </div>
                <div className="p-1.5 text-xs font-medium text-slate-700">
                  <Link
                    to="/account"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 hover:bg-slate-50 hover:text-[#0369A1]"
                  >
                    <User className="h-4 w-4 text-slate-400" aria-hidden="true" />
                    <span>My Account Profile</span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      onSelectTab('settings');
                    }}
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left hover:bg-slate-50 hover:text-[#0369A1]"
                  >
                    <Settings className="h-4 w-4 text-slate-400" aria-hidden="true" />
                    <span>Admin Settings</span>
                  </button>
                  <Link
                    to="/"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 hover:bg-slate-50 hover:text-[#0369A1]"
                  >
                    <ExternalLink className="h-4 w-4 text-slate-400" aria-hidden="true" />
                    <span>View Public Storefront</span>
                  </Link>
                </div>
                <div className="border-t border-slate-100 p-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      onSignOut();
                    }}
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-semibold text-[#FF4208] hover:bg-orange-50"
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
});
