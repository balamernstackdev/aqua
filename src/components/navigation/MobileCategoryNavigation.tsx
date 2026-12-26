import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { AnimatedNavigationWave } from './AnimatedNavigationWave';
import { resolveActiveNavIndex } from './MainNavigation';
import { renderNavIcon, type MainNavItemData } from './NavigationItem';

const MOBILE_LABELS: Record<string, string> = {
  'Domestic RO Systems': 'Domestic RO',
  'Commercial & Industrial RO': 'Commercial RO',
  'Water Dispensers': 'Dispensers',
};

interface MobileCategoryNavigationProps {
  items: MainNavItemData[];
  pathname: string;
}

export function MobileCategoryNavigation({
  items,
  pathname,
}: MobileCategoryNavigationProps) {
  const activeIndex = resolveActiveNavIndex(items, pathname);
  const activeLinkRef = useRef<HTMLAnchorElement | null>(null);

  useEffect(() => {
    const el = activeLinkRef.current;
    if (!el) return;
    el.scrollIntoView({
      inline: 'center',
      block: 'nearest',
      behavior: 'smooth',
    });
  }, [activeIndex, pathname]);

  return (
    <div className="pb-2.5 pt-0.5 lg:hidden">
      <nav
        aria-label="Mobile quick category navigation"
        className="nav-gradient-bar relative overflow-hidden rounded-[13px] shadow-[0_8px_20px_-10px_rgba(6,87,174,0.48)]"
      >
        {/* Subtle continuous bottom water waves */}
        <AnimatedNavigationWave compact />

        <div className="no-scrollbar relative z-10 flex h-[52px] items-start gap-1.5 overflow-x-auto px-2 pb-[9px] pt-[4px]">
          {items.map((item, idx) => {
            const isActive = idx === activeIndex;
            const shortLabel = MOBILE_LABELS[item.label] || item.label;

            return (
              <Link
                key={item.to}
                ref={isActive ? activeLinkRef : undefined}
                to={item.to}
                aria-current={isActive ? 'page' : undefined}
                style={
                  isActive
                    ? { background: 'linear-gradient(180deg, #FFFFFF 0%, #DCFBFF 100%)' }
                    : undefined
                }
                className={`inline-flex h-[39px] min-h-[39px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-[10px] px-3 text-[12.5px] font-semibold transition-all duration-200 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#83F7FF] ${
                  isActive
                    ? 'border-b-[2px] border-[#83F7FF] text-[#043E80] shadow-[0_4px_12px_-4px_rgba(0,217,255,0.5)]'
                    : 'text-white/95 hover:bg-white/10 hover:text-white'
                }`}
              >
                {renderNavIcon(
                  item.to,
                  item.label,
                  `h-4 w-4 shrink-0 ${isActive ? 'text-[#0066CE]' : 'text-[#83F7FF]'}`,
                  1.9
                )}
                <span>{shortLabel}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
