import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  ClipboardList,
  Clock,
  HelpCircle,
  Package,
  ShoppingBag,
  Truck,
  XCircle,
} from 'lucide-react';
import { BrandLoader } from '@/components/BrandLoader';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { apiFetch } from '@/lib/api';
import { formatInr } from '@/lib/currency';
import { usePageMeta } from '@/lib/usePageMeta';

export type OrderStatusCode =
  | 'placed'
  | 'confirmed'
  | 'dispatched'
  | 'delivered'
  | 'cancelled';

export interface OrderConfirmationData {
  orderNumber: string;
  confirmationToken?: string;
  paymentMethod: string;
  paymentStatus?: string;
  orderStatus?: OrderStatusCode | string;
  subtotalAmount?: number | null;
  razorpayPaymentId?: string | null;
  itemCount: number;
  message?: string;
  createdAt?: string;
}

interface OrderSuccessLocationState {
  order?: OrderConfirmationData;
}

const PROGRESS_STEPS: Array<{
  key: Exclude<OrderStatusCode, 'cancelled'>;
  label: string;
  icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean | 'true' | 'false' }>;
}> = [
    { key: 'placed', label: 'Order placed', icon: ClipboardList },
    { key: 'confirmed', label: 'Confirmed', icon: CheckCircle2 },
    { key: 'dispatched', label: 'Dispatched', icon: Truck },
    { key: 'delivered', label: 'Delivered', icon: Package },
  ];

const STATUS_INDEX: Record<string, number> = {
  placed: 0,
  confirmed: 1,
  dispatched: 2,
  delivered: 3,
};

function formatPaymentMethod(method: string): string {
  switch (method) {
    case 'cod':
      return 'Cash on Delivery (COD)';
    case 'razorpay':
      return 'Online Payment (Razorpay)';
    case 'b2b_invoice':
      return 'B2B Proforma Invoice';
    default:
      return method;
  }
}

function formatPaymentStatus(status: string | undefined, method: string): string {
  const normalized = (status || '').toLowerCase();
  switch (normalized) {
    case 'cod_due':
      return 'Cash on Delivery';
    case 'paid':
      return 'Paid';
    case 'pending':
      return 'Pending';
    case 'failed':
      return 'Payment Failed';
    case 'cancelled':
      return 'Cancelled';
    default:
      return method === 'cod' ? 'COD Due' : 'Pending';
  }
}

function getPaymentStatusBadgeClass(status: string | undefined, method: string): string {
  const normalized = (status || (method === 'cod' ? 'cod_due' : 'pending')).toLowerCase();
  switch (normalized) {
    case 'paid':
      return 'border-[#009B1C]/25 bg-[#ECFDF0] text-[#007B16]';
    case 'cod_due':
      return 'border-[#0369A1]/20 bg-[#E0F2FE] text-[#075985]';
    case 'failed':
    case 'cancelled':
      return 'border-[#DC2626]/25 bg-red-50 text-[#991B1B]';
    default:
      return 'border-slate-200 bg-slate-100 text-slate-700';
  }
}

function getDefaultStatusMessage(order: OrderConfirmationData): string {
  if (order.message) return order.message;
  if (order.paymentMethod === 'razorpay') {
    return 'Your online payment is verified and your order has been saved in our system.';
  }
  if (order.paymentMethod === 'b2b_invoice') {
    return 'Your B2B invoice order has been placed and saved. Our team will share the proforma invoice shortly.';
  }
  return 'Your Cash on Delivery (COD) order has been placed and saved. Our team will confirm dispatch and final invoice details.';
}

