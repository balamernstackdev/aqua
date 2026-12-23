import React from 'react';
import { siteConfig } from '@/lib/config';
import { BackToTop } from './BackToTop';

export function FooterCopyright() {
  const currentYear = new Date().getFullYear();

  return (
    <div className="relative z-10 border-t border-white/20 py-4 sm:py-5">
      <div className="flex flex-col items-center justify-between gap-3 text-[12px] text-[#D5E6F5] sm:flex-row sm:text-[13px]">
        <p className="text-center sm:text-left">
          &copy; {currentYear} {siteConfig.companyName}. All rights reserved.
        </p>
        <BackToTop />
      </div>
    </div>
  );
}
