import React from 'react';
import { Bell, Heart, Home, LogOut, MapPin, Package, ShieldCheck } from 'lucide-react';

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
}

export function AccountSidebarNav({
  activeSection,
  counts,
  onSelectSection,
  onSignOut,
  variant,
}: AccountSidebarNavProps) {
  const navItems: Array<{
    id: AccountSection;
    label: string;
    mobileLabel: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
    highlightBadge?: boolean;
  }> = [
    { id: 'overview', label: 'Overview', mobileLabel: 'Overview', icon: Home },
    { id: 'orders', label: 'My Orders', mobileLabel: 'Orders', icon: Package, badge: counts.ordersCount },
    {
      id: 'notifications',
      label: 'Notifications',
      mobileLabel: 'Notifications',
      icon: Bell,
      badge: counts.notificationsUnreadCount && counts.notificationsUnreadCount > 0
        ? counts.notificationsUnreadCount
        : undefined,
      highlightBadge: Boolean(counts.notificationsUnreadCount && counts.notificationsUnreadCount > 0),
    },
    { id: 'addresses', label: 'Saved Addresses', mobileLabel: 'Addresses', icon: MapPin, badge: counts.addressesCount },
    { id: 'wishlist', label: 'Wishlist', mobileLabel: 'Wishlist', icon: Heart, badge: counts.wishlistCount },
    { id: 'security', label: 'Account Security', mobileLabel: 'Security', icon: ShieldCheck },
  ];

  if (variant === 'mobile') {
    return (
      <nav
        aria-label="Account sections"
        className="mb-5 rounded-2xl border border-slate-200 bg-white p-2 shadow-xs lg:hidden"
      >
        <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-6">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active =
              activeSection === item.id ||
              (item.id === 'overview' && activeSection === 'profile');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectSection(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`relative flex min-h-[60px] min-w-0 flex-col items-center justify-center gap-1 rounded-xl border px-1.5 py-2 text-center text-[11px] font-semibold leading-tight transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1] ${
                  active
                    ? 'border-[#0369A1]/40 bg-[#E0F2FE] text-[#0369A1]'
                    : 'border-transparent bg-slate-50/70 text-slate-600 hover:bg-slate-100 hover:text-[#172338]'
                }`}
              >
                <span className="relative inline-flex">
                  <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
                  {typeof item.badge === 'number' && (
                    <span
                      className={`absolute -right-2.5 -top-1.5 inline-flex h-4 min-w-[1rem] items-center justify-center rounded-full px-1 text-[9px] font-bold leading-none ${
                        item.highlightBadge
                          ? 'bg-[#FF4208] text-white'
                          : active
                            ? 'bg-[#0369A1] text-white'
                            : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {item.badge > 99 ? '99+' : item.badge}
                    </span>
                  )}
                </span>
                <span className="max-w-full truncate">{item.mobileLabel}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-2 flex justify-end border-t border-slate-100 pt-2">
          <button
            type="button"
            onClick={onSignOut}
            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-[#C93000] transition-colors hover:bg-orange-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4208]"
          >
            <LogOut className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      </nav>
    );
  }

  return (
    <aside className="hidden lg:sticky lg:top-44 lg:col-span-3 lg:block">
      <nav
        aria-label="Account navigation"
        className="rounded-2xl border border-slate-200 bg-white p-2.5 shadow-xs"
      >
        <ul className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active =
              activeSection === item.id ||
              (item.id === 'overview' && activeSection === 'profile');
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => onSelectSection(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`flex w-full items-center justify-between gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1] ${
                    active
                      ? 'border-l-4 border-[#0369A1] bg-[#E0F2FE]/75 font-semibold text-[#0369A1]'
                      : 'font-medium text-slate-600 hover:bg-slate-50 hover:text-[#172338]'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        active ? 'text-[#0369A1]' : 'text-slate-400'
                      }`}
                      aria-hidden="true"
                    />
                    <span>{item.label}</span>
                  </span>
                  {typeof item.badge === 'number' && (
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                        item.highlightBadge
                          ? 'bg-[#FF4208] text-white'
                          : active
                            ? 'bg-white text-[#0369A1]'
                            : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>

        <div className="my-2.5 border-t border-slate-100" />

        <button
          type="button"
          onClick={onSignOut}
          className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-sm font-medium text-slate-600 transition-colors hover:bg-orange-50 hover:text-[#C93000] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4208]"
        >
          <LogOut className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
          <span>Sign Out</span>
        </button>
      </nav>
    </aside>
  );
}
