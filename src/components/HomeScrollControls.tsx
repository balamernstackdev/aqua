import React, { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';

interface JumpTarget {
  id: string;
  label: string;
}

const JUMP_TARGETS: JumpTarget[] = [
  { id: 'customer-paths', label: 'Home vs Commercial' },
  { id: 'product-finder', label: 'Guidance Finder' },
  { id: 'categories-section', label: 'Categories' },
  { id: 'popular-products', label: 'Popular Products' },
  { id: 'brands-strip', label: 'Brands' },
  { id: 'service-support', label: 'Service & Support' },
  { id: 'buying-guide', label: 'Buying Guide' },
  { id: 'faq', label: 'FAQs' },
];

export function HomeSectionJumpBar() {
  const [activeId, setActiveId] = useState<string>('customer-paths');

  function scrollToSection(id: string) {
    setActiveId(id);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  return (
    <nav
      aria-label="Homepage section quick jump"
      className="mx-auto max-w-[1440px] px-4 pt-3 sm:px-6 lg:px-8"
    >
      <div className="no-scrollbar flex items-center gap-2 overflow-x-auto rounded-xl border border-slate-200/80 bg-[#F7FAFF] px-3 py-2">
        <span className="shrink-0 text-[11px] font-bold uppercase tracking-wider text-slate-500">
          Jump to:
        </span>
        {JUMP_TARGETS.map((item) => {
          const isActive = activeId === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => scrollToSection(item.id)}
              className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                isActive
                  ? 'bg-[#0369A1] text-white shadow-sm'
                  : 'bg-white text-slate-700 hover:bg-[#E0F2FE] hover:text-[#0369A1]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>
    </nav>
  );
}

export function BackToTopButton() {
  const [visible, setVisible] = useState(false);
  const [footerInView, setFooterInView] = useState(false);

  useEffect(() => {
    function onScroll() {
      const threshold = window.innerWidth < 1024 ? 900 : 420;
      setVisible(window.scrollY > threshold);
    }
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || !('IntersectionObserver' in window)) return;
    const footer = document.querySelector('footer');
    if (!footer) return;
    const observer = new IntersectionObserver(
      (entries) => {
        setFooterInView(entries.some((e) => e.isIntersecting));
      },
      { threshold: 0.05 }
    );
    observer.observe(footer);
    return () => observer.disconnect();
  }, []);

  if (!visible || footerInView) return null;

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label="Back to top"
      title="Back to top"
      className="fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom))] right-3 z-30 inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#0F2942] text-white shadow-lg ring-2 ring-white/80 transition-all hover:-translate-y-0.5 hover:bg-[#0369A1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1] focus-visible:ring-offset-2 lg:bottom-6 lg:right-6 lg:h-11 lg:w-11"
    >
      <ArrowUp className="h-5 w-5" aria-hidden="true" />
    </button>
  );
}
