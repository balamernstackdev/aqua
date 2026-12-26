import React from 'react';
import { Package, ReceiptText, ShieldCheck, Truck } from 'lucide-react';

const SERVICE_ITEMS = [
  { id: 'cod', icon: Truck, label: 'Cash on Delivery' },
  { id: 'payments', icon: ShieldCheck, label: 'Secure Payments' },
  { id: 'delivery', icon: Package, label: 'Pan India Delivery' },
  { id: 'gst', icon: ReceiptText, label: 'GST Invoice' },
] as const;

/**
 * Full-width horizontal service assurance strip positioned cleanly below
 * the product showcase and product information columns.
 */
export function PaymentInformation() {
  return (
    <section
      aria-label="Payment and delivery services"
      className="pdp-fade-up mt-6 rounded-[12px] border border-[#DCECF8] px-3 py-3.5 sm:mt-7 sm:px-4 sm:py-0"
      style={{
        animationDelay: '180ms',
        background: 'linear-gradient(90deg, #F3F9FF 0%, #EBF5FE 50%, #F3F9FF 100%)',
      }}
    >
      <div className="grid grid-cols-2 gap-x-3 gap-y-3 sm:min-h-[60px] sm:grid-cols-4 sm:gap-0 sm:divide-x sm:divide-[#D5E6F4]">
        {SERVICE_ITEMS.map(({ id, icon: Icon, label }) => (
          <div
            key={id}
            className="group flex items-center gap-2.5 sm:justify-center sm:px-3 sm:py-4"
          >
            <Icon
              className="h-[22px] w-[22px] shrink-0 text-[#007BFF] transition-transform duration-200 group-hover:scale-110 sm:h-6 sm:w-6"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <span className="text-[13px] font-semibold leading-tight text-[#0B2038] sm:text-[14px]">
              {label}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
