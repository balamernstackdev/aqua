import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Copy,
  CreditCard,
  Headphones,
  MapPin,
  Package,
  RefreshCw,
  ShoppingBag,
  ShieldAlert,
  Truck,
  User,
} from 'lucide-react';
import { AccountSidebarNav, type AccountSection } from '@/components/AccountSidebarNav';
import { BrandLoader } from '@/components/BrandLoader';
import { useAuth } from '@/context/AuthContext';
import { useWishlist } from '@/context/WishlistContext';
import { apiFetch } from '@/lib/api';
import { formatInr } from '@/lib/currency';
import {
  formatOrderStatusLabel,
  formatPaymentBadge,
  formatPaymentMethodLabel,
  getOrderStatusClass,
  maskPaymentId,
} from '@/lib/orderFormat';
import { usePageMeta } from '@/lib/usePageMeta';

interface OrderDetailItem {
  id: number;
  productId: number | null;
  variantId: number | null;
  variantLabel: string | null;
  productSlug: string;
  productName: string;
  sku: string | null;
  quantity: number;
  unitPrice: number | null;
  lineTotal: number | null;
  productImageUrl: string | null;
}

interface OrderDetailRecord {
  id: number;
  orderNumber: string;
  customerName: string;
  customerEmail: string | null;
  mobileNumber: string;
  shippingAddress: string;
  cityArea: string;
  pincode: string;
  companyName: string | null;
  gstNumber: string | null;
  paymentMethod: string;
  paymentStatus: string;
  orderStatus: string;
  subtotalAmount: number | null;
  currency: string;
  notes: string | null;
  razorpayPaymentId: string | null;
  paidAt: string | null;
  courierName?: string | null;
  trackingNumber?: string | null;
  dispatchNotes?: string | null;
  confirmedAt?: string | null;
  dispatchedAt?: string | null;
  deliveredAt?: string | null;
  cancelledAt?: string | null;
  createdAt: string;
  items: OrderDetailItem[];
}

const PROGRESS_STEPS = [
  { key: 'placed', label: 'Order placed' },
  { key: 'confirmed', label: 'Confirmed' },
  { key: 'dispatched', label: 'Dispatched' },
  { key: 'delivered', label: 'Delivered' },
] as const;

function getCompletedStepIndex(orderStatus: string): number {
  const s = (orderStatus || '').toLowerCase();
  if (s === 'delivered') return 3;
  if (s === 'dispatched') return 2;
  if (s === 'confirmed') return 1;
  return 0; // 'placed' or fallback ('cancelled' also stops at step 0)
}

