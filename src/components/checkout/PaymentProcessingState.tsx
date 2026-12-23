import React from 'react';
import { Loader2, ShieldCheck } from 'lucide-react';

interface PaymentProcessingStateProps {
  visible: boolean;
  label: string;
}

export function PaymentProcessingState({ visible, label }: PaymentProcessingStateProps) {
  if (!visible) return null;

  return (
    <div
      role="status"
      aria-live="assertive"
      className="fixed inset-0 z-[105] flex items-center justify-center bg-[#0B2038]/50 p-4 backdrop-blur-xs"
    >
      <div className="chk-fade-up w-full max-w-sm rounded-[18px] border border-[#CBE8FA] bg-white p-6 text-center shadow-[0_24px_56px_-16px_rgba(11,32,56,0.45)]">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#EAF7FF] text-[#007BFF]">
          <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" />
        </div>
        <h2 className="mt-4 font-display text-[17px] font-bold text-[#0B2038]">
          {label || 'Processing your order...'}
        </h2>
        <p className="mt-1.5 text-[13px] leading-relaxed text-[#64748B]">
          Please wait and do not close or refresh this window while we confirm your checkout.
        </p>
        <div className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#F5FAFE] px-3 py-1 text-[12px] font-medium text-[#0056D6]">
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Encrypted &amp; Secure</span>
        </div>
      </div>
    </div>
  );
}
