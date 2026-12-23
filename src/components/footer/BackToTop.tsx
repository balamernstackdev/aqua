import React from 'react';
import { ArrowUp } from 'lucide-react';

export function BackToTop() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <button
      type="button"
      onClick={scrollToTop}
      className="group inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-3.5 py-1.5 text-[13px] font-medium text-[#D5E6F5] transition-all duration-200 hover:border-[#00D9FF]/60 hover:bg-[#00D9FF]/15 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D9FF]"
    >
      <span>Back to top</span>
      <ArrowUp
        className="h-3.5 w-3.5 text-[#00D9FF] transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:text-white"
        aria-hidden="true"
      />
    </button>
  );
}
