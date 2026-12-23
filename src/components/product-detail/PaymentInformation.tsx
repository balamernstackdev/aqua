import React from 'react';
import { BadgeCheck, Package, ShieldCheck, Truck } from 'lucide-react';

const PAYMENT_TRUST_ITEMS = [
  {
    id: 'cod',
    icon: Truck,
    title: 'Cash on Delivery',
    subtitle: 'Available',
  },
  {
    id: 'payments',
    icon: ShieldCheck,
    title: 'Secure Payments',
    subtitle: 'Razorpay / UPI / Cards',
  },
  {
    id: 'delivery',
    icon: Package,
    title: 'Pan India Delivery',
    subtitle: 'Safe & Reliable',
  },
  {
    id: 'gst',
    icon: BadgeCheck,
    title: 'GST Invoice',
    subtitle: 'Provided',
  },
] as const;

export function PaymentInformation() {
  return (
    <div
      className="pdp-fade-up mt-4 rounded-[12px] border border-[#D6E8F5] bg-white/95 p-3 shadow-[0_4px_14px_-12px_rgba(11,32,56,0.16)]"
      style={{ animationDelay: '200ms' }}
    >
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-0 sm:divide-x sm:divide-[#D6E8F5]">
        {PAYMENT_TRUST_ITEMS.map(({ id, icon: Icon, title, subtitle }) => (
          <div
            key={id}
            className="flex items-center gap-2 sm:justify-center sm:px-2"
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] bg-[#EAF7FF] text-[#007BFF]">
              <Icon className="h-5 w-5" strokeWidth={1.85} aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-[12px] font-semibold leading-tight text-[#0B2038] xl:text-[13px]">
                {title}
              </p>
              <p className="mt-0.5 text-[11px] font-medium leading-tight text-[#64748B] xl:text-[11.5px]">
                {subtitle}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
