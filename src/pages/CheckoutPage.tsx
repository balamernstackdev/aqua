import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  Banknote,
  Building2,
  CheckCircle2,
  ShoppingCart,
  UserCheck,
} from 'lucide-react';
import { getCartItemKey, useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { apiFetch } from '@/lib/api';
import { usePageMeta } from '@/lib/usePageMeta';

interface PlacedOrderResult {
  orderNumber: string;
  paymentMethod: string;
  itemCount: number;
  message: string;
}

export function CheckoutPage() {
  usePageMeta('Final Checkout (COD)', 'Complete your Auro Water order with Cash on Delivery (COD) or B2B Proforma Invoice.', '/checkout', { noIndex: true });

  const { items, totalItems, clearCart } = useCart();
  const { user, refreshAuth } = useAuth();

  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [cityArea, setCityArea] = useState('');
  const [pincode, setPincode] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [gstNumber, setGstNumber] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'b2b_invoice'>('cod');
  const [notes, setNotes] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [placedOrder, setPlacedOrder] = useState<PlacedOrderResult | null>(null);

  useEffect(() => {
    if (!user) return;
    setCustomerName((prev) => prev || user.fullName);
    setCustomerEmail((prev) => prev || user.email);
    setMobileNumber((prev) => prev || user.mobileNumber);
    setCityArea((prev) => prev || user.cityArea || '');
    setCompanyName((prev) => prev || user.companyName || '');
    setGstNumber((prev) => prev || user.gstNumber || '');
  }, [user]);

  async function handlePlaceOrder(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg('');
    setFieldErrors({});
    if (items.length === 0) return;

    setSubmitting(true);
    try {
      const res = await apiFetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName,
          customerEmail,
          mobileNumber,
          shippingAddress,
          cityArea,
          pincode,
          companyName,
          gstNumber,
          paymentMethod,
          notes,
          items: items.map((i) => ({
            productSlug: i.slug,
            productName: i.name,
            sku: i.variantSku || i.sku,
            variantId: i.variantId ?? null,
            variantSku: i.variantSku ?? null,
            variantLabel: i.variantLabel ?? null,
            quantity: i.quantity,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.fieldErrors) setFieldErrors(data.fieldErrors);
        setErrorMsg(data.error || 'Unable to place order. Ensure backend & PostgreSQL are running.');
        return;
      }

      clearCart();
      if (user) void refreshAuth();
      setPlacedOrder({
        orderNumber: data.order.orderNumber,
        paymentMethod: data.order.paymentMethod,
        itemCount: data.order.itemCount,
        message: data.message,
      });
    } catch {
      setErrorMsg('Unable to reach the backend API. Please ensure the Express server is running.');
    } finally {
      setSubmitting(false);
    }
  }

  if (placedOrder) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-[#009B1C]/25 bg-white p-8 text-center shadow-card">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#ECFDF0] text-[#009B1C]">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <h1 className="mt-4 font-display text-2xl font-bold text-slate-950 sm:text-3xl">
            Order Placed Successfully
          </h1>
          <p className="mt-2 text-sm text-slate-600">{placedOrder.message}</p>
          <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4 text-left text-sm">
            <div className="flex justify-between py-1">
              <span className="text-slate-600">Order Reference</span>
              <span className="font-mono font-bold text-slate-900">{placedOrder.orderNumber}</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-slate-600">Payment Option</span>
              <span className="font-semibold text-[#007B16]">
                {placedOrder.paymentMethod === 'cod'
                  ? 'Cash on Delivery (COD)'
                  : 'B2B Proforma Invoice'}
              </span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-slate-600">Total Quantity</span>
              <span className="font-semibold text-slate-900">{placedOrder.itemCount}</span>
            </div>
          </div>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            {user && (
              <Link
                to="/account"
                className="rounded-lg bg-[#0061FE] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#004AC4]"
              >
                View My Orders
              </Link>
            )}
            <Link
              to="/products"
              className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 hover:border-[#0061FE]"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <nav aria-label="Breadcrumb" className="mb-3 text-xs text-slate-500">
        <Link to="/" className="hover:text-[#0061FE]">
          Home
        </Link>
        <span className="mx-2">/</span>
        <Link to="/cart" className="hover:text-[#0061FE]">
          Cart
        </Link>
        <span className="mx-2">/</span>
        <span className="font-medium text-slate-900">Checkout</span>
      </nav>

      <h1 className="font-display text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">Final Checkout</h1>
      <p className="mt-1 text-sm text-slate-600">
        Confirm delivery details and complete your order with Cash on Delivery (COD).
      </p>

      {items.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-12 text-center">
          <ShoppingCart className="mx-auto h-8 w-8 text-slate-400" />
          <p className="mt-3 font-display text-lg font-bold text-slate-900">Your cart is empty</p>
          <Link
            to="/products"
            className="mt-4 inline-flex rounded-lg bg-[#0061FE] px-5 py-2.5 text-sm font-semibold text-white"
          >
            Browse Products
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          <form onSubmit={handlePlaceOrder} noValidate className="min-w-0 space-y-6 lg:col-span-8">
            {user ? (
              <div className="flex items-center gap-2.5 rounded-xl border border-[#009B1C]/25 bg-[#ECFDF0] px-4 py-3 text-xs text-[#007B16]">
                <UserCheck className="h-4 w-4 shrink-0" />
                <span>
                  Signed in as <strong>{user.fullName}</strong> ({user.email}).
                </span>
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#0061FE]/20 bg-[#EEF4FF] px-4 py-3 text-xs text-slate-700">
                <span>Sign in to auto-fill your details and track orders in your account.</span>
                <div className="flex gap-3 font-semibold text-[#0061FE]">
                  <Link to="/auth/signin" className="underline">
                    Sign In
                  </Link>
                  <Link to="/auth/signup" className="underline">
                    Sign Up
                  </Link>
                </div>
              </div>
            )}

            {errorMsg && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-[#FF4208]/30 bg-orange-50 p-4 text-sm text-slate-800"
              >
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#FF4208]" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
              <h2 className="font-display text-lg font-bold text-slate-900">
                1. Delivery &amp; Contact Information
              </h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="chk-name" className="block text-xs font-semibold text-slate-700">
                    Full Name <span className="text-[#FF4208]">*</span>
                  </label>
                  <input
                    id="chk-name"
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0061FE] focus:outline-none"
                  />
                  {fieldErrors.customerName && (
                    <p className="mt-1 text-xs text-[#FF4208]">{fieldErrors.customerName}</p>
                  )}
                </div>
                <div>
                  <label htmlFor="chk-mobile" className="block text-xs font-semibold text-slate-700">
                    Mobile Number <span className="text-[#FF4208]">*</span>
                  </label>
                  <input
                    id="chk-mobile"
                    type="tel"
                    required
                    value={mobileNumber}
                    onChange={(e) => setMobileNumber(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0061FE] focus:outline-none"
                  />
                  {fieldErrors.mobileNumber && (
                    <p className="mt-1 text-xs text-[#FF4208]">{fieldErrors.mobileNumber}</p>
                  )}
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="chk-email" className="block text-xs font-semibold text-slate-700">
                    Email Address (Optional)
                  </label>
                  <input
                    id="chk-email"
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0061FE] focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="chk-addr" className="block text-xs font-semibold text-slate-700">
                    Delivery Street Address <span className="text-[#FF4208]">*</span>
                  </label>
                  <textarea
                    id="chk-addr"
                    rows={2}
                    required
                    value={shippingAddress}
                    onChange={(e) => setShippingAddress(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0061FE] focus:outline-none"
                  />
                  {fieldErrors.shippingAddress && (
                    <p className="mt-1 text-xs text-[#FF4208]">{fieldErrors.shippingAddress}</p>
                  )}
                </div>
                <div>
                  <label htmlFor="chk-city" className="block text-xs font-semibold text-slate-700">
                    City / Area <span className="text-[#FF4208]">*</span>
                  </label>
                  <input
                    id="chk-city"
                    type="text"
                    required
                    value={cityArea}
                    onChange={(e) => setCityArea(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0061FE] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="chk-pin" className="block text-xs font-semibold text-slate-700">
                    PIN / Postal Code <span className="text-[#FF4208]">*</span>
                  </label>
                  <input
                    id="chk-pin"
                    type="text"
                    required
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0061FE] focus:outline-none"
                  />
                </div>
                {/* B2B Company & GSTIN fields temporarily commented out
                <div>
                  <label htmlFor="chk-co" className="block text-xs font-semibold text-slate-700">
                    Company Name (Optional — B2B)
                  </label>
                  <input
                    id="chk-co"
                    type="text"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0061FE] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="chk-gst" className="block text-xs font-semibold text-slate-700">
                    GSTIN (Optional — B2B Invoice)
                  </label>
                  <input
                    id="chk-gst"
                    type="text"
                    value={gstNumber}
                    onChange={(e) => setGstNumber(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm uppercase focus:border-[#0061FE] focus:outline-none"
                  />
                </div>
                */}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
              <h2 className="font-display text-lg font-bold text-slate-900">2. Payment Option</h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <label
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 ${
                    paymentMethod === 'cod'
                      ? 'border-[#0061FE] bg-[#EEF4FF]/60 ring-1 ring-[#0061FE]'
                      : 'border-slate-200'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === 'cod'}
                    onChange={() => setPaymentMethod('cod')}
                    className="mt-1 h-4 w-4 text-[#0061FE]"
                  />
                  <div>
                    <div className="flex items-center gap-1.5 font-display text-sm font-bold text-slate-900">
                      <Banknote className="h-4 w-4 text-[#009B1C]" />
                      <span>Cash on Delivery (COD)</span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600">
                      Pay in cash upon delivery at your doorstep or site.
                    </p>
                  </div>
                </label>

                {/* B2B Proforma Invoice option temporarily commented out
                <label
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 ${
                    paymentMethod === 'b2b_invoice'
                      ? 'border-[#0061FE] bg-[#EEF4FF]/60 ring-1 ring-[#0061FE]'
                      : 'border-slate-200'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === 'b2b_invoice'}
                    onChange={() => setPaymentMethod('b2b_invoice')}
                    className="mt-1 h-4 w-4 text-[#0061FE]"
                  />
                  <div>
                    <div className="flex items-center gap-1.5 font-display text-sm font-bold text-slate-900">
                      <Building2 className="h-4 w-4 text-[#0061FE]" />
                      <span>B2B Proforma Invoice</span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600">
                      For commercial, institutional, and bulk orders with GST billing.
                    </p>
                  </div>
                </label>
                */}
              </div>

              <div className="mt-4">
                <label htmlFor="chk-notes" className="block text-xs font-semibold text-slate-700">
                  Order / Delivery Notes (Optional)
                </label>
                <textarea
                  id="chk-notes"
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0061FE] focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center rounded-xl bg-[#0061FE] px-6 py-3.5 text-sm font-semibold text-white shadow-sm hover:bg-[#004AC4] disabled:opacity-60"
            >
              {submitting
                ? 'Placing Order...'
                : paymentMethod === 'cod'
                  ? 'Confirm & Place Cash on Delivery (COD) Order'
                  : 'Place B2B Invoice Order'}
            </button>
          </form>

          <aside className="min-w-0 lg:col-span-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card sm:p-6">
              <h2 className="font-display text-lg font-bold text-slate-900">Items ({totalItems})</h2>
              <ul className="mt-4 divide-y divide-slate-100">
                {items.map((item) => (
                  <li key={getCartItemKey(item)} className="flex items-start justify-between gap-3 py-3 text-sm">
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-900">{item.name}</p>
                      {item.variantLabel && (
                        <p className="text-[11px] font-medium text-[#0061FE]">{item.variantLabel}</p>
                      )}
                      <p className="text-xs text-[#8B8B8B]">
                        Qty: {item.quantity}
                        {(item.variantSku || item.sku) ? ` • SKU: ${item.variantSku || item.sku}` : ''}
                      </p>
                    </div>
                    <span className="shrink-0 text-xs font-medium text-slate-700">
                      {item.unitPrice != null
                        ? `INR ${(item.unitPrice * item.quantity).toLocaleString('en-IN')}`
                        : 'Confirm'}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
