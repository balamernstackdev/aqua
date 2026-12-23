import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, LayoutGrid, Tag, User } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export function MobileBottomNav() {
  const { pathname } = useLocation();
  const { user } = useAuth();

  const isHome = pathname === '/';
  const isCategories = pathname === '/categories' || pathname.startsWith('/categories/');
  const isBrands = pathname === '/brands' || pathname.startsWith('/brands/');
  const isAccount =
    pathname === '/account' ||
    pathname.startsWith('/account/') ||
    pathname === '/auth/signin' ||
    pathname === '/auth/signup';

  const accountTo = user ? '/account' : '/auth/signin';

  const items = [
    { key: 'home', label: 'Home', to: '/', active: isHome, Icon: Home },
    {
      key: 'categories',
      label: 'Categories',
      to: '/categories',
      active: isCategories,
      Icon: LayoutGrid,
    },
    { key: 'brands', label: 'Brands', to: '/brands', active: isBrands, Icon: Tag },
    { key: 'account', label: 'Account', to: accountTo, active: isAccount, Icon: User },
  ];

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="fixed inset-x-0 bottom-0 z-40 rounded-t-[18px] border-t border-[#D6E8F5] bg-white/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_28px_rgba(11,32,56,0.1)] backdrop-blur-md lg:hidden"
    >
      <div className="mx-auto grid max-w-lg grid-cols-4 px-2">
        {items.map(({ key, label, to, active, Icon }) => (
          <Link
            key={key}
            to={to}
            aria-current={active ? 'page' : undefined}
            className={`flex h-[62px] min-h-[44px] flex-col items-center justify-center gap-0.5 px-1 text-[11px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#007BFF] ${
              active
                ? 'font-semibold text-[#0066CC]'
                : 'font-medium text-[#64748B] hover:text-[#0B2038]'
            }`}
          >
            <span
              className={`flex h-8 w-12 items-center justify-center rounded-full transition-all duration-200 ${
                active
                  ? 'bg-gradient-to-r from-[#E0F2FE] to-[#D4EEFF] text-[#0066CC] shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]'
                  : ''
              }`}
            >
              <Icon className="h-[22px] w-[22px]" strokeWidth={active ? 2.25 : 1.9} aria-hidden="true" />
            </span>
            <span className="leading-tight">{label}</span>
          </Link>
        ))}
      </div>
    </nav>
  );
}
