import React, { useState } from 'react';
import { Banknote, ChevronDown, CreditCard, ShieldCheck } from 'lucide-react';
import { formatInr } from '@/lib/currency';
import type { PaymentConfig } from './types';

interface PaymentMethodSelectorProps {
  paymentMethod: 'cod' | 'razorpay';
  paymentConfig: PaymentConfig | null;
  allItemsHavePrice: boolean;
  razorpayUnavailable: boolean;
  codUnavailable: boolean;
  payableTotal: number | null;
  notes: string;
  onChangePaymentMethod: (method: 'cod' | 'razorpay') => void;
  onChangeNotes: (notes: string) => void;
}

export function PaymentMethodSelector({
  paymentMethod,
  paymentConfig,
  allItemsHavePrice,
  razorpayUnavailable,
  codUnavailable,
  payableTotal,
  notes,
  onChangePaymentMethod,
  onChangeNotes,
}: PaymentMethodSelectorProps) {
  const [notesOpen, setNotesOpen] = useState(Boolean(notes.trim()));
  const onlineDisabled = !allItemsHavePrice || razorpayUnavailable;
  const isOnlineSelected = paymentMethod === 'razorpay' && !onlineDisabled;
  const isCodSelected = paymentMethod === 'cod' && !codUnavailable;

  return (
    <section
      aria-labelledby="checkout-step-2-heading"
      className="chk-fade-up rounded-[14px] border border-[#D6E8F5] bg-white p-4 shadow-[0_8px_24px_-18px_rgba(0,86,214,0.2)] sm:rounded-[16px] sm:p-6"
      style={{ animationDelay: '70ms' }}
    >
      {/* Header */}
      <div className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#007BFF] to-[#0056D6] font-display text-[14px] font-bold text-white shadow-[0_4px_12px_-4px_rgba(0,86,214,0.55)]"
        >
          2
        </span>
        <h2
          id="checkout-step-2-heading"
          className="font-display text-[17px] font-bold tracking-tight text-[#0B2038] sm:text-[19px]"
        >
          Payment Method
        </h2>
      </div>

      {/* Horizontal Selectable Payment Cards */}
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {/* Option 1: Pay Online (Razorpay) */}
        <label
          className={`group relative flex min-h-[74px] items-center gap-3 rounded-[12px] p-3.5 transition-all duration-200 sm:p-4 ${
            onlineDisabled
              ? 'cursor-not-allowed border border-[#E2E8F0] bg-slate-50/90 opacity-65'
              : isOnlineSelected
                ? 'cursor-pointer border-[1.5px] border-[#007BFF] shadow-[0_8px_20px_-12px_rgba(0,123,255,0.48)]'
                : 'cursor-pointer border border-[#DCE6F0] bg-white hover:border-[#7DD3FC] hover:bg-[#FAFDFF]'
          }`}
          style={
            isOnlineSelected
              ? {
                  background:
                    'linear-gradient(145deg, #F3FAFF 0%, #E5F5FF 100%)',
                }
              : undefined
          }
        >
          <input
            type="radio"
            name="paymentMethod"
            value="razorpay"
            disabled={onlineDisabled}
            checked={isOnlineSelected}
            onChange={() => onChangePaymentMethod('razorpay')}
            className="sr-only"
          />

          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] transition-colors ${
              isOnlineSelected
                ? 'bg-white text-[#007BFF] shadow-xs ring-1 ring-[#BAE6FD]'
                : 'bg-[#F1F7FC] text-[#0056D6]'
            }`}
          >
            <CreditCard className="h-[26px] w-[26px]" strokeWidth={1.8} aria-hidden="true" />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-display text-[15px] font-bold text-[#0B2038] sm:text-[15.5px]">
                Pay Online
              </span>
              {paymentConfig?.mode === 'test' && !onlineDisabled && (
                <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-800">
                  Test
                </span>
              )}
            </div>
            <p className="mt-0.5 text-[12.5px] leading-snug text-[#64748B]">
              {razorpayUnavailable
                ? 'Online payment currently unavailable'
                : allItemsHavePrice
                  ? 'UPI, cards, EMI or net banking via Razorpay'
                  : 'Requires verified pricing for all items'}
            </p>
          </div>

          {/* Radio Circle */}
          <span
            aria-hidden="true"
            className={`flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
              isOnlineSelected
                ? 'border-[#007BFF] bg-[#007BFF]'
                : 'border-[#CBD5E1] bg-white group-hover:border-[#7DD3FC]'
            }`}
          >
            {isOnlineSelected && <span className="h-2 w-2 rounded-full bg-white" />}
          </span>
        </label>

        {/* Option 2: Cash on Delivery */}
        <label
          className={`group relative flex min-h-[74px] items-center gap-3 rounded-[12px] p-3.5 transition-all duration-200 sm:p-4 ${
            codUnavailable
              ? 'cursor-not-allowed border border-[#E2E8F0] bg-slate-50/90 opacity-65'
              : isCodSelected
                ? 'cursor-pointer border-[1.5px] border-[#007BFF] shadow-[0_8px_20px_-12px_rgba(0,123,255,0.48)]'
                : 'cursor-pointer border border-[#DCE6F0] bg-white hover:border-[#7DD3FC] hover:bg-[#FAFDFF]'
          }`}
          style={
            isCodSelected
              ? {
                  background:
                    'linear-gradient(145deg, #F3FAFF 0%, #E5F5FF 100%)',
                }
              : undefined
          }
        >
          <input
            type="radio"
            name="paymentMethod"
            value="cod"
            disabled={codUnavailable}
            checked={isCodSelected}
            onChange={() => onChangePaymentMethod('cod')}
            className="sr-only"
          />

          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] transition-colors ${
              isCodSelected
                ? 'bg-white text-[#16A34A] shadow-xs ring-1 ring-[#BBF7D0]'
                : 'bg-[#F0FDF4] text-[#16A34A]'
            }`}
          >
            <Banknote className="h-[26px] w-[26px]" strokeWidth={1.8} aria-hidden="true" />
          </div>

          <div className="min-w-0 flex-1">
            <span className="font-display text-[15px] font-bold text-[#0B2038] sm:text-[15.5px]">
              Cash on Delivery
            </span>
            <p className="mt-0.5 text-[12.5px] leading-snug text-[#64748B]">
              {codUnavailable
                ? 'Currently unavailable for this order'
                : paymentConfig?.codInstructions || 'Pay when your order arrives'}
            </p>
          </div>

          {/* Radio Circle */}
          <span
            aria-hidden="true"
            className={`flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
              isCodSelected
                ? 'border-[#007BFF] bg-[#007BFF]'
                : 'border-[#CBD5E1] bg-white group-hover:border-[#7DD3FC]'
            }`}
          >
            {isCodSelected && <span className="h-2 w-2 rounded-full bg-white" />}
          </span>
        </label>
      </div>

      {isOnlineSelected && (
        <div className="mt-3 flex items-center gap-2 rounded-[10px] border border-[#CBE8FA] bg-[#F4FAFF] px-3.5 py-2 text-[12.5px] text-[#334155]">
          <ShieldCheck className="h-4 w-4 shrink-0 text-[#007BFF]" aria-hidden="true" />
          <span>
            You will be redirected to Razorpay Checkout to securely pay
            {payableTotal != null ? ` ${formatInr(payableTotal)}` : ''}
            {payableTotal != null && payableTotal >= 3000
              ? ' (Credit/Debit Card & Cardless EMI available).'
              : '.'}
          </span>
        </div>
      )}

      {/* Compact Optional Order Notes Toggle */}
      <div className="mt-3.5 border-t border-[#E8F2FA] pt-3">
        <button
          type="button"
          onClick={() => setNotesOpen((v) => !v)}
          aria-expanded={notesOpen}
          className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#0056D6] hover:text-[#007BFF]"
        >
          <span>Add delivery instructions or order notes (Optional)</span>
          <ChevronDown
            className={`h-3.5 w-3.5 transition-transform duration-200 ${
              notesOpen ? 'rotate-180' : ''
            }`}
            aria-hidden="true"
          />
        </button>

        {notesOpen && (
          <div className="chk-fade-up mt-2">
            <label htmlFor="chk-notes" className="sr-only">
              Order or delivery notes
            </label>
            <textarea
              id="chk-notes"
              rows={2}
              value={notes}
              onChange={(e) => onChangeNotes(e.target.value)}
              placeholder="e.g. Gate code, preferred delivery time, or installation note"
              className="w-full rounded-[10px] border border-[#CBD5E1] bg-white px-3 py-2 text-base text-[#0B2038] placeholder:text-[#94A3B8] focus:border-[#007BFF] focus:outline-none focus:ring-2 focus:ring-[#007BFF]/20 sm:text-[13.5px]"
            />
          </div>
        )}
      </div>
    </section>
  );
}