export function OrderDetailPage() {
  const { orderNumber = '' } = useParams();
  const navigate = useNavigate();
  const {
    user,
    addresses,
    orders,
    loading: authLoading,
    signOut,
  } = useAuth();
  const { items: wishlistItems } = useWishlist();

  const decodedOrderNumber = decodeURIComponent(orderNumber).trim();

  usePageMeta(
    decodedOrderNumber ? `Order ${decodedOrderNumber}` : 'Order Details',
    'View items, payment status, progress tracker, and delivery address for your Auro Water order.',
    decodedOrderNumber ? `/account/orders/${encodeURIComponent(decodedOrderNumber)}` : '/account',
    { noIndex: true }
  );

  const [order, setOrder] = useState<OrderDetailRecord | null>(null);
  const [fetching, setFetching] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [statusCode, setStatusCode] = useState<number | null>(null);
  const [copiedTracking, setCopiedTracking] = useState(false);

  const loadOrder = useCallback(async () => {
    if (!user || !decodedOrderNumber) return;
    setFetching(true);
    setFetchError(null);
    setStatusCode(null);

    try {
      const res = await apiFetch(
        `/api/auth/orders/${encodeURIComponent(decodedOrderNumber)}`,
        { cache: 'no-store' }
      );
      setStatusCode(res.status);
      const data = await res.json();
      if (!res.ok || !data.order) {
        setOrder(null);
        setFetchError(data.error || 'Unable to load order details.');
        return;
      }
      setOrder(data.order as OrderDetailRecord);
    } catch {
      setOrder(null);
      setFetchError('Unable to reach the server. Please check your connection and retry.');
    } finally {
      setFetching(false);
    }
  }, [user, decodedOrderNumber]);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      setFetching(false);
      return;
    }
    void loadOrder();
  }, [authLoading, user, loadOrder]);

  function handleSelectAccountSection(section: AccountSection) {
    if (section === 'overview') {
      navigate('/account');
      return;
    }
    navigate(`/account?section=${encodeURIComponent(section)}`);
  }

  async function handleSignOut() {
    await signOut();
    navigate('/');
  }

  if (authLoading) {
    return (
      <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-8">
        <BrandLoader label="Loading order details..." />
      </div>
    );
  }

  if (!user) {
    const redirectTarget = `/account/orders/${encodeURIComponent(decodedOrderNumber)}`;
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <User className="mx-auto h-10 w-10 text-[#0369A1]" aria-hidden="true" />
          <h1 className="mt-4 font-display text-2xl font-bold text-[#172338]">
            Sign In Required
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Please sign in to your Auro Water customer account to view this order and its delivery address.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              to={`/auth/signin?redirect=${encodeURIComponent(redirectTarget)}`}
              className="rounded-xl bg-[#0369A1] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#075985]"
            >
              Sign In
            </Link>
            <Link
              to="/products"
              className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-800 hover:border-[#0369A1]"
            >
              Browse products
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Fallback thumbnail lookup from summary preview if needed
  const summaryMatch = orders.find((o) => o.orderNumber === decodedOrderNumber);
  const summaryThumbMap = new Map<number, string>();
  if (summaryMatch?.itemsPreview) {
    for (const item of summaryMatch.itemsPreview) {
      if (item.productImageUrl) {
        summaryThumbMap.set(item.id, item.productImageUrl);
      }
    }
  }

  const isCancelled = (order?.orderStatus || '').toLowerCase() === 'cancelled';
  const completedStepIdx = order ? getCompletedStepIndex(order.orderStatus) : 0;
  const paymentBadge = order
    ? formatPaymentBadge(order.paymentMethod, order.paymentStatus)
    : null;

  return (
    <div className="bg-[#F8FBFF]">
      <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <AccountSidebarNav
          variant="mobile"
          activeSection="orders"
          counts={{
            ordersCount: orders.length,
            addressesCount: addresses.length,
            wishlistCount: wishlistItems.length,
          }}
          onSelectSection={handleSelectAccountSection}
          onSignOut={() => void handleSignOut()}
        />

        <div className="grid items-start gap-6 lg:grid-cols-12">
          <AccountSidebarNav
            variant="desktop"
            activeSection="orders"
            counts={{
              ordersCount: orders.length,
              addressesCount: addresses.length,
              wishlistCount: wishlistItems.length,
            }}
            onSelectSection={handleSelectAccountSection}
            onSignOut={() => void handleSignOut()}
          />

          {/* Main Order Details Column */}
          <div className="min-w-0 space-y-5 lg:col-span-9">
            {/* Breadcrumb & Page Title Row */}
            <div>
              <nav
                aria-label="Breadcrumb"
                className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 sm:text-sm"
              >
                <Link
                  to="/account"
                  className="font-medium text-[#0369A1] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1]"
                >
                  My Account
                </Link>
                <span aria-hidden="true">/</span>
                <Link
                  to="/account?section=orders"
                  className="font-medium text-[#0369A1] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1]"
                >
                  My Orders
                </Link>
                <span aria-hidden="true">/</span>
                <span className="font-semibold text-[#172338]">Order Details</span>
              </nav>

              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="h-7 w-1.5 shrink-0 rounded-full bg-[#0369A1]"
                  />
                  <h1 className="font-display text-2xl font-bold tracking-tight text-[#172338] sm:text-3xl">
                    Order Details
                  </h1>
                </div>

                <Link
                  to="/account?section=orders"
                  className="inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-sm font-semibold text-[#0369A1] transition-colors hover:bg-[#E0F2FE]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1]"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  <span>My Orders</span>
                </Link>
              </div>
            </div>

            {fetching ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-10 shadow-xs">
                <BrandLoader label={`Loading order ${decodedOrderNumber}...`} compact />
              </div>
            ) : fetchError || !order ? (
              <div
                role="alert"
                className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-xs"
              >
                {statusCode === 404 || statusCode === 403 ? (
                  <ShieldAlert
                    className="mx-auto h-10 w-10 text-[#FF4208]"
                    aria-hidden="true"
                  />
                ) : (
                  <AlertCircle
                    className="mx-auto h-10 w-10 text-[#FF4208]"
                    aria-hidden="true"
                  />
                )}
                <h2 className="mt-3 font-display text-xl font-bold text-[#172338]">
                  {statusCode === 404
                    ? 'Order not found'
                    : statusCode === 403
                      ? 'Order access restricted'
                      : 'Unable to load order'}
                </h2>
                <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-600">
                  {fetchError || 'We could not find details for this order reference.'}
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  {statusCode !== 404 && statusCode !== 403 && (
                    <button
                      type="button"
                      onClick={() => void loadOrder()}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#0369A1] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#075985]"
                    >
                      <RefreshCw className="h-4 w-4" aria-hidden="true" />
                      <span>Retry</span>
                    </button>
                  )}
                  <Link
                    to="/account?section=orders"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-[#172338] hover:border-[#0369A1]"
                  >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    <span>Back to My Orders</span>
                  </Link>
                  <Link
                    to="/products"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F2942] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#172338]"
                  >
                    <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                    <span>Browse products</span>
                  </Link>
                </div>
              </div>
            ) : (
              <>
                {/* 1. Order Summary Bar Card */}
                <section
                  aria-label="Order summary"
                  className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:px-6 sm:py-4"
                >
                  <div className="grid grid-cols-2 items-center gap-4 sm:grid-cols-3 lg:flex lg:flex-wrap lg:items-center lg:justify-between lg:gap-6">
                    <div className="flex items-center gap-3">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E0F2FE] text-[#0369A1]">
                        <Package className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-[11px] font-medium text-slate-500">Order ID</p>
                        <p className="truncate font-mono text-sm font-bold text-[#172338] sm:text-base">
                          {order.orderNumber}
                        </p>
                      </div>
                    </div>

                    <div className="lg:border-l lg:border-slate-200 lg:pl-6">
                      <p className="text-[11px] font-medium text-slate-500">Placed on</p>
                      <p className="text-sm font-bold text-[#172338]">
                        {new Date(order.createdAt).toLocaleDateString('en-IN')}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 lg:border-l lg:border-slate-200 lg:pl-6">
                      <span
                        aria-label={`Order status: ${formatOrderStatusLabel(order.orderStatus)}`}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${getOrderStatusClass(
                          order.orderStatus
                        )}`}
                      >
                        <span
                          aria-hidden="true"
                          className={`h-1.5 w-1.5 rounded-full ${
                            isCancelled ? 'bg-[#C93000]' : 'bg-[#009B1C]'
                          }`}
                        />
                        <span>{formatOrderStatusLabel(order.orderStatus)}</span>
                      </span>

                      {paymentBadge && (
                        <span
                          aria-label={`Payment status: ${paymentBadge.label}`}
                          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${paymentBadge.toneClass}`}
                        >
                          <CreditCard className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>{paymentBadge.label}</span>
                        </span>
                      )}
                    </div>

                    <div className="text-right lg:border-l lg:border-slate-200 lg:pl-6">
                      <p className="text-[11px] font-medium text-slate-500">Order Total</p>
                      <p className="font-display text-lg font-extrabold text-[#172338] sm:text-xl">
                        {order.subtotalAmount != null
                          ? formatInr(order.subtotalAmount)
                          : 'Confirm on enquiry'}
                      </p>
                    </div>
                  </div>
                </section>

                {/* 2. Order Progress Tracker */}
                <section
                  aria-label="Order progress"
                  className="rounded-2xl border border-slate-200 bg-white px-4 py-5 shadow-xs sm:px-8 sm:py-6"
                >
                  {isCancelled && (
                    <div
                      role="status"
                      className="mb-4 flex items-center gap-2 rounded-xl border border-orange-200 bg-orange-50 px-3.5 py-2.5 text-xs font-semibold text-[#C93000]"
                    >
                      <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>This order has been cancelled.</span>
                    </div>
                  )}

                  <ol className="grid grid-cols-4 items-start gap-1 sm:gap-0">
                    {PROGRESS_STEPS.map((step, idx) => {
                      const reached = !isCancelled ? idx <= completedStepIdx : idx === 0;
                      const connectorActive =
                        !isCancelled && idx < completedStepIdx;
                      const stageTimestamp =
                        step.key === 'placed'
                          ? order.createdAt
                          : step.key === 'confirmed'
                            ? order.confirmedAt
                            : step.key === 'dispatched'
                              ? order.dispatchedAt
                              : order.deliveredAt;

                      return (
                        <li key={step.key} className="relative flex flex-col items-center text-center">
                          {/* Connecting horizontal bar between step circles */}
                          {idx < PROGRESS_STEPS.length - 1 && (
                            <span
                              aria-hidden="true"
                              className={`absolute left-1/2 top-3.5 h-[2px] w-full sm:top-4 ${
                                connectorActive ? 'bg-[#009B1C]' : 'bg-slate-200'
                              }`}
                            />
                          )}

                          <span
                            aria-hidden="true"
                            className={`relative z-10 flex h-7 w-7 items-center justify-center rounded-full border-2 transition-colors sm:h-8 sm:w-8 ${
                              reached
                                ? 'border-[#009B1C] bg-[#009B1C] text-white shadow-xs'
                                : 'border-slate-300 bg-white text-transparent'
                            }`}
                          >
                            {reached && <Check className="h-4 w-4 stroke-[2.5]" />}
                          </span>

                          <span
                            className={`mt-2 text-[11px] leading-tight sm:text-xs ${
                              reached
                                ? 'font-bold text-[#172338]'
                                : 'font-medium text-slate-400'
                            }`}
                          >
                            {step.label}
                          </span>
                          {reached && stageTimestamp && (
                            <span className="mt-0.5 text-[10px] text-slate-500">
                              {new Date(stageTimestamp).toLocaleDateString('en-IN')}
                            </span>
                          )}
                          <span className="sr-only">
                            {reached ? 'Completed stage' : 'Pending stage'}
                          </span>
                        </li>
                      );
                    })}
                  </ol>
                </section>

                {/* 3. Details Split Panels */}
                <div className="grid items-start gap-5 lg:grid-cols-12">
                  {/* Left Column: Items + Delivery Address */}
                  <div className="min-w-0 space-y-5 lg:col-span-7">
                    {/* Items in this order */}
                    <section
                      aria-labelledby="order-items-heading"
                      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
                    >
                      <h2
                        id="order-items-heading"
                        className="flex items-center gap-2 font-display text-base font-bold text-[#172338] sm:text-lg"
                      >
                        <Package className="h-5 w-5 text-[#0369A1]" aria-hidden="true" />
                        <span>Items in this order</span>
                      </h2>

                      {order.items.length === 0 ? (
                        <p className="mt-4 text-sm text-slate-500">
                          No line items found for this order.
                        </p>
                      ) : (
                        <ul className="mt-4 divide-y divide-slate-100 rounded-xl border border-slate-200/80 px-3.5">
                          {order.items.map((it) => {
                            const thumbUrl =
                              it.productImageUrl ||
                              summaryThumbMap.get(it.id) ||
                              '/images/cat-domestic.webp';
                            const itemAmount = it.lineTotal ?? it.unitPrice;
                            return (
                              <li
                                key={it.id}
                                className="flex items-center justify-between gap-3 py-3.5"
                              >
                                <div className="flex min-w-0 flex-1 items-center gap-3.5">
                                  <Link
                                    to={`/products/${it.productSlug}`}
                                    className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200/80 bg-slate-50/70 p-1.5"
                                  >
                                    <img
                                      src={thumbUrl}
                                      alt={it.productName}
                                      className="h-full w-full object-contain"
                                    />
                                  </Link>

                                  <div className="min-w-0 flex-1">
                                    <Link
                                      to={`/products/${it.productSlug}`}
                                      className="line-clamp-2 text-sm font-bold text-[#172338] hover:text-[#0369A1]"
                                    >
                                      {it.productName}
                                    </Link>

                                    {it.variantLabel && (
                                      <span className="mt-1 inline-block rounded bg-[#E0F2FE] px-2 py-0.5 text-[10px] font-semibold text-[#0369A1]">
                                        {it.variantLabel}
                                      </span>
                                    )}

                                    <p className="mt-1 text-xs text-slate-500">
                                      Qty: <strong className="text-slate-700">{it.quantity}</strong>
                                      {it.sku ? ` • SKU: ${it.sku}` : ''}
                                      {it.unitPrice != null && it.quantity > 1
                                        ? ` (${formatInr(it.unitPrice)} each)`
                                        : ''}
                                    </p>
                                  </div>
                                </div>

                                <div className="shrink-0 border-l border-slate-100 pl-3 text-right sm:pl-4">
                                  <p className="font-display text-base font-extrabold text-[#172338]">
                                    {itemAmount != null ? formatInr(itemAmount) : 'Confirm'}
                                  </p>
                                </div>
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </section>

                    {/* Delivery address */}
                    <section
                      aria-labelledby="delivery-address-heading"
                      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
                    >
                      <h2
                        id="delivery-address-heading"
                        className="flex items-center gap-2 font-display text-base font-bold text-[#172338] sm:text-lg"
                      >
                        <MapPin className="h-5 w-5 text-[#009B1C]" aria-hidden="true" />
                        <span>Delivery address</span>
                      </h2>

                      <div className="mt-3.5 space-y-1 text-sm text-slate-700">
                        <p className="font-bold text-[#172338]">{order.customerName}</p>
                        {order.companyName && (
                          <p className="text-xs font-medium text-slate-600">
                            {order.companyName}
                            {order.gstNumber ? ` • GSTIN: ${order.gstNumber}` : ''}
                          </p>
                        )}
                        <p className="leading-relaxed text-slate-600">{order.shippingAddress}</p>
                        <p className="text-slate-600">
                          {order.cityArea} - {order.pincode}
                        </p>
                        <p className="pt-1 text-xs font-medium text-slate-500">
                          Contact: <span className="text-[#172338]">{order.mobileNumber}</span>
                        </p>
                        {order.notes && (
                          <p className="mt-2 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600">
                            <strong>Order notes:</strong> {order.notes}
                          </p>
                        )}
                      </div>
                    </section>

                    {(order.courierName ||
                      order.trackingNumber ||
                      order.dispatchNotes ||
                      order.dispatchedAt ||
                      order.deliveredAt) && (
                      <section
                        aria-labelledby="dispatch-details-heading"
                        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
                      >
                        <h2
                          id="dispatch-details-heading"
                          className="flex items-center gap-2 font-display text-base font-bold text-[#172338] sm:text-lg"
                        >
                          <Truck className="h-5 w-5 text-[#0369A1]" aria-hidden="true" />
                          <span>Shipment &amp; dispatch details</span>
                        </h2>

                        <dl className="mt-3.5 space-y-2.5 text-sm">
                          {order.courierName && (
                            <div className="flex items-center justify-between gap-3">
                              <dt className="text-slate-500">Courier / Carrier</dt>
                              <dd className="font-semibold text-[#172338]">{order.courierName}</dd>
                            </div>
                          )}

                          {order.trackingNumber && (
                            <div className="flex items-center justify-between gap-3">
                              <dt className="text-slate-500">Tracking / AWB</dt>
                              <dd className="flex items-center gap-2">
                                <span className="font-mono text-xs font-bold text-[#172338]">
                                  {order.trackingNumber}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    void navigator.clipboard?.writeText(order.trackingNumber || '');
                                    setCopiedTracking(true);
                                    window.setTimeout(() => setCopiedTracking(false), 1800);
                                  }}
                                  aria-label="Copy tracking number"
                                  className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2 py-0.5 text-[11px] font-semibold text-[#0369A1] hover:border-[#0369A1]"
                                >
                                  <Copy className="h-3 w-3" aria-hidden="true" />
                                  <span>{copiedTracking ? 'Copied' : 'Copy'}</span>
                                </button>
                              </dd>
                            </div>
                          )}

                          {order.dispatchedAt && (
                            <div className="flex items-center justify-between gap-3">
                              <dt className="text-slate-500">Dispatched on</dt>
                              <dd className="font-medium text-[#172338]">
                                {new Date(order.dispatchedAt).toLocaleDateString('en-IN')}
                              </dd>
                            </div>
                          )}

                          {order.deliveredAt && (
                            <div className="flex items-center justify-between gap-3">
                              <dt className="text-slate-500">Delivered on</dt>
                              <dd className="font-medium text-[#007B16]">
                                {new Date(order.deliveredAt).toLocaleDateString('en-IN')}
                              </dd>
                            </div>
                          )}
                        </dl>

                        {order.dispatchNotes && (
                          <p className="mt-3 rounded-xl bg-slate-50 px-3 py-2.5 text-xs text-slate-600">
                            <strong className="text-slate-800">Dispatch note:</strong>{' '}
                            {order.dispatchNotes}
                          </p>
                        )}
                      </section>
                    )}
                  </div>

                  {/* Right Column: Payment Details + Help & Support */}
                  <div className="min-w-0 space-y-5 lg:col-span-5">
                    {/* Payment details */}
                    <section
                      aria-labelledby="payment-details-heading"
                      className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
                    >
                      <div className="p-5">
                        <h2
                          id="payment-details-heading"
                          className="flex items-center gap-2 font-display text-base font-bold text-[#172338] sm:text-lg"
                        >
                          <CreditCard className="h-5 w-5 text-[#0369A1]" aria-hidden="true" />
                          <span>Payment details</span>
                        </h2>

                        <dl className="mt-4 space-y-3 text-sm">
                          <div className="flex items-center justify-between gap-3">
                            <dt className="text-slate-500">Payment method</dt>
                            <dd className="text-right font-semibold text-[#172338]">
                              {formatPaymentMethodLabel(order.paymentMethod)}
                            </dd>
                          </div>

                          <div className="flex items-center justify-between gap-3">
                            <dt className="text-slate-500">Payment status</dt>
                            <dd>
                              {paymentBadge && (
                                <span
                                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${paymentBadge.toneClass}`}
                                >
                                  <span
                                    aria-hidden="true"
                                    className="h-1.5 w-1.5 rounded-full bg-current"
                                  />
                                  <span>{paymentBadge.label}</span>
                                </span>
                              )}
                            </dd>
                          </div>

                          <div className="flex items-center justify-between gap-3">
                            <dt className="text-slate-500">Payment ID</dt>
                            <dd className="font-mono text-xs font-semibold text-[#172338]">
                              {maskPaymentId(order.razorpayPaymentId)}
                            </dd>
                          </div>
                        </dl>
                      </div>

                      <div className="flex items-center justify-between border-t border-slate-200/80 bg-[#ECF7FC] px-5 py-3.5">
                        <span className="font-display text-sm font-bold text-[#172338]">
                          Total
                        </span>
                        <span className="font-display text-lg font-extrabold text-[#172338]">
                          {order.subtotalAmount != null
                            ? formatInr(order.subtotalAmount)
                            : 'Confirm on enquiry'}
                        </span>
                      </div>
                    </section>

                    {/* Help and support */}
                    <section
                      aria-labelledby="order-help-heading"
                      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
                    >
                      <h2
                        id="order-help-heading"
                        className="flex items-center gap-2 font-display text-base font-bold text-[#172338] sm:text-lg"
                      >
                        <Headphones className="h-5 w-5 text-[#0369A1]" aria-hidden="true" />
                        <span>Need help with this order?</span>
                      </h2>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
                        Have a question or need assistance? Our support team is here to help.
                      </p>

                      <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
                        <Link
                          to="/contact"
                          className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#0369A1] px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#075985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1] focus-visible:ring-offset-2 sm:text-sm"
                        >
                          <Headphones className="h-4 w-4 shrink-0" aria-hidden="true" />
                          <span>Contact support</span>
                        </Link>
                        <Link
                          to="/products"
                          className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-[#172338] transition-colors hover:border-[#0369A1] hover:text-[#0369A1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1] sm:text-sm"
                        >
                          <ShoppingBag className="h-4 w-4 shrink-0 text-[#0369A1]" aria-hidden="true" />
                          <span>Continue shopping</span>
                        </Link>
                      </div>
                    </section>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
