import React, { useState } from 'react';
import {
  Bell,
  ChevronDown,
  Heart,
  Home,
  LogOut,
  MapPin,
  Menu,
  Package,
  ShieldCheck,
} from 'lucide-react';

export type AccountSection =
  | 'overview'
  | 'orders'
  | 'notifications'
  | 'profile'
  | 'addresses'
  | 'wishlist'
  | 'security';

export interface AccountNavCounts {
  ordersCount: number;
  notificationsUnreadCount?: number;
  addressesCount: number;
  wishlistCount: number;
}

interface AccountSidebarNavProps {
  activeSection: AccountSection;
  counts: AccountNavCounts;
  onSelectSection: (section: AccountSection) => void;
  onSignOut: () => void;
  variant: 'mobile' | 'desktop';
  desktopClassName?: string;
}

export function AccountSidebarNav({
  activeSection,
  counts,
  onSelectSection,
  onSignOut,
  variant,
  desktopClassName = 'lg:col-span-3',
}: AccountSidebarNavProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems: Array<{
    id: AccountSection;
    label: string;
    mobileLabel: string;
    icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
    badge?: number;
    highlightBadge?: boolean;
  }> = [
    { id: 'overview', label: 'Overview', mobileLabel: 'Overview', icon: Home },
    {
      id: 'orders',
      label: 'My Orders',
      mobileLabel: 'Orders',
      icon: Package,
      badge: counts.ordersCount > 0 ? counts.ordersCount : undefined,
    },
    {
      id: 'notifications',
      label: 'Notifications',
      mobileLabel: 'Alerts',
      icon: Bell,
      badge:
        counts.notificationsUnreadCount && counts.notificationsUnreadCount > 0
          ? counts.notificationsUnreadCount
          : undefined,
      highlightBadge: Boolean(
        counts.notificationsUnreadCount && counts.notificationsUnreadCount > 0
      ),
    },
    {
      id: 'addresses',
      label: 'Saved Addresses',
      mobileLabel: 'Addresses',
      icon: MapPin,
      badge: counts.addressesCount > 0 ? counts.addressesCount : undefined,
    },
    {
      id: 'wishlist',
      label: 'Wishlist',
      mobileLabel: 'Wishlist',
      icon: Heart,
      badge: counts.wishlistCount > 0 ? counts.wishlistCount : undefined,
    },
    {
      id: 'security',
      label: 'Account Security',
      mobileLabel: 'Security',
      icon: ShieldCheck,
    },
  ];

  const resolvedActive: AccountSection =
    activeSection === 'profile' ? 'overview' : activeSection;
  const activeItem = navItems.find((i) => i.id === resolvedActive) || navItems[0];
  const ActiveIcon = activeItem.icon;

  if (variant === 'mobile') {
    return (
      <nav
        aria-label="Account sections"
        className="overflow-hidden rounded-[14px] border border-[#D6E8F5] bg-white shadow-[0_6px_18px_-14px_rgba(0,86,214,0.18)] lg:hidden"
      >
        <button
          type="button"
          onClick={() => setMobileMenuOpen((o) => !o)}
          aria-expanded={mobileMenuOpen}
          className="flex min-h-[48px] w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#007BFF]"
        >
          <span className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EAF7FF] text-[#007BFF]">
              <ActiveIcon className="h-4 w-4" strokeWidth={2} />
            </span>
            <span className="min-w-0">
              <span className="block text-[10.5px] font-medium uppercase tracking-wider text-[#64748B]">
                Account Menu
              </span>
              <span className="block truncate font-display text-[14px] font-bold text-[#0B2038]">
                {activeItem.label}
              </span>
            </span>
          </span>

          <span className="flex shrink-0 items-center gap-2">
            {counts.notificationsUnreadCount ? (
              <span className="rounded-full bg-[#FF5733] px-2 py-0.5 text-[10.5px] font-bold text-white">
                {counts.notificationsUnreadCount}
              </span>
            ) : null}
            <Menu className="h-4 w-4 text-[#64748B]" aria-hidden="true" />
            <ChevronDown
              className={`h-4 w-4 text-[#64748B] transition-transform duration-200 ${
                mobileMenuOpen ? 'rotate-180 text-[#007BFF]' : ''
              }`}
              aria-hidden="true"
            />
          </span>
        </button>

        {mobileMenuOpen && (
          <div className="border-t border-[#E6F0F8] p-2">
            <ul className="space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = resolvedActive === item.id;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectSection(item.id);
                        setMobileMenuOpen(false);
                      }}
                      aria-current={active ? 'page' : undefined}
                      className={`relative flex min-h-[44px] w-full items-center justify-between gap-2.5 rounded-[10px] px-3 py-2 text-left text-[13.5px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007BFF] ${
                        active
                          ? 'bg-gradient-to-r from-[#EAF7FF] to-[#F3FAFF] font-semibold text-[#0056D6]'
                          : 'font-medium text-[#334155] hover:bg-[#F5FAFF] hover:text-[#0B2038]'
                      }`}
                    >
                      {active && (
                        <span
                          aria-hidden="true"
                          className="absolute bottom-2 left-0 top-2 w-[3.5px] rounded-r-full bg-[#007BFF]"
                        />
                      )}
                      <span className="flex items-center gap-2.5">
                        <Icon
                          className={`h-[18px] w-[18px] shrink-0 ${
                            active ? 'text-[#007BFF]' : 'text-[#64748B]'
                          }`}
                          strokeWidth={1.9}
                        />
                        <span>{item.label}</span>
                      </span>
                      {typeof item.badge === 'number' && (
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                            item.highlightBadge
                              ? 'bg-[#FF5733] text-white'
                              : active
                                ? 'bg-white text-[#0056D6]'
                                : 'bg-[#EFF6FB] text-[#475569]'
                          }`}
                        >
                          {item.badge > 99 ? '99+' : item.badge}
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>

            <div className="my-1.5 h-px bg-[#E6F0F8]" />

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onSignOut();
              }}
              className="flex min-h-[44px] w-full items-center gap-2.5 rounded-[10px] px-3 py-2 text-left text-[13.5px] font-semibold text-[#DC2626] transition-colors hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626]"
            >
              <LogOut className="h-[18px] w-[18px] shrink-0" strokeWidth={1.9} aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        )}
      </nav>
    );
  }

  return (
    <aside className={`hidden lg:sticky lg:top-[164px] lg:block ${desktopClassName}`}>
      <nav
        aria-label="Account navigation"
        className="relative overflow-hidden rounded-[16px] border border-[#D6E8F5] bg-white p-3 shadow-[0_8px_26px_-18px_rgba(0,86,214,0.22)]"
      >
        <ul className="relative z-10 space-y-1.5">
          {navItems.map((item, idx) => {
            const Icon = item.icon;
            const active = resolvedActive === item.id;
            return (
              <li
                key={item.id}
                style={{ animationDelay: `${idx * 35}ms` }}
                className="acct-fade-up"
              >
                <button
                  type="button"
                  onClick={() => onSelectSection(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`group/nav relative flex h-[45px] w-full items-center justify-between gap-2.5 rounded-[11px] px-3.5 text-left text-[14.5px] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007BFF] ${
                    active
                      ? 'bg-gradient-to-r from-[#E4F4FF] via-[#EEF8FF] to-[#F7FCFF] font-semibold text-[#0056D6] shadow-[inset_0_0_0_1px_rgba(0,123,255,0.14)]'
                      : 'font-medium text-[#334155] hover:bg-[#F5FAFE] hover:text-[#0B2038]'
                  }`}
                >
                  {/* Sliding vertical active accent bar */}
                  <span
                    aria-hidden="true"
                    className={`absolute bottom-2 left-0 top-2 w-[3.5px] rounded-r-full bg-gradient-to-b from-[#007BFF] to-[#00C6FF] transition-all duration-250 ${
                      active ? 'scale-y-100 opacity-100' : 'scale-y-0 opacity-0'
                    }`}
                  />

                  <span className="flex min-w-0 items-center gap-3">
                    <Icon
                      className={`h-[19px] w-[19px] shrink-0 transition-transform duration-200 group-hover/nav:translate-x-[3px] group-hover/nav:scale-105 ${
                        active ? 'text-[#007BFF]' : 'text-[#64748B] group-hover/nav:text-[#007BFF]'
                      }`}
                      strokeWidth={1.9}
                    />
                    <span className="truncate">{item.label}</span>
                  </span>

                  {typeof item.badge === 'number' && (
                    <span
                      key={`${item.id}-${item.badge}`}
                      className={`cart-price-pop shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold ${
                        item.highlightBadge
                          ? 'bg-[#FF5733] text-white shadow-xs'
                          : active
                            ? 'bg-white text-[#0056D6] shadow-xs'
                            : 'bg-[#EEF6FC] text-[#475569]'
                      }`}
                    >
                      {item.badge > 99 ? '99+' : item.badge}
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>

        <div className="relative z-10 my-3 h-px bg-[#E6F0F8]" />

        <button
          type="button"
          onClick={onSignOut}
          className="group/out relative z-10 flex h-[44px] w-full items-center gap-3 rounded-[11px] px-3.5 text-left text-[14.5px] font-medium text-[#475569] transition-all duration-200 hover:bg-red-50/90 hover:text-[#DC2626] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626]"
        >
          <LogOut
            className="h-[19px] w-[19px] shrink-0 text-[#64748B] transition-transform duration-200 group-hover/out:translate-x-[3px] group-hover/out:text-[#DC2626]"
            strokeWidth={1.9}
            aria-hidden="true"
          />
          <span>Sign Out</span>
        </button>

        {/* Subtle animated translucent water wave at bottom of sidebar */}
        <div
          aria-hidden="true"
          className="pointer-events-none relative -mx-3 -mb-3 mt-4 h-12 overflow-hidden"
        >
          <svg
            viewBox="0 0 300 60"
            preserveAspectRatio="none"
            className="cart-wave-drift absolute inset-x-[-14px] bottom-0 h-full w-[calc(100%+28px)] opacity-85"
          >
            <defs>
              <linearGradient id="sidebarWaveGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="rgba(0, 198, 255, 0.08)" />
                <stop offset="50%" stopColor="rgba(56, 189, 248, 0.2)" />
                <stop offset="100%" stopColor="rgba(0, 123, 255, 0.14)" />
              </linearGradient>
            </defs>
            <path
              d="M0,30 C60,12 120,44 180,26 C230,12 270,32 300,22 L300,60 L0,60 Z"
              fill="url(#sidebarWaveGrad)"
            />
            <path
              d="M0,40 C75,24 140,52 215,34 C255,24 280,38 300,32 L300,60 L0,60 Z"
              fill="rgba(217, 243, 255, 0.45)"
            />
          </svg>
        </div>
      </nav>
    </aside>
  );
}
