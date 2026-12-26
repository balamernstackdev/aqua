import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { ChevronDown, CreditCard, ShieldCheck } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { formatInr } from '@/lib/currency';
import type { PaymentConfig } from '@/components/checkout/types';

declare global {
  interface Window {
    RazorpayAffordabilitySuite?: new (config: {
      key: string;
      amount: number;
      theme?: { color?: string };
    }) => { render: () => void };
    RazorpayAffordability?: new (config: {
      key: string;
      amount: number;
      container?: string;
      theme?: { color?: string };
    }) => { render: () => void };
  }
}

const MIN_EMI_AMOUNT_INR = 3000;
const AFFORDABILITY_SCRIPT_SRC = 'https://checkout.razorpay.com/v1/affordability.js';
const INDICATIVE_ANNUAL_RATE = 0.15; // 15% p.a. indicative bank EMI estimate
const TENURES_MONTHS = [3, 6, 9, 12] as const;

let cachedPaymentConfig: PaymentConfig | null = null;
let inFlightPaymentConfig: Promise<PaymentConfig | null> | null = null;
let affordabilityScriptPromise: Promise<boolean> | null = null;

async function loadPaymentConfigOnce(): Promise<PaymentConfig | null> {
  if (cachedPaymentConfig) return cachedPaymentConfig;
  if (inFlightPaymentConfig) return inFlightPaymentConfig;

  inFlightPaymentConfig = apiFetch('/api/orders/payment-config')
    .then(async (res) => {
      if (!res.ok) return null;
      const data = (await res.json()) as PaymentConfig;
      cachedPaymentConfig = data;
      return data;
    })
    .catch(() => null)
    .finally(() => {
      inFlightPaymentConfig = null;
    });

  return inFlightPaymentConfig;
}

function loadAffordabilityScript(): Promise<boolean> {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return Promise.resolve(false);
  }
  if (window.RazorpayAffordabilitySuite || window.RazorpayAffordability) {
    return Promise.resolve(true);
  }
  if (affordabilityScriptPromise) return affordabilityScriptPromise;

  affordabilityScriptPromise = new Promise<boolean>((resolve) => {
    const existing = document.querySelector<HTMLScriptElement>(
      `script[src="${AFFORDABILITY_SCRIPT_SRC}"]`
    );
    if (existing) {
      existing.addEventListener('load', () => resolve(true), { once: true });
      existing.addEventListener('error', () => resolve(false), { once: true });
      return;
    }
    const script = document.createElement('script');
    script.src = AFFORDABILITY_SCRIPT_SRC;
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.head.appendChild(script);
  });

  return affordabilityScriptPromise;
}

function calculateMonthlyEmi(principal: number, months: number, annualRate: number): number {
  const r = annualRate / 12;
  if (r <= 0) return Math.ceil(principal / months);
  const factor = Math.pow(1 + r, months);
  return Math.ceil((principal * r * factor) / (factor - 1));
}

interface ProductEmiOptionsProps {
  price: number | null;
}

