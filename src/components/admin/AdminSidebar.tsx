import React, { memo } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, X } from 'lucide-react';
import { ADMIN_NAV_ITEMS, type AdminTab } from './types';

interface AdminSidebarProps {
  activeTab: AdminTab;
  onSelectTab: (tab: AdminTab) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  badges?: Partial<Record<AdminTab, number>>;
}

export const AdminSidebar = memo(function AdminSidebar({
  activeTab,
  onSelectTab,
  mobileOpen,
  onCloseMobile,
  badges = {},
}: AdminSidebarProps) {
  const sidebarBody = (
    <div className="flex h-full flex-col bg-[#0B1F33] text-white">
      {/* Brand Header */}
      <div className="flex items-start justify-between px-5 pb-5 pt-6">
        <Link
          to="/admin"
          onClick={() => {
            onSelectTab('overview');
            onCloseMobile();
          }}
          className="group flex flex-col items-center rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0878D1] lg:w-full"
        >
          {/* Ultra Groups dark-surface wordmark */}
          <svg
            viewBox="0 0 216 58"
            className="h-9 w-auto max-w-[168px]"
            role="img"
            aria-label="Ultra Groups"
          >
            {/* Top-left blue square with white diamond */}
            <rect x="0" y="0" width="25" height="25" rx="2" fill="#0066FF" />
            <polygon points="12.5,1 24,12.5 12.5,24 1,12.5" fill="#FFFFFF" />
            {/* Top-right 4 yellow dots */}
            <circle cx="36" cy="6.5" r="5" fill="#FFD100" />
            <circle cx="51" cy="6.5" r="5" fill="#FFD100" />
            <circle cx="36" cy="20" r="5" fill="#FFD100" />
            <circle cx="51" cy="20" r="5" fill="#FFD100" />
            {/* Bottom-left orange concentric arcs */}
            <path d="M 0 32 A 25 25 0 0 0 25 57 L 25 50 A 18 18 0 0 1 7 32 Z" fill="#FF4800" />
            <path d="M 11 32 A 14 14 0 0 0 25 46 L 25 39 A 7 7 0 0 1 18 32 Z" fill="#FF4800" />
            {/* Bottom-right green quarter circle */}
            <path d="M 31 32 L 56 32 A 25 25 0 0 1 31 57 Z" fill="#009B1C" />
            {/* ULTRA wordmark */}
            <text
              x="66"
              y="32"
              fill="#FFFFFF"
              fontFamily="Inter, system-ui, sans-serif"
              fontSize="33"
              fontWeight="800"
              letterSpacing="1.5"
            >
              ULTRA
            </text>
            {/* GROUPS subtitle */}
            <text
              x="67"
              y="54"
              fill="#CBD5E1"
              fontFamily="Inter, system-ui, sans-serif"
              fontSize="17"
              fontWeight="500"
              letterSpacing="5.6"
            >
              GROUPS
            </text>
          </svg>
          <span className="mt-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-slate-300">
            Auro Water Admin
          </span>
        </Link>

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation sidebar"
          className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0878D1] lg:hidden"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      {/* Navigation Links */}
      <nav aria-label="Admin dashboard navigation" className="flex-1 space-y-1 overflow-y-auto px-3 py-2">
        {ADMIN_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          const badgeCount = badges[item.id];

          return (
            <button
              key={item.id}
              type="button"
              aria-current={isActive ? 'page' : undefined}
              onClick={() => {
                onSelectTab(item.id);
                onCloseMobile();
              }}
              className={`flex w-full items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-left text-[13.5px] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0878D1] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B1F33] ${
                isActive
                  ? 'bg-[#0878D1] font-semibold text-white shadow-[0_4px_12px_rgba(8,120,209,0.35)]'
                  : 'font-medium text-slate-200/90 hover:bg-white/[0.08] hover:text-white'
              }`}
            >
              <span className="flex items-center gap-3">
                <Icon
                  className={`h-[18px] w-[18px] shrink-0 ${
                    isActive ? 'text-white' : 'text-slate-400'
                  }`}
                />
                <span>{item.label}</span>
              </span>

              {typeof badgeCount === 'number' && badgeCount > 0 && (
                <span
                  className={`inline-flex min-w-[22px] items-center justify-center rounded-full px-1.5 py-0.5 text-[11px] font-bold leading-none ${
                    isActive
                      ? 'bg-white/20 text-white'
                      : 'bg-[#16B8A6] text-white'
                  }`}
                >
                  {badgeCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Storefront Quick Link */}
      <div className="border-t border-white/10 p-3.5">
        <Link
          to="/"
          className="flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-3.5 py-2.5 text-xs font-semibold text-slate-100 transition-colors hover:border-white/30 hover:bg-white/[0.12] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0878D1]"
        >
          <ExternalLink className="h-3.5 w-3.5 text-slate-300" aria-hidden="true" />
          <span>View Public Storefront</span>
        </Link>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Permanent Sidebar */}
      <aside className="hidden w-60 shrink-0 border-r border-[#0B1F33] lg:sticky lg:top-0 lg:block lg:h-screen">
        {sidebarBody}
      </aside>

      {/* Mobile / Tablet Collapsible Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#0B1F33]/55 backdrop-blur-xs"
            aria-hidden="true"
            onClick={onCloseMobile}
          />
          <aside
            aria-label="Mobile admin navigation"
            className="relative z-10 h-full w-72 max-w-[85vw] shadow-2xl"
          >
            {sidebarBody}
          </aside>
        </div>
      )}
    </>
  );
});