function readCachedOrder(orderNumber: string): OrderConfirmationData | null {
  if (typeof window === 'undefined' || !orderNumber) return null;
  try {
    const raw = window.sessionStorage.getItem(`auro_order_confirmation_${orderNumber}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as OrderConfirmationData;
    return parsed?.orderNumber === orderNumber ? parsed : null;
  } catch {
    return null;
  }
}

export function cacheOrderConfirmation(order: OrderConfirmationData): void {
  if (typeof window === 'undefined' || !order?.orderNumber) return;
  try {
    window.sessionStorage.setItem(
      `auro_order_confirmation_${order.orderNumber}`,
      JSON.stringify(order)
    );
  } catch {
    // ignore storage quota errors
  }
}

export function OrderSuccessPage() {
  usePageMeta(
    'Order Confirmation',
    'View your Auro Water order reference, payment summary, and current order status.',
    '/checkout/success',
    { noIndex: true }
  );

  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { user, loading: authLoading, refreshAuth } = useAuth();
  const { clearCart } = useCart();
  const handledPaidRedirectRef = useRef<string | null>(null);
  const blockPaidBackRef = useRef(false);

  const stateOrder = (location.state as OrderSuccessLocationState | null)?.order || null;
  const queryOrderNumber = (searchParams.get('order') || '').trim();
  const queryToken = (searchParams.get('token') || '').trim();
  const queryPaid = searchParams.get('paid') === '1';
  const targetOrderNumber = stateOrder?.orderNumber || queryOrderNumber;

  useEffect(() => {
    if (!queryPaid) return;
    blockPaidBackRef.current = true;
    window.history.pushState({ rzpPaidGuard: true }, '', window.location.href);

    const handlePopState = () => {
      if (!blockPaidBackRef.current) return;
      blockPaidBackRef.current = false;
      navigate('/account?section=orders', { replace: true });
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [queryPaid, navigate]);

  const [order, setOrder] = useState<OrderConfirmationData | null>(() => {
    if (stateOrder) return stateOrder;
    if (queryOrderNumber) return readCachedOrder(queryOrderNumber);
    return null;
  });
  const [loading, setLoading] = useState<boolean>(() => {
    if (stateOrder) return false;
    return Boolean(queryOrderNumber);
  });
  const [loadError, setLoadError] = useState<string>('');

  useEffect(() => {
    if (stateOrder) {
      cacheOrderConfirmation(stateOrder);
      setOrder(stateOrder);
      setLoading(false);
      setLoadError('');
      return;
    }

    if (!targetOrderNumber) {
      setLoading(false);
      setLoadError('No order reference was provided.');
      return;
    }

    if (authLoading) {
      return;
    }

    const cached = readCachedOrder(targetOrderNumber);
    const effectiveToken = queryToken || cached?.confirmationToken || '';

    if (!user && !effectiveToken) {
      if (cached) {
        setOrder(cached);
        setLoadError('');
      } else {
        setLoadError(
          'Sign in to your account to view saved order details, or open the confirmation link from your completed checkout.'
        );
      }
      setLoading(false);
      return;
    }

    let active = true;
    async function fetchLiveOrder() {
      setLoading(!cached);
      setLoadError('');
      try {
        const endpoint = effectiveToken
          ? `/api/orders/${encodeURIComponent(targetOrderNumber)}?token=${encodeURIComponent(effectiveToken)}`
          : `/api/orders/${encodeURIComponent(targetOrderNumber)}`;

        const res = await apiFetch(endpoint, { cache: 'no-store' });
        const data = await res.json();
        if (!active) return;

        if (!res.ok || !data.order) {
          if (!cached) {
            setLoadError(
              data.error || 'We could not load the details for this order reference.'
            );
          }
          return;
        }

        const nextOrder: OrderConfirmationData = {
          orderNumber: data.order.orderNumber,
          confirmationToken: data.order.confirmationToken || effectiveToken || undefined,
          paymentMethod: data.order.paymentMethod,
          paymentStatus: data.order.paymentStatus,
          orderStatus: data.order.orderStatus,
          subtotalAmount: data.order.subtotalAmount ?? null,
          razorpayPaymentId: data.order.razorpayPaymentId ?? cached?.razorpayPaymentId ?? null,
          itemCount:
            typeof data.order.itemCount === 'number' && data.order.itemCount > 0
              ? data.order.itemCount
              : cached?.itemCount ?? 0,
          message: cached?.message,
          createdAt: data.order.createdAt,
        };
        cacheOrderConfirmation(nextOrder);
        setOrder(nextOrder);
        if (
          queryPaid &&
          nextOrder.paymentStatus === 'paid' &&
          handledPaidRedirectRef.current !== nextOrder.orderNumber
        ) {
          handledPaidRedirectRef.current = nextOrder.orderNumber;
          try {
            window.sessionStorage.removeItem('auro_rzp_in_flight_order_v1');
          } catch {
            // ignore sessionStorage errors
          }
          clearCart();
          if (user) void refreshAuth();
        }
      } catch {
        if (active && !cached) {
          setLoadError('Unable to reach the server to load your order summary.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void fetchLiveOrder();
    return () => {
      active = false;
    };
  }, [stateOrder, targetOrderNumber, queryToken, queryPaid, user, authLoading, clearCart, refreshAuth]);

  const normalizedOrderStatus = (order?.orderStatus || 'placed').toLowerCase();
  const isCancelled = normalizedOrderStatus === 'cancelled';
  const currentStepIndex =
    normalizedOrderStatus in STATUS_INDEX ? STATUS_INDEX[normalizedOrderStatus] : 0;

  return (
    <section
      aria-label="Order confirmation"
      className="bg-white pt-2 pb-12 sm:pt-3 sm:pb-16"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="mb-3 hidden text-xs text-slate-500 md:block">
          <Link to="/" className="hover:text-[#0878D1]">
            Home
          </Link>
          <span className="mx-2">/</span>
          <Link to="/cart" className="hover:text-[#0878D1]">
            Cart
          </Link>
          <span className="mx-2">/</span>
          <Link to="/checkout" className="hover:text-[#0878D1]">
            Checkout
          </Link>
          <span className="mx-2">/</span>
          <span className="font-medium text-slate-900">Order Confirmation</span>
        </nav>

        {loading ? (
          <BrandLoader label="Loading Order Confirmation..." className="w-full rounded-3xl border-[#DCE8FA] shadow-[0_14px_40px_rgba(23,35,56,0.07)]" />
        ) : !order ? (
          <div
            role="alert"
            className="w-full rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-[0_14px_40px_rgba(23,35,56,0.07)] sm:p-10"
          >
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-orange-50 text-[#C93000] ring-4 ring-orange-50/70">
              <AlertCircle className="h-7 w-7" aria-hidden="true" />
            </div>
            <h1 className="mt-4 font-display text-2xl font-bold text-[#172338]">
              Order Details Unavailable
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              {loadError ||
                'We could not locate this order confirmation. You can view your placed orders in your account or contact our support team.'}
            </p>
            {targetOrderNumber && (
              <p className="mt-3 inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1 font-mono text-xs font-semibold text-[#172338]">
                Reference: {targetOrderNumber}
              </p>
            )}
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link
                to="/account"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0369A1] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#075985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1] focus-visible:ring-offset-2"
              >
                <ClipboardList className="h-4 w-4" aria-hidden="true" />
                <span>View My Orders</span>
              </Link>
              <Link
                to="/enquiry"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-[#172338] transition-colors hover:border-[#0369A1] hover:text-[#0369A1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1] focus-visible:ring-offset-2"
              >
                <HelpCircle className="h-4 w-4" aria-hidden="true" />
                <span>Contact Support</span>
              </Link>
            </div>
          </div>
        ) : (
          <div className="w-full overflow-hidden rounded-3xl border border-[#D4E6FA] bg-white shadow-[0_14px_40px_rgba(11,31,51,0.06)]">
            {/* Top accent bar */}
            <div
              aria-hidden="true"
              className="h-1.5 w-full bg-gradient-to-r from-[#0878D1] via-[#0EA5E9] to-[#059669]"
            />

            <div className="p-5 sm:p-8 lg:p-10">
              {/* Full-width Success Header */}
              <div className="flex flex-col items-center justify-between gap-4 border-b border-slate-100 pb-6 text-center lg:flex-row lg:text-left">
                <div className="flex flex-col items-center gap-4 lg:flex-row">
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[#ECFDF5] text-[#059669] ring-8 ring-[#ECFDF5]/60">
                    <CheckCircle2 className="h-9 w-9" aria-hidden="true" />
                  </div>

                  <div>
                    <h1 className="font-display text-2xl font-extrabold tracking-tight text-[#0B1F33] sm:text-3xl">
                      Order placed successfully
                    </h1>
                    <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
                      {getDefaultStatusMessage(order)}
                    </p>
                  </div>
                </div>

                <div className="inline-flex shrink-0 items-center gap-2 rounded-full border border-[#DCE8FA] bg-[#F4F9FF] px-4 py-2 text-xs font-semibold text-[#0B1F33] sm:text-sm">
                  <span className="text-slate-600">Order Reference:</span>
                  <span className="font-mono font-bold text-[#0878D1]">{order.orderNumber}</span>
                </div>
              </div>

              {/* 2-Column Body filling the full 1440px container */}
              <div className="mt-7 grid gap-6 lg:grid-cols-12 lg:items-start">
                {/* Left Column: Order Progress + Actions */}
                <div className="space-y-6 lg:col-span-7">
                  <section
                    aria-label="Order progress"
                    className="rounded-2xl border border-[#DCEBFA] bg-[#F5FAFF] p-4 sm:p-6"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h2 className="font-display text-sm font-bold text-[#0B1F33] sm:text-base">
                        Order Progress
                      </h2>
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 text-xs font-semibold ${isCancelled
                            ? 'border-[#DC2626]/25 bg-red-50 text-[#991B1B]'
                            : normalizedOrderStatus === 'delivered'
                              ? 'border-[#059669]/25 bg-[#ECFDF5] text-[#047857]'
                              : 'border-[#0878D1]/20 bg-white text-[#0878D1]'
                          }`}
                      >
                        {isCancelled ? (
                          <>
                            <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Status: Cancelled</span>
                          </>
                        ) : (
                          <>
                            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>
                              Current status:{' '}
                              {PROGRESS_STEPS[currentStepIndex]?.label || 'Order placed'}
                            </span>
                          </>
                        )}
                      </span>
                    </div>

                    {isCancelled ? (
                      <div
                        role="status"
                        className="mt-4 flex items-center gap-2.5 rounded-xl border border-[#DC2626]/25 bg-white px-4 py-3 text-xs font-medium text-[#991B1B]"
                      >
                        <XCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>
                          This order is currently marked as cancelled. Please contact support if you
                          need assistance.
                        </span>
                      </div>
                    ) : (
                      <ol className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-4 sm:gap-3">
                        {PROGRESS_STEPS.map((step, idx) => {
                          const StepIcon = step.icon;
                          const isCompleted =
                            normalizedOrderStatus === 'delivered'
                              ? true
                              : idx < currentStepIndex;
                          const isCurrent =
                            normalizedOrderStatus !== 'delivered' && idx === currentStepIndex;

                          const statusText = isCompleted
                            ? 'Completed'
                            : isCurrent
                              ? 'Current'
                              : 'Pending';

                          return (
                            <li
                              key={step.key}
                              aria-current={isCurrent ? 'step' : undefined}
                              className={`relative flex items-center gap-3 rounded-xl border p-3 sm:flex-col sm:items-center sm:p-4 sm:text-center ${isCurrent
                                  ? 'border-[#0878D1] bg-white shadow-sm ring-1 ring-[#0878D1]/15'
                                  : isCompleted
                                    ? 'border-[#059669]/30 bg-[#ECFDF5]/60'
                                    : 'border-slate-200/80 bg-white/70'
                                }`}
                            >
                              <span
                                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border text-xs font-bold ${isCompleted
                                    ? 'border-[#059669] bg-[#059669] text-white'
                                    : isCurrent
                                      ? 'border-[#0878D1] bg-[#0878D1] text-white'
                                      : 'border-slate-300 bg-slate-100 text-slate-500'
                                  }`}
                              >
                                {isCompleted ? (
                                  <Check className="h-4 w-4" aria-hidden="true" />
                                ) : (
                                  <StepIcon className="h-4 w-4" aria-hidden="true" />
                                )}
                              </span>

                              <div className="min-w-0">
                                <p
                                  className={`text-xs font-bold sm:text-[13px] ${isCurrent || isCompleted ? 'text-[#0B1F33]' : 'text-slate-500'
                                    }`}
                                >
                                  {step.label}
                                </p>
                                <p
                                  className={`mt-0.5 text-[11px] font-semibold ${isCompleted
                                      ? 'text-[#047857]'
                                      : isCurrent
                                        ? 'text-[#0878D1]'
                                        : 'text-slate-500'
                                    }`}
                                >
                                  {statusText}
                                </p>
                              </div>
                            </li>
                          );
                        })}
                      </ol>
                    )}
                  </section>

                  {/* Actions */}
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <Link
                      to="/account"
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0878D1] px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#0663AE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0878D1] focus-visible:ring-offset-2"
                    >
                      <ClipboardList className="h-4 w-4" aria-hidden="true" />
                      <span>View My Orders</span>
                    </Link>

                    <Link
                      to="/products"
                      className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-[#0B1F33] transition-colors hover:border-[#0878D1] hover:text-[#0878D1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0878D1] focus-visible:ring-offset-2"
                    >
                      <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                      <span>Continue Shopping</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>

                    <Link
                      to="/enquiry"
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-3 text-xs font-semibold text-[#0878D1] hover:bg-[#EBF5FF] sm:ml-auto sm:text-sm"
                    >
                      <HelpCircle className="h-4 w-4" aria-hidden="true" />
                      <span>Need help? Contact Support</span>
                    </Link>
                  </div>
                </div>

                {/* Right Column: Order Summary */}
                <section aria-label="Order summary" className="lg:col-span-5">
                  <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
                    <h2 className="font-display text-xs font-bold uppercase tracking-wider text-slate-500">
                      Order Summary
                    </h2>
                    <dl className="mt-3 divide-y divide-slate-200/80">
                      <div className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                        <dt className="text-slate-600">Order Reference</dt>
                        <dd className="font-mono font-bold text-[#0B1F33]">{order.orderNumber}</dd>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                        <dt className="text-slate-600">Payment Method</dt>
                        <dd className="font-semibold text-[#047857]">
                          {formatPaymentMethod(order.paymentMethod)}
                        </dd>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                        <dt className="text-slate-600">Payment Status</dt>
                        <dd>
                          <span
                            className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getPaymentStatusBadgeClass(
                              order.paymentStatus,
                              order.paymentMethod
                            )}`}
                          >
                            {formatPaymentStatus(order.paymentStatus, order.paymentMethod)}
                          </span>
                        </dd>
                      </div>

                      {order.razorpayPaymentId && (
                        <div className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                          <dt className="text-slate-600">Razorpay Payment ID</dt>
                          <dd className="font-mono text-xs font-semibold text-[#0B1F33]">
                            {order.razorpayPaymentId}
                          </dd>
                        </div>
                      )}

                      <div className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                        <dt className="text-slate-600">Order Total</dt>
                        <dd className="font-display text-base font-bold text-[#0B1F33]">
                          {order.subtotalAmount != null
                            ? formatInr(order.subtotalAmount)
                            : 'Confirmed on dispatch'}
                        </dd>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                        <dt className="text-slate-600">Total Quantity</dt>
                        <dd className="font-semibold text-[#0B1F33]">{order.itemCount}</dd>
                      </div>
                    </dl>
                  </div>
                </section>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
