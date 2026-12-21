import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  CreditCard,
  ExternalLink,
  MapPin,
  Menu,
  MessageCircle,
  Package,
  Phone,
  ShieldAlert,
  ShoppingBag,
  Truck,
  User,
  X,
  ZoomIn,
} from 'lucide-react';
import { BrandLoader } from '@/components/BrandLoader';
import { AdminSidebar } from '@/components/admin/AdminSidebar';
import {
  ADMIN_NAV_ITEMS,
  type AdminOrderDetail,
  type AdminTab,
} from '@/components/admin/types';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { apiFetch } from '@/lib/api';
import { getWhatsAppHref } from '@/lib/config';
import { usePageMeta } from '@/lib/usePageMeta';

const ORDER_STATUS_COLORS: Record<string, string> = {
  placed: 'border-[#0878D1]/30 bg-[#EBF5FF]/70 text-[#0878D1]',
  confirmed: 'border-indigo-200 bg-indigo-50 text-indigo-700',
  dispatched: 'border-amber-200 bg-amber-50 text-amber-800',
  delivered: 'border-[#059669]/30 bg-[#ECFDF5] text-[#047857]',
  cancelled: 'border-rose-200 bg-rose-50 text-rose-700',
};

const PAYMENT_STATUS_COLORS: Record<string, string> = {
  paid: 'border-[#059669]/30 bg-[#ECFDF5] text-[#047857]',
  cod_due: 'border-amber-200 bg-amber-50 text-amber-800',
  pending: 'border-slate-300 bg-slate-50 text-slate-700',
  failed: 'border-rose-200 bg-rose-50 text-rose-700',
  cancelled: 'border-slate-300 bg-slate-100 text-slate-600',
};

