import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AnimatedNavigationWave } from './AnimatedNavigationWave';
import { NavigationItem, type MainNavItemData } from './NavigationItem';
import { SlidingMenuIndicator } from './SlidingMenuIndicator';

interface MainNavigationProps {
  items: MainNavItemData[];
  pathname: string;
}

export function resolveActiveNavIndex(items: MainNavItemData[], pathname: string): number {
  const normalized = pathname.replace(/\/+$/, '') || '/';

  // Exact or prefix match for specific non-All-Products items first
  for (let i = 0; i < items.length; i++) {
    const target = items[i].to.replace(/\/+$/, '') || '/';
    if (target === '/products') continue;
    if (target === '/contact' && (normalized === '/contact' || normalized === '/contact-us')) {
      return i;
    }
    if (normalized === target || normalized.startsWith(`${target}/`)) {
      return i;
    }
  }

  // Homepage or /products/* highlights All Products
  if (normalized === '/' || normalized === '/products' || normalized.startsWith('/products/')) {
    const idx = items.findIndex((it) => it.to === '/products');
    if (idx !== -1) return idx;
  }

  return -1;
}

export function MainNavigation({ items, pathname }: MainNavigationProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<Array<HTMLAnchorElement | null>>([]);
  const [indicator, setIndicator] = useState({ left: 0, width: 0, visible: false });
  const [ready, setReady] = useState(false);

  const activeIndex = resolveActiveNavIndex(items, pathname);

  const measure = useCallback(() => {
    const track = trackRef.current;
    const activeEl = activeIndex >= 0 ? itemRefs.current[activeIndex] : null;
    if (!track || !activeEl) {
      setIndicator((prev) => ({ ...prev, visible: false }));
      return;
    }
    const nextLeft = activeEl.offsetLeft;
    const nextWidth = activeEl.offsetWidth;
    setIndicator({ left: nextLeft, width: nextWidth, visible: nextWidth > 0 });
  }, [activeIndex]);

  useLayoutEffect(() => {
    measure();
    const raf = window.requestAnimationFrame(() => {
      measure();
      setReady(true);
    });
    return () => window.cancelAnimationFrame(raf);
  }, [measure, items]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => measure())
        : null;
    ro?.observe(track);

    const onResize = () => measure();
    window.addEventListener('resize', onResize);

    let cancelled = false;
    if (typeof document !== 'undefined' && 'fonts' in document) {
      void document.fonts.ready.then(() => {
        if (!cancelled) measure();
      });
    }

    return () => {
      cancelled = true;
      ro?.disconnect();
      window.removeEventListener('resize', onResize);
    };
  }, [measure]);

  return (
    <nav
      aria-label="Primary catalogue navigation"
      className="hidden pb-3 pt-2 lg:block"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <div
          ref={trackRef}
          className="nav-gradient-bar relative flex h-[58px] items-start justify-between gap-1 overflow-hidden rounded-[17px] px-2.5 pb-[9px] pt-[5px] shadow-[0_10px_26px_-12px_rgba(6,87,174,0.52)] xl:gap-2 xl:px-3"
        >
          {/* Continuous 3-layer flowing SVG water waves along bottom edge */}
          <AnimatedNavigationWave />

          {/* Smooth sliding white-to-cyan active pill indicator */}
          <SlidingMenuIndicator
            left={indicator.left}
            width={indicator.width}
            visible={indicator.visible}
            ready={ready}
          />

          {/* Evenly distributed menu items with icons */}
          {items.map((item, idx) => (
            <NavigationItem
              key={item.to}
              item={item}
              isActive={idx === activeIndex}
              itemRef={(el) => {
                itemRefs.current[idx] = el;
              }}
            />
          ))}
        </div>
      </div>
    </nav>
  );
}