export function ProductEmiOptions({ price }: ProductEmiOptionsProps) {
  const [config, setConfig] = useState<PaymentConfig | null>(() => cachedPaymentConfig);
  const [widgetRendered, setWidgetRendered] = useState(false);
  const [plansOpen, setPlansOpen] = useState(false);
  const widgetMountRef = useRef<HTMLDivElement>(null);
  const panelId = useId();

  useEffect(() => {
    let active = true;
    void loadPaymentConfigOnce().then((cfg) => {
      if (active && cfg) setConfig(cfg);
    });
    return () => {
      active = false;
    };
  }, []);

  const isEligible =
    typeof price === 'number' &&
    price >= MIN_EMI_AMOUNT_INR &&
    Boolean(config?.razorpayEnabled);

  const razorpayKeyId = config?.razorpayKeyId || null;
  const amountPaise = isEligible && price != null ? Math.round(price * 100) : 0;

  // Attempt to render Razorpay's official live Affordability Widget when enabled on the merchant account
  useEffect(() => {
    if (!isEligible || !razorpayKeyId || amountPaise <= 0) {
      setWidgetRendered(false);
      return;
    }

    let cancelled = false;
    setWidgetRendered(false);

    void loadAffordabilityScript().then((loaded) => {
      if (cancelled || !loaded || !widgetMountRef.current) return;

      const mountEl = widgetMountRef.current;
      mountEl.innerHTML = '';

      try {
        if (typeof window.RazorpayAffordabilitySuite === 'function') {
          const suite = new window.RazorpayAffordabilitySuite({
            key: razorpayKeyId,
            amount: amountPaise,
            theme: { color: '#007BFF' },
          });
          suite.render();
        } else if (typeof window.RazorpayAffordability === 'function') {
          const widget = new window.RazorpayAffordability({
            key: razorpayKeyId,
            amount: amountPaise,
            container: '#razorpay-affordability-widget',
            theme: { color: '#007BFF' },
          });
          widget.render();
        }
      } catch {
        // Keep clean fallback EMI preview if Affordability Widget is not yet enabled on dashboard
      }

      // Check shortly after render if Razorpay populated the widget container
      const checkTimer = window.setTimeout(() => {
        if (!cancelled && mountEl.childElementCount > 0 && mountEl.offsetHeight > 20) {
          setWidgetRendered(true);
        }
      }, 900);

      return () => window.clearTimeout(checkTimer);
    });

    return () => {
      cancelled = true;
    };
  }, [isEligible, razorpayKeyId, amountPaise]);

  const indicativePlans = useMemo(() => {
    if (!isEligible || price == null) return [];
    return TENURES_MONTHS.map((months) => {
      const monthly = calculateMonthlyEmi(price, months, INDICATIVE_ANNUAL_RATE);
      const total = monthly * months;
      const interest = Math.max(0, total - price);
      return { months, monthly, interest, total };
    });
  }, [isEligible, price]);

  if (!isEligible || price == null) {
    return null;
  }

  const lowestMonthly = indicativePlans[indicativePlans.length - 1]?.monthly ?? 0;

  return (
    <div
      className="pdp-fade-up mt-3.5 rounded-[12px] border border-[#DCEBF7] px-3.5 py-2.5 sm:px-4 sm:py-3"
      style={{
        animationDelay: '100ms',
        background: 'linear-gradient(90deg, #F0F7FE 0%, #EBF5FE 55%, #F4F9FE 100%)',
      }}
    >
      {/* Official Razorpay Affordability Widget Mount Point */}
      <div
        id="razorpay-affordability-widget"
        ref={widgetMountRef}
        className={widgetRendered ? 'block' : 'hidden'}
      />

      {/* Compact Built-in EMI Strip matching reference design */}
      {!widgetRendered && (
        <div>
          <div className="flex min-h-[30px] items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2.5">
              <CreditCard
                className="h-5 w-5 shrink-0 text-[#007BFF]"
                strokeWidth={1.85}
                aria-hidden="true"
              />
              <p className="truncate text-[13px] font-medium text-[#0B2038] sm:text-[14.5px]">
                EMI from{' '}
                <strong className="font-bold text-[#0066E6] sm:text-[15.5px]">
                  {formatInr(lowestMonthly)}/mo
                </strong>{' '}
                <span className="text-[12px] font-normal text-[#64748B] sm:text-[13px]">
                  via Razorpay
                </span>
              </p>
            </div>

            <button
              type="button"
              onClick={() => setPlansOpen((prev) => !prev)}
              aria-expanded={plansOpen}
              aria-controls={panelId}
              className="inline-flex shrink-0 items-center gap-1 rounded-[8px] px-1.5 py-1 text-[13px] font-semibold text-[#0066E6] transition-colors hover:bg-white/70 hover:text-[#0056D6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007BFF] sm:text-[13.5px]"
            >
              <span>{plansOpen ? 'Hide plans' : 'View plans'}</span>
              <ChevronDown
                className={`h-4 w-4 transition-transform duration-200 ${
                  plansOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>
          </div>

          {plansOpen && (
            <div
              id={panelId}
              className="pdp-tab-enter mt-2.5 overflow-hidden rounded-[10px] border border-[#D6E8F5] bg-white"
            >
              <table className="w-full text-left text-[12.5px]">
                <thead className="border-b border-[#E6F2FA] bg-[#F8FBFF] text-[11.5px] font-semibold text-[#64748B]">
                  <tr>
                    <th className="px-3 py-2">Tenure</th>
                    <th className="px-3 py-2">Est. Monthly EMI</th>
                    <th className="px-3 py-2 text-right">Est. Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF5FB] text-[#0B2038]">
                  {indicativePlans.map((plan) => (
                    <tr key={plan.months} className="hover:bg-[#F8FBFF]/70">
                      <td className="px-3 py-2 font-semibold">{plan.months} Months</td>
                      <td className="px-3 py-2 font-bold text-[#0056D6]">
                        {formatInr(plan.monthly)}/mo
                      </td>
                      <td className="px-3 py-2 text-right text-[#475569]">
                        {formatInr(plan.total)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="flex items-start gap-1.5 border-t border-[#E6F2FA] bg-[#F8FBFF] px-3 py-2 text-[11.5px] leading-snug text-[#64748B]">
                <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#007BFF]" aria-hidden="true" />
                <span>
                  Choose <strong>Pay Online (Razorpay)</strong> at checkout to view exact bank
                  rates, No-Cost EMI eligibility, and cardless EMI options.
                </span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
