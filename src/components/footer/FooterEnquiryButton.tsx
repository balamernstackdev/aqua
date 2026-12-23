import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Headphones } from 'lucide-react';

interface FooterEnquiryButtonProps {
  revealed: boolean;
}

export function FooterEnquiryButton({ revealed }: FooterEnquiryButtonProps) {
  return (
    <div
      className={`flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:gap-4 ${
        revealed ? 'ftr-reveal' : 'opacity-0'
      }`}
      style={{ animationDelay: '80ms' }}
    >
      <div className="flex items-center gap-2.5 text-white">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#00D9FF]/35 bg-[#00D9FF]/10 text-[#00D9FF] shadow-[0_0_16px_-4px_rgba(0,217,255,0.45)]">
          <Headphones className="h-[22px] w-[22px] sm:h-6 sm:w-6" strokeWidth={1.9} aria-hidden="true" />
        </span>
        <p className="text-[14.5px] font-medium text-[#E5F2FF] sm:text-[15.5px]">
          Need help choosing a system?
        </p>
      </div>

      <Link
        to="/enquiry"
        className="group relative inline-flex h-[44px] w-full shrink-0 items-center justify-center gap-2 overflow-hidden whitespace-nowrap rounded-full bg-gradient-to-r from-[#007BFF] via-[#008CFF] to-[#00A6FF] px-5 text-[14px] font-semibold text-white shadow-[0_10px_24px_-8px_rgba(0,140,255,0.68)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_28px_-8px_rgba(0,217,255,0.62)] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D9FF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#001A33] sm:h-[44px] sm:w-auto sm:px-6"
      >
        {/* Subtle hover light reflection */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 -left-1/3 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/30 to-transparent transition-transform duration-500 group-hover:translate-x-[420%]"
        />
        <span className="relative z-10">Submit an online enquiry</span>
        <ArrowRight
          className="relative z-10 h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
          aria-hidden="true"
        />
      </Link>
    </div>
  );
}
