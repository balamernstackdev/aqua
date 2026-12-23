import React from 'react';
import { Banknote, Lock, Receipt } from 'lucide-react';

export function PaymentInformation() {
  return (
    <div className="mt-4 flex flex-wrap items-center justify-center gap-x-3 gap-y-2 border-t border-[#E6F0F8] pt-3.5 text-[12px] text-[#334155]">
      <span className="inline-flex items-center gap-1.5 font-medium">
        <Lock className="h-[15px] w-[15px] shrink-0 text-[#475569]" strokeWidth={1.9} aria-hidden="true" />
        <span>Secure Checkout</span>
      </span>

      <span className="h-3.5 w-px bg-[#D6E8F5]" aria-hidden="true" />

      <span className="inline-flex items-center gap-1.5 font-medium">
        <Banknote className="h-[16px] w-[16px] shrink-0 text-[#16A34A]" strokeWidth={1.9} aria-hidden="true" />
        <span>COD Available</span>
      </span>

      <span className="hidden h-3.5 w-px bg-[#D6E8F5] sm:inline-block" aria-hidden="true" />

      <span className="inline-flex items-center gap-1.5 font-medium">
        <Receipt className="h-[15px] w-[15px] shrink-0 text-[#007BFF]" strokeWidth={1.9} aria-hidden="true" />
        <span>GST Invoice</span>
      </span>
    </div>
  );
}
