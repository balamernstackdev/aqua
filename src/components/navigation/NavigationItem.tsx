import React from 'react';
import { Link } from 'react-router-dom';
import {
  Factory,
  Headphones,
  Home,
  LayoutGrid,
  Refrigerator,
  Tag,
} from 'lucide-react';

export interface MainNavItemData {
  label: string;
  to: string;
}

export function renderNavIcon(
  to: string,
  label: string,
  className: string,
  strokeWidth = 1.9
) {
  const props = { className, strokeWidth, 'aria-hidden': true as const };
  if (to === '/products') return <LayoutGrid {...props} />;
  if (to === '/brands') return <Tag {...props} />;
  if (to === '/contact' || to === '/contact-us') return <Headphones {...props} />;

  const lower = `${to} ${label}`.toLowerCase();
  if (lower.includes('commercial') || lower.includes('industrial')) {
    return <Factory {...props} />;
  }
  if (lower.includes('dispenser')) {
    return <Refrigerator {...props} />;
  }
  return <Home {...props} />;
}

interface NavigationItemProps {
  item: MainNavItemData;
  isActive: boolean;
  itemRef?: (el: HTMLAnchorElement | null) => void;
}

export function NavigationItem({ item, isActive, itemRef }: NavigationItemProps) {
  return (
    <Link
      ref={itemRef}
      to={item.to}
      aria-current={isActive ? 'page' : undefined}
      className={`group/navitem relative z-10 inline-flex h-[44px] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-[12px] px-3 text-[13.5px] font-semibold leading-[1.3] transition-all duration-200 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#83F7FF] focus-visible:ring-offset-1 focus-visible:ring-offset-[#0657AE] xl:px-4 xl:text-[14.5px] ${
        isActive
          ? 'text-[#043E80]'
          : 'text-white hover:bg-white/10 hover:text-white'
      }`}
    >
      {renderNavIcon(
        item.to,
        item.label,
        `h-[18px] w-[18px] shrink-0 transition-all duration-200 xl:h-[19px] xl:w-[19px] ${
          isActive
            ? 'text-[#0066CE]'
            : 'text-[#83F7FF] group-hover/navitem:-translate-y-[2px] group-hover/navitem:scale-[1.08] group-hover/navitem:brightness-125 group-hover/navitem:drop-shadow-[0_0_6px_rgba(131,247,255,0.65)]'
        }`
      )}

      <span className="relative">
        {item.label}
        {/* Left-to-right animated hover underline for inactive items */}
        {!isActive && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-1 left-0 h-[1.5px] w-full origin-left scale-x-0 rounded-full bg-gradient-to-r from-[#83F7FF] to-[#00D9FF] opacity-90 transition-transform duration-250 ease-out group-hover/navitem:scale-x-100"
          />
        )}
      </span>
    </Link>
  );
}