export function AdminOrderDetailPage() {
  const { orderId } = useParams<{ orderId: string }>();
  const navigate = useNavigate();
  const { user, isAdmin, loading: authLoading } = useAuth();
  const { showToast } = useToast();

  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [order, setOrder] = useState<AdminOrderDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [dispatchForm, setDispatchForm] = useState({
    orderStatus: 'placed',
    paymentStatus: 'pending',
    courierName: '',
    trackingNumber: '',
    dispatchNotes: '',
  });

  const [previewImage, setPreviewImage] = useState<{
    url: string;
    alt: string;
    name: string;
    slug?: string;
    unitPrice?: number | null;
  } | null>(null);

  usePageMeta(
    order ? `Order ${order.orderNumber} — Admin` : `Order #${orderId || ''} — Admin`,
    'View order details, ordered products, payment information, and manage dispatch.',
    `/admin/orders/${orderId || ''}`,
    { noIndex: true }
  );

  const loadOrder = useCallback(async () => {
    if (!orderId) {
      setError('Invalid order ID.');
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch(`/api/admin/orders/${encodeURIComponent(orderId)}`, {
        cache: 'no-store',
      });
      const data = await res.json();
      if (!res.ok || !data.order) {
        setError(data.error || 'Could not load order details.');
        setOrder(null);
        return;
      }
      setOrder(data.order);
      setDispatchForm({
        orderStatus: data.order.orderStatus || 'placed',
        paymentStatus: data.order.paymentStatus || 'pending',
        courierName: data.order.courierName || '',
        trackingNumber: data.order.trackingNumber || '',
        dispatchNotes: data.order.dispatchNotes || '',
      });
    } catch {
      setError('Network error while loading order details.');
    } finally {
      setLoading(false);
    }
  }, [orderId]);

  useEffect(() => {
    if (!authLoading && isAdmin) {
      void loadOrder();
    } else if (!authLoading && !isAdmin) {
      setLoading(false);
    }
  }, [authLoading, isAdmin, loadOrder]);

  function handleSelectTab(tab: AdminTab) {
    const target = ADMIN_NAV_ITEMS.find((item) => item.id === tab);
    navigate(target ? target.path : '/admin');
  }

  async function handleSaveDispatch(
    overrideOrderStatus?: string,
    overridePaymentStatus?: string
  ) {
    if (!order) return;
    setSaving(true);
    const payload = {
      orderStatus: overrideOrderStatus ?? dispatchForm.orderStatus,
      paymentStatus: overridePaymentStatus ?? dispatchForm.paymentStatus,
      courierName: dispatchForm.courierName.trim() || null,
      trackingNumber: dispatchForm.trackingNumber.trim() || null,
      dispatchNotes: dispatchForm.dispatchNotes.trim() || null,
    };

    try {
      const res = await apiFetch(`/api/admin/orders/${order.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        showToast({
          tone: 'error',
          title: 'Failed to update order',
          description: data?.error || 'Please try again.',
        });
        return;
      }
      const updated = data?.order ?? payload;
      setOrder((prev) => (prev ? { ...prev, ...updated } : prev));
      setDispatchForm((prev) => ({
        ...prev,
        orderStatus: updated.orderStatus ?? payload.orderStatus,
        paymentStatus: updated.paymentStatus ?? payload.paymentStatus,
        courierName: updated.courierName ?? '',
        trackingNumber: updated.trackingNumber ?? '',
        dispatchNotes: updated.dispatchNotes ?? '',
      }));
      showToast({
        tone: 'success',
        title: 'Order updated',
        description: `${order.orderNumber} dispatch & status saved`,
      });
    } catch {
      showToast({
        tone: 'error',
        title: 'Network error while updating order',
      });
    } finally {
      setSaving(false);
    }
  }

  if (authLoading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12">
        <BrandLoader label="Checking admin session..." />
      </div>
    );
  }

  if (!user || !isAdmin) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <ShieldAlert className="mx-auto h-10 w-10 text-[#FF4208]" aria-hidden="true" />
          <h1 className="mt-4 font-display text-xl font-bold text-[#0B1F33]">
            Admin access required
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Please sign in with an administrator account to view order details.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              to="/auth/signin?redirect=/admin/orders"
              className="rounded-xl bg-[#0878D1] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0663AE]"
            >
              Sign In
            </Link>
            <Link
              to="/"
              className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:border-[#0878D1]"
            >
              Back Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const computedTotal = order
    ? order.items.reduce(
        (sum, x) =>
          sum +
          (x.lineTotal != null
            ? x.lineTotal
            : x.unitPrice != null
              ? x.unitPrice * x.quantity
              : 0),
        0
      )
    : 0;
  const orderTotal = order
    ? order.subtotalAmount ?? (computedTotal > 0 ? computedTotal : null)
    : null;
  const totalQuantity = order
    ? order.items.reduce((sum, x) => sum + x.quantity, 0)
    : 0;

  const whatsappHref = order
    ? getWhatsAppHref(
        `Hello ${order.customerName}, update on your Auro Water order ${order.orderNumber} (Status: ${order.orderStatus}).`
      )
    : null;

  return (
    <div className="admin-shell flex min-h-screen bg-[#F5F8FC] text-[#0B1F33]">
      <AdminSidebar
        activeTab="orders"
        onSelectTab={handleSelectTab}
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setMobileSidebarOpen(true)}
                aria-label="Open admin menu"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:border-[#0878D1]/40 hover:text-[#0878D1] lg:hidden"
              >
                <Menu className="h-5 w-5" aria-hidden="true" />
              </button>

              <nav aria-label="Admin breadcrumb" className="flex flex-wrap items-center gap-2 text-sm">
                <Link to="/admin" className="font-medium text-slate-500 hover:text-[#0878D1]">
                  Admin
                </Link>
                <span className="text-slate-300">/</span>
                <Link
                  to="/admin/orders"
                  className="font-medium text-slate-500 hover:text-[#0878D1]"
                >
                  Orders
                </Link>
                <span className="text-slate-300">/</span>
                <span className="font-mono font-semibold text-[#0B1F33]">
                  {order ? order.orderNumber : `#${orderId}`}
                </span>
              </nav>
            </div>

            <Link
              to="/admin/orders"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#0B1F33] transition-colors hover:border-[#0878D1] hover:text-[#0878D1]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Back to Orders</span>
            </Link>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {loading ? (
            <BrandLoader label="Loading order details..." />
          ) : error || !order ? (
            <div className="rounded-2xl border border-[#FF4208]/30 bg-white p-8 text-center shadow-sm">
              <AlertCircle className="mx-auto h-10 w-10 text-[#FF4208]" aria-hidden="true" />
              <h1 className="mt-3 font-display text-lg font-bold text-[#0B1F33]">
                {error || 'Order not found'}
              </h1>
              <div className="mt-5 flex justify-center gap-3">
                <Link
                  to="/admin/orders"
                  className="rounded-xl bg-[#0878D1] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0663AE]"
                >
                  Return to Orders
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Order Header Card */}
              <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:flex-row sm:items-center sm:p-6">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#EBF5FF] px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#0878D1]">
                      <ShoppingBag className="h-3 w-3" aria-hidden="true" />
                      Order #{order.id}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                      <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                      {new Date(order.createdAt).toLocaleString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                  <h1 className="mt-2 font-mono text-2xl font-bold text-[#0B1F33]">
                    {order.orderNumber}
                  </h1>
                  <p className="mt-0.5 text-sm text-slate-600">
                    {order.customerName} • {order.mobileNumber} • {totalQuantity}{' '}
                    {totalQuantity === 1 ? 'item' : 'items'}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <span
                    className={`rounded-xl border px-3 py-1.5 text-xs font-bold capitalize ${
                      ORDER_STATUS_COLORS[order.orderStatus] ||
                      'border-slate-200 bg-slate-50 text-slate-700'
                    }`}
                  >
                    Order: {order.orderStatus}
                  </span>
                  <span
                    className={`rounded-xl border px-3 py-1.5 text-xs font-bold uppercase ${
                      PAYMENT_STATUS_COLORS[order.paymentStatus] ||
                      'border-slate-200 bg-slate-50 text-slate-700'
                    }`}
                  >
                    {order.paymentMethod} • {order.paymentStatus.replace('_', ' ')}
                  </span>
                  <div className="rounded-xl bg-[#F8FAFC] px-3.5 py-1.5 text-right ring-1 ring-slate-200">
                    <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                      Total
                    </span>
                    <span className="font-display text-base font-bold text-[#0B1F33]">
                      {orderTotal != null ? `₹${orderTotal.toLocaleString('en-IN')}` : 'Confirm'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid items-start gap-6 lg:grid-cols-12">
                {/* LEFT: Ordered Products + Dispatch Management */}
                <div className="space-y-6 lg:col-span-8">
                  {/* Ordered Products */}
                  <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6">
                    <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3.5">
                      <h2 className="flex items-center gap-2 font-display text-base font-bold text-[#0B1F33]">
                        <Package className="h-4 w-4 text-[#0878D1]" aria-hidden="true" />
                        <span>Ordered Products ({totalQuantity})</span>
                      </h2>
                    </div>

                    <ul className="mt-4 divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white">
                      {order.items.map((it) => {
                        const imgSrc = it.productImageUrl || '/images/cat-domestic.webp';
                        const imgAlt = it.productImageAlt || it.productName;
                        return (
                          <li
                            key={it.id}
                            className="flex flex-col justify-between gap-3 p-4 text-xs sm:flex-row sm:items-center"
                          >
                            <div className="flex min-w-0 items-center gap-3.5">
                              <button
                                type="button"
                                onClick={() =>
                                  setPreviewImage({
                                    url: imgSrc,
                                    alt: imgAlt,
                                    name: it.productName,
                                    slug: it.productSlug,
                                    unitPrice: it.unitPrice,
                                  })
                                }
                                aria-label={`View image of ${it.productName}`}
                                title="Click to preview product image"
                                className="group relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-50 p-1.5 transition hover:border-[#0878D1]"
                              >
                                <img
                                  src={imgSrc}
                                  alt={imgAlt}
                                  className="h-full w-full object-contain"
                                />
                                <span className="absolute inset-0 flex items-center justify-center bg-[#0B1F33]/40 opacity-0 transition group-hover:opacity-100">
                                  <ZoomIn className="h-4 w-4 text-white" aria-hidden="true" />
                                </span>
                              </button>

                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                  {it.productSlug ? (
                                    <Link
                                      to={`/products/${it.productSlug}`}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1 text-sm font-bold text-[#0878D1] hover:underline"
                                    >
                                      <span>{it.productName}</span>
                                      <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                                    </Link>
                                  ) : (
                                    <p className="text-sm font-bold text-slate-900">{it.productName}</p>
                                  )}
                                  {it.variantLabel && (
                                    <span className="inline-block rounded bg-[#EBF5FF] px-2 py-0.5 text-[10px] font-semibold text-[#0878D1]">
                                      {it.variantLabel}
                                    </span>
                                  )}
                                </div>

                                <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-slate-500">
                                  <span>
                                    Qty: <strong className="text-slate-800">{it.quantity}</strong>
                                  </span>
                                  <span>•</span>
                                  <span>
                                    Price:{' '}
                                    <strong className="text-slate-800">
                                      {it.unitPrice != null
                                        ? `₹${it.unitPrice.toLocaleString('en-IN')}`
                                        : 'On Enquiry'}
                                    </strong>
                                  </span>
                                  {it.sku && (
                                    <>
                                      <span>•</span>
                                      <span className="font-mono">SKU: {it.sku}</span>
                                    </>
                                  )}
                                </div>

                                <div className="mt-2 flex flex-wrap items-center gap-3">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setPreviewImage({
                                        url: imgSrc,
                                        alt: imgAlt,
                                        name: it.productName,
                                        slug: it.productSlug,
                                        unitPrice: it.unitPrice,
                                      })
                                    }
                                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600 hover:text-[#0878D1]"
                                  >
                                    <ZoomIn className="h-3 w-3" aria-hidden="true" />
                                    <span>View Image</span>
                                  </button>
                                  {it.productSlug && (
                                    <Link
                                      to={`/products/${it.productSlug}`}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0878D1] hover:underline"
                                    >
                                      <span>Open Product Listing</span>
                                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                                    </Link>
                                  )}
                                </div>
                              </div>
                            </div>

                            <div className="shrink-0 text-left sm:text-right">
                              <p className="text-sm font-bold text-[#0B1F33]">
                                {it.lineTotal != null
                                  ? `₹${it.lineTotal.toLocaleString('en-IN')}`
                                  : it.unitPrice != null
                                    ? `₹${(it.unitPrice * it.quantity).toLocaleString('en-IN')}`
                                    : 'Confirm'}
                              </p>
                              {it.unitPrice != null && (
                                <p className="text-[11px] text-slate-400">
                                  ₹{it.unitPrice.toLocaleString('en-IN')} × {it.quantity}
                                </p>
                              )}
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  </section>

                  {/* Dispatch & Status Management */}
                  <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3.5">
                      <div className="flex items-center gap-2">
                        <Truck className="h-4 w-4 text-[#0878D1]" aria-hidden="true" />
                        <h2 className="font-display text-base font-bold text-[#0B1F33]">
                          Dispatch &amp; Status Management
                        </h2>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        {order.orderStatus !== 'confirmed' &&
                          order.orderStatus !== 'dispatched' &&
                          order.orderStatus !== 'delivered' &&
                          order.orderStatus !== 'cancelled' && (
                            <button
                              type="button"
                              disabled={saving}
                              onClick={() => void handleSaveDispatch('confirmed')}
                              className="rounded-lg bg-[#EBF5FF] px-2.5 py-1 text-[11px] font-semibold text-[#0878D1] hover:bg-[#BAE6FD] disabled:opacity-60"
                            >
                              Confirm Order
                            </button>
                          )}
                        {order.orderStatus !== 'dispatched' &&
                          order.orderStatus !== 'delivered' &&
                          order.orderStatus !== 'cancelled' && (
                            <button
                              type="button"
                              disabled={saving}
                              onClick={() => void handleSaveDispatch('dispatched')}
                              className="rounded-lg bg-amber-100 px-2.5 py-1 text-[11px] font-semibold text-amber-900 hover:bg-amber-200 disabled:opacity-60"
                            >
                              Mark Dispatched
                            </button>
                          )}
                        {order.orderStatus !== 'delivered' &&
                          order.orderStatus !== 'cancelled' && (
                            <button
                              type="button"
                              disabled={saving}
                              onClick={() => void handleSaveDispatch('delivered')}
                              className="rounded-lg bg-[#ECFDF5] px-2.5 py-1 text-[11px] font-semibold text-[#047857] ring-1 ring-[#059669]/30 hover:bg-emerald-100 disabled:opacity-60"
                            >
                              Mark Delivered
                            </button>
                          )}
                        {order.paymentStatus !== 'paid' &&
                          order.orderStatus !== 'cancelled' && (
                            <button
                              type="button"
                              disabled={saving}
                              onClick={() => void handleSaveDispatch(undefined, 'paid')}
                              className="rounded-lg bg-white px-2.5 py-1 text-[11px] font-semibold text-[#0B1F33] ring-1 ring-slate-200 hover:border-[#059669] hover:text-[#047857] disabled:opacity-60"
                            >
                              Mark Paid
                            </button>
                          )}
                      </div>
                    </div>

                    <div className="mt-4 grid gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="order-detail-status"
                          className="block text-xs font-semibold text-slate-700"
                        >
                          Order Status
                        </label>
                        <select
                          id="order-detail-status"
                          value={dispatchForm.orderStatus}
                          onChange={(e) =>
                            setDispatchForm((prev) => ({ ...prev, orderStatus: e.target.value }))
                          }
                          className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-[#0B1F33] focus:border-[#0878D1] focus:outline-none"
                        >
                          <option value="placed">Placed</option>
                          <option value="confirmed">Confirmed</option>
                          <option value="dispatched">Dispatched</option>
                          <option value="delivered">Delivered</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="order-detail-pay-status"
                          className="block text-xs font-semibold text-slate-700"
                        >
                          Payment Status
                        </label>
                        <select
                          id="order-detail-pay-status"
                          value={dispatchForm.paymentStatus}
                          onChange={(e) =>
                            setDispatchForm((prev) => ({ ...prev, paymentStatus: e.target.value }))
                          }
                          className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-[#0B1F33] focus:border-[#0878D1] focus:outline-none"
                        >
                          <option value="pending">Pending</option>
                          <option value="cod_due">COD</option>
                          <option value="paid">Paid</option>
                          <option value="failed">Failed</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="order-detail-courier"
                          className="block text-xs font-semibold text-slate-700"
                        >
                          Courier / Carrier Name
                        </label>
                        <input
                          id="order-detail-courier"
                          type="text"
                          value={dispatchForm.courierName}
                          onChange={(e) =>
                            setDispatchForm((prev) => ({ ...prev, courierName: e.target.value }))
                          }
                          placeholder="e.g., BlueDart, DTDC, Self Delivery"
                          className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-[#0B1F33] focus:border-[#0878D1] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="order-detail-tracking"
                          className="block text-xs font-semibold text-slate-700"
                        >
                          Tracking / AWB Number
                        </label>
                        <input
                          id="order-detail-tracking"
                          type="text"
                          value={dispatchForm.trackingNumber}
                          onChange={(e) =>
                            setDispatchForm((prev) => ({ ...prev, trackingNumber: e.target.value }))
                          }
                          placeholder="e.g., AWB123456789"
                          className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 font-mono text-xs text-[#0B1F33] focus:border-[#0878D1] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="mt-4">
                      <label
                        htmlFor="order-detail-notes"
                        className="block text-xs font-semibold text-slate-700"
                      >
                        Dispatch / Delivery Notes (shown on customer Order Details when set)
                      </label>
                      <textarea
                        id="order-detail-notes"
                        rows={3}
                        value={dispatchForm.dispatchNotes}
                        onChange={(e) =>
                          setDispatchForm((prev) => ({ ...prev, dispatchNotes: e.target.value }))
                        }
                        placeholder="Optional courier branch, vehicle contact, or delivery instructions..."
                        className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-[#0B1F33] focus:border-[#0878D1] focus:outline-none"
                      />
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                      <div className="flex flex-wrap gap-2 text-[11px] text-slate-500">
                        <span>Placed: {new Date(order.createdAt).toLocaleDateString('en-IN')}</span>
                        {order.confirmedAt && (
                          <span>
                            • Confirmed: {new Date(order.confirmedAt).toLocaleDateString('en-IN')}
                          </span>
                        )}
                        {order.dispatchedAt && (
                          <span>
                            • Dispatched: {new Date(order.dispatchedAt).toLocaleDateString('en-IN')}
                          </span>
                        )}
                        {order.deliveredAt && (
                          <span>
                            • Delivered: {new Date(order.deliveredAt).toLocaleDateString('en-IN')}
                          </span>
                        )}
                        {order.cancelledAt && (
                          <span className="text-rose-600">
                            • Cancelled: {new Date(order.cancelledAt).toLocaleDateString('en-IN')}
                          </span>
                        )}
                      </div>

                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => void handleSaveDispatch()}
                        className="rounded-xl bg-[#0878D1] px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-[#0663AE] disabled:opacity-60"
                      >
                        {saving ? 'Saving...' : 'Save Dispatch & Status'}
                      </button>
                    </div>
                  </section>
                </div>

                {/* RIGHT: Customer, Shipping & Payment Details */}
                <aside className="space-y-6 lg:col-span-4">
                  <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6">
                    <h2 className="flex items-center gap-2 border-b border-slate-100 pb-3 font-display text-base font-bold text-[#0B1F33]">
                      <User className="h-4 w-4 text-[#0878D1]" aria-hidden="true" />
                      <span>Customer &amp; Shipping</span>
                    </h2>

                    <dl className="mt-4 space-y-3.5 text-xs">
                      <div>
                        <dt className="text-slate-500">Customer Name</dt>
                        <dd className="mt-0.5 text-sm font-bold text-[#0B1F33]">
                          {order.customerName}
                        </dd>
                      </div>

                      <div>
                        <dt className="text-slate-500">Mobile Number</dt>
                        <dd className="mt-0.5">
                          <a
                            href={`tel:${order.mobileNumber}`}
                            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0878D1] hover:underline"
                          >
                            <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{order.mobileNumber}</span>
                          </a>
                        </dd>
                      </div>

                      {order.customerEmail && (
                        <div>
                          <dt className="text-slate-500">Email</dt>
                          <dd className="mt-0.5 font-medium text-slate-800">{order.customerEmail}</dd>
                        </div>
                      )}

                      <div>
                        <dt className="text-slate-500">Shipping Address</dt>
                        <dd className="mt-1 flex items-start gap-1.5 leading-relaxed text-slate-800">
                          <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                          <span>
                            {order.shippingAddress}, {order.cityArea} ({order.pincode})
                          </span>
                        </dd>
                      </div>

                      {(order.companyName || order.gstNumber) && (
                        <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                          {order.companyName && (
                            <p className="font-semibold text-slate-800">{order.companyName}</p>
                          )}
                          {order.gstNumber && (
                            <p className="mt-0.5 font-mono text-[11px] text-slate-600">
                              GSTIN: {order.gstNumber}
                            </p>
                          )}
                        </div>
                      )}

                      {order.notes && (
                        <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                          <p className="font-semibold text-slate-700">Customer Notes</p>
                          <p className="mt-1 whitespace-pre-line text-slate-600">{order.notes}</p>
                        </div>
                      )}
                    </dl>

                    <div className="mt-5 flex flex-col gap-2 border-t border-slate-100 pt-4">
                      <a
                        href={`tel:${order.mobileNumber}`}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0878D1] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#0663AE]"
                      >
                        <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Call Customer</span>
                      </a>
                      {whatsappHref && (
                        <a
                          href={whatsappHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#059669]/30 bg-[#ECFDF5] px-4 py-2.5 text-xs font-semibold text-[#047857] hover:bg-[#059669] hover:text-white"
                        >
                          <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Message on WhatsApp</span>
                        </a>
                      )}
                    </div>
                  </section>

                  <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6">
                    <h2 className="flex items-center gap-2 border-b border-slate-100 pb-3 font-display text-base font-bold text-[#0B1F33]">
                      <CreditCard className="h-4 w-4 text-[#0878D1]" aria-hidden="true" />
                      <span>Payment Summary</span>
                    </h2>

                    <dl className="mt-4 space-y-2.5 text-xs">
                      <div className="flex items-center justify-between">
                        <dt className="text-slate-500">Method</dt>
                        <dd className="font-bold uppercase text-slate-800">{order.paymentMethod}</dd>
                      </div>
                      <div className="flex items-center justify-between">
                        <dt className="text-slate-500">Status</dt>
                        <dd className="font-bold capitalize text-slate-800">
                          {order.paymentStatus.replace('_', ' ')}
                        </dd>
                      </div>
                      <div className="flex items-center justify-between border-t border-slate-100 pt-2.5">
                        <dt className="font-semibold text-slate-700">Order Total</dt>
                        <dd className="font-display text-base font-bold text-[#0B1F33]">
                          {orderTotal != null ? `₹${orderTotal.toLocaleString('en-IN')}` : 'Confirm'}
                        </dd>
                      </div>
                    </dl>

                    {(order.razorpayOrderId || order.razorpayPaymentId || order.paidAt) && (
                      <div className="mt-4 space-y-1.5 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700">
                        {order.razorpayOrderId && (
                          <p className="break-all">
                            <strong>Razorpay Order ID:</strong>{' '}
                            <span className="font-mono">{order.razorpayOrderId}</span>
                          </p>
                        )}
                        {order.razorpayPaymentId && (
                          <p className="break-all">
                            <strong>Razorpay Payment ID:</strong>{' '}
                            <span className="font-mono text-[#047857]">
                              {order.razorpayPaymentId}
                            </span>
                          </p>
                        )}
                        {order.paidAt && (
                          <p className="text-slate-500">
                            Paid on {new Date(order.paidAt).toLocaleString('en-IN')}
                          </p>
                        )}
                      </div>
                    )}
                  </section>
                </aside>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Product Image Preview Lightbox */}
      {previewImage && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={previewImage.name}
          onClick={() => setPreviewImage(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl"
          >
            <div className="mb-3 flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
              <div className="min-w-0">
                <p className="truncate font-display text-sm font-bold text-[#0B1F33]">
                  {previewImage.name}
                </p>
                {previewImage.unitPrice != null && (
                  <p className="mt-0.5 text-xs font-semibold text-[#0878D1]">
                    Unit Price: ₹{previewImage.unitPrice.toLocaleString('en-IN')}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setPreviewImage(null)}
                aria-label="Close product image preview"
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
              >
                <X className="h-4 w-4" aria-hidden="true" />
                <span>Close</span>
              </button>
            </div>
            <div className="flex aspect-[4/3] items-center justify-center rounded-xl bg-slate-50 p-4">
              <img
                src={previewImage.url}
                alt={previewImage.alt}
                className="max-h-full max-w-full object-contain"
              />
            </div>
            {previewImage.slug && (
              <div className="mt-3 flex justify-end">
                <Link
                  to={`/products/${previewImage.slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#0878D1] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0663AE]"
                >
                  <span>Open Product Page</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
