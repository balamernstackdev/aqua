import React from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, X } from 'lucide-react';
import { BrandMark } from '@/components/BrandMark';
import { ADMIN_NAV_ITEMS, type AdminTab } from './types';

interface AdminSidebarProps {
  activeTab: AdminTab;
  onSelectTab: (tab: AdminTab) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  badges?: Partial<Record<AdminTab, number>>;
}

export function AdminSidebar({
  activeTab,
  onSelectTab,
  mobileOpen,
  onCloseMobile,
  badges = {},
}: AdminSidebarProps) {
  const sidebarBody = (
    <div className="flex h-full flex-col bg-gradient-to-b from-[#EFF5FF] via-[#F2F7FF] to-[#E8F1FF]">
      {/* Brand Header */}
      <div className="flex items-start justify-between px-5 pb-5 pt-6">
        <Link
          to="/admin"
          onClick={() => {
            onSelectTab('overview');
            onCloseMobile();
          }}
          className="group flex flex-col items-center rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0061FE] lg:w-full"
        >
          <div className="flex items-center gap-2.5">
            <BrandMark className="h-9 w-9 shrink-0" />
            <span className="font-display text-xl font-extrabold tracking-tight text-[#0061FE]">
              Auro Water<sup className="ml-0.5 text-[10px] font-bold">®</sup>
            </span>
          </div>
          <span className="mt-1.5 text-sm font-bold tracking-tight text-[#172338]">
            Auro Water Admin
          </span>
        </Link>

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation sidebar"
          className="rounded-lg p-1.5 text-slate-500 hover:bg-white/80 hover:text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0061FE] lg:hidden"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      {/* Navigation Links */}
      <nav aria-label="Admin dashboard navigation" className="flex-1 space-y-1 px-3 py-2">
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
              className={`flex w-full items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0061FE] ${
                isActive
                  ? 'bg-gradient-to-r from-[#DCEBFF] to-[#E6F0FF] font-bold text-[#0061FE] shadow-[inset_0_0_0_1px_rgba(0,97,254,0.14)]'
                  : 'font-medium text-[#1E293B] hover:bg-white/75 hover:text-[#0061FE]'
              }`}
            >
              <span className="flex items-center gap-3">
                <Icon
                  className={`h-[18px] w-[18px] shrink-0 ${
                    isActive ? 'text-[#0061FE]' : 'text-[#475569]'
                  }`}
                />
                <span>{item.label}</span>
              </span>

              {typeof badgeCount === 'number' && badgeCount > 0 && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                    isActive
                      ? 'bg-[#0061FE] text-white'
                      : 'bg-white text-slate-700 shadow-sm'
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
      <div className="border-t border-[#DCE7FA] p-3">
        <Link
          to="/"
          className="flex items-center justify-between rounded-xl border border-[#DCE7FA] bg-white/80 px-3.5 py-2.5 text-xs font-semibold text-[#172338] transition-colors hover:border-[#0061FE]/40 hover:text-[#0061FE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0061FE]"
        >
          <span>View Public Storefront</span>
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Permanent Sidebar */}
      <aside className="hidden w-60 shrink-0 border-r border-[#DCE7FA] lg:sticky lg:top-0 lg:block lg:h-screen">
        {sidebarBody}
      </aside>

      {/* Mobile / Tablet Collapsible Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm"
            aria-hidden="true"
            onClick={onCloseMobile}
          />
          <aside
            aria-label="Mobile admin navigation"
            className="relative z-10 h-full w-72 max-w-[85vw] border-r border-[#DCE7FA] shadow-2xl"
          >
            {sidebarBody}
          </aside>
        </div>
      )}
    </>
  );
}
