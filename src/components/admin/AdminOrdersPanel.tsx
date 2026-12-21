import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, CheckCircle2, Clock, Eye, Search, ShoppingCart, Truck, XCircle } from 'lucide-react';
import { AdminSummaryCard, AdminTableLoadingRow } from './AdminUi';
import type { AdminOrderRow } from './types';

const ORDER_STATUS_SELECT_STYLES: Record<string, string> = {
  placed: 'border-[#0878D1]/30 bg-[#EBF5FF] text-[#0878D1]',
  confirmed: 'border-indigo-300 bg-indigo-50 text-indigo-700',
  dispatched: 'border-amber-300 bg-[#FEF3C7] text-[#B45309]',
  delivered: 'border-emerald-300 bg-[#ECFDF5] text-[#047857]',
  cancelled: 'border-red-300 bg-red-50 text-red-700',
};

const PAYMENT_STATUS_SELECT_STYLES: Record<string, string> = {
  paid: 'border-emerald-300 bg-[#ECFDF5] text-[#047857]',
  cod_due: 'border-amber-300 bg-[#FEF3C7] text-[#B45309]',
  pending: 'border-slate-300 bg-slate-100 text-slate-700',
  failed: 'border-red-300 bg-red-50 text-red-700',
  cancelled: 'border-slate-300 bg-slate-100 text-slate-500',
};

interface AdminOrdersPanelProps {
  orders: AdminOrderRow[];
  loading?: boolean;
  search: string;
  onSearchChange: (q: string) => void;
  statusFilter: string;
  onStatusFilterChange: (status: string) => void;
  paymentFilter: string;
  onPaymentFilterChange: (paymentStatus: string) => void;
  onUpdateStatus: (
    orderId: number,
    patch: {
      orderStatus?: string;
      paymentStatus?: string;
      courierName?: string | null;
      trackingNumber?: string | null;
      dispatchNotes?: string | null;
    }
  ) => Promise<boolean>;
}

const ORDER_STATUS_PILLS = [
  ['', 'All Orders'],
  ['placed', 'Placed'],
  ['confirmed', 'Confirmed'],
  ['dispatched', 'Dispatched'],
  ['delivered', 'Delivered'],
  ['cancelled', 'Cancelled'],
] as const;

export function AdminOrdersPanel({
  orders,
  loading = false,
  search,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  paymentFilter,
  onPaymentFilterChange,
  onUpdateStatus,
}: AdminOrdersPanelProps) {
  const [updatingOrderId, setUpdatingOrderId] = useState<number | null>(null);

  async function handleInlineUpdate(
    orderId: number,
    patch: { orderStatus?: string; paymentStatus?: string }
  ) {
    if (updatingOrderId === orderId) return;
    setUpdatingOrderId(orderId);
    try {
      await onUpdateStatus(orderId, patch);
    } finally {
      setUpdatingOrderId(null);
    }
  }

  const placedCount = orders.filter((o) => o.orderStatus === 'placed').length;
  const deliveredCount = orders.filter((o) => o.orderStatus === 'delivered').length;
  const cancelledCount = orders.filter((o) => o.orderStatus === 'cancelled').length;

  const ordersStatsLoading = loading && orders.length === 0;

  return (
    <div className="mt-5 space-y-5">
      {/* Compact Summary Cards */}
      <section aria-label="Orders summary" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <AdminSummaryCard
          label="Total Orders"
          value={orders.length}
          loading={ordersStatsLoading}
          icon={ShoppingCart}
          accent="blue"
          active={statusFilter === ''}
          onClick={() => onStatusFilterChange('')}
        />
        <AdminSummaryCard
          label="Placed"
          value={placedCount}
          loading={ordersStatsLoading}
          icon={Clock}
          accent="amber"
          active={statusFilter === 'placed'}
          onClick={() => onStatusFilterChange('placed')}
        />
        <AdminSummaryCard
          label="Delivered"
          value={deliveredCount}
          loading={ordersStatsLoading}
          icon={CheckCircle2}
          accent="teal"
          active={statusFilter === 'delivered'}
          onClick={() => onStatusFilterChange('delivered')}
        />
        <AdminSummaryCard
          label="Cancelled"
          value={cancelledCount}
          loading={ordersStatsLoading}
          icon={XCircle}
          accent="red"
          active={statusFilter === 'cancelled'}
          onClick={() => onStatusFilterChange('cancelled')}
        />
      </section>

      {/* Toolbar */}
      <div className="admin-card flex flex-col gap-3 p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[220px] flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              aria-label="Search orders"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search order #, customer name, mobile, or city..."
              className="admin-input w-full py-2 pl-9 pr-3 text-sm"
            />
          </div>

          <select
            value={paymentFilter}
            onChange={(e) => onPaymentFilterChange(e.target.value)}
            aria-label="Filter by payment status"
            className="admin-input w-full px-3 py-2 text-sm sm:w-48"
          >
            <option value="">All Payment Statuses</option>
            <option value="paid">Paid</option>
            <option value="cod_due">COD</option>
            <option value="pending">Pending</option>
            <option value="failed">Failed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by order status">
            {ORDER_STATUS_PILLS.map(([val, label]) => (
              <button
                key={val || 'all'}
                type="button"
                aria-pressed={statusFilter === val}
                onClick={() => onStatusFilterChange(val)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  statusFilter === val
                    ? 'bg-[#0878D1] text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <span className="text-xs font-semibold text-slate-500">
            {ordersStatsLoading
              ? 'Loading...'
              : `${orders.length} ${orders.length === 1 ? 'order' : 'orders'}`}
          </span>
        </div>
      </div>

      {/* Orders Table */}
      <div className="admin-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-[#F8FAFC] text-left text-xs font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th scope="col" className="px-4 py-3.5">Order</th>
                <th scope="col" className="px-4 py-3.5">Customer</th>
                <th scope="col" className="px-4 py-3.5">Total / Items &amp; Variants</th>
                <th scope="col" className="px-4 py-3.5">Order Status</th>
                <th scope="col" className="px-4 py-3.5">Payment Status</th>
                <th scope="col" className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {ordersStatsLoading ? (
                <AdminTableLoadingRow colSpan={6} label="Loading orders..." />
              ) : orders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center">
                    <ShoppingCart className="mx-auto h-8 w-8 text-slate-300" aria-hidden="true" />
                    <p className="mt-2 text-sm font-semibold text-[#0B1F33]">No orders found</p>
                    <p className="mt-1 text-xs text-slate-500">
                      Matching orders will appear here once customers place orders.
                    </p>
                  </td>
                </tr>
              ) : (
                orders.map((o) => {
                  const isUpdating = updatingOrderId === o.id;
                  const orderSelectTone =
                    ORDER_STATUS_SELECT_STYLES[o.orderStatus] ||
                    'border-slate-300 bg-slate-50 text-slate-700';
                  const paymentSelectTone =
                    PAYMENT_STATUS_SELECT_STYLES[o.paymentStatus] ||
                    'border-slate-300 bg-slate-50 text-slate-700';
                  return (
                    <tr key={o.id} className="transition-colors hover:bg-[#F5F8FC]/80">
                      <td className="px-4 py-3.5 align-top">
                        <Link
                          to={`/admin/orders/${o.id}`}
                          className="font-mono text-sm font-bold text-[#0878D1] hover:underline"
                        >
                          {o.orderNumber}
                        </Link>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {new Date(o.createdAt).toLocaleString('en-IN')}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 align-top text-xs">
                        <p className="font-semibold text-[#0B1F33]">{o.customerName}</p>
                        <p className="mt-0.5 text-slate-500">
                          {o.mobileNumber} • {o.cityArea}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 align-top text-xs">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-bold text-[#0B1F33]">
                            {o.subtotalAmount != null
                              ? `₹${o.subtotalAmount.toLocaleString('en-IN')}`
                              : 'Confirm'}
                          </span>
                          <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold uppercase text-slate-600">
                            {o.itemCount} {o.itemCount === 1 ? 'item' : 'items'} • {o.paymentMethod}
                          </span>
                        </div>
                        {o.itemsPreview && o.itemsPreview.length > 0 && (
                          <ul className="mt-1.5 space-y-1">
                            {o.itemsPreview.map((it, idx) => (
                              <li
                                key={idx}
                                className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-700"
                              >
                                <span className="font-medium text-[#0B1F33]">{it.productName}</span>
                                <span className="text-slate-500">×{it.quantity}</span>
                                {it.variantLabel && (
                                  <span className="rounded bg-[#EBF5FF] px-1.5 py-0.5 text-[10px] font-semibold text-[#0878D1]">
                                    {it.variantLabel}
                                  </span>
                                )}
                                {it.sku && (
                                  <span className="font-mono text-[10px] text-slate-500">
                                    SKU: {it.sku}
                                  </span>
                                )}
                              </li>
                            ))}
                          </ul>
                        )}
                      </td>
                      <td className="px-4 py-3.5 align-top">
                        <select
                          value={o.orderStatus}
                          disabled={isUpdating}
                          aria-label={`Order status for ${o.orderNumber}`}
                          onChange={(e) =>
                            void handleInlineUpdate(o.id, { orderStatus: e.target.value })
                          }
                          className={`min-h-[34px] cursor-pointer rounded-xl border px-2.5 py-1 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-[#0878D1]/30 disabled:cursor-wait disabled:opacity-60 ${orderSelectTone}`}
                        >
                          <option value="placed">Placed</option>
                          <option value="confirmed">Confirmed</option>
                          <option value="dispatched">Dispatched</option>
                          <option value="delivered">Delivered</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                        {(o.courierName || o.trackingNumber) && (
                          <p className="mt-1.5 flex items-center gap-1 text-[11px] font-medium text-slate-600">
                            <Truck className="h-3 w-3 shrink-0 text-[#0878D1]" aria-hidden="true" />
                            <span className="truncate">
                              {[o.courierName, o.trackingNumber].filter(Boolean).join(' • ')}
                            </span>
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3.5 align-top">
                        <select
                          value={o.paymentStatus}
                          disabled={isUpdating}
                          aria-label={`Payment status for ${o.orderNumber}`}
                          onChange={(e) =>
                            void handleInlineUpdate(o.id, { paymentStatus: e.target.value })
                          }
                          className={`min-h-[34px] cursor-pointer rounded-xl border px-2.5 py-1 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-[#0878D1]/30 disabled:cursor-wait disabled:opacity-60 ${paymentSelectTone}`}
                        >
                          <option value="pending">Pending</option>
                          <option value="cod_due">COD</option>
                          <option value="paid">Paid</option>
                          <option value="failed">Failed</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </td>
                      <td className="px-4 py-3.5 text-right align-top">
                        <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                          {o.orderStatus === 'placed' && (
                            <button
                              type="button"
                              disabled={isUpdating}
                              onClick={() => void handleInlineUpdate(o.id, { orderStatus: 'confirmed' })}
                              className="inline-flex min-h-[34px] items-center gap-1 rounded-xl bg-[#EBF5FF] px-2.5 py-1.5 text-xs font-semibold text-[#0878D1] hover:bg-[#DBEAFE] disabled:opacity-60"
                            >
                              <Check className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Confirm</span>
                            </button>
                          )}
                          {o.orderStatus === 'confirmed' && (
                            <Link
                              to={`/admin/orders/${o.id}`}
                              className="inline-flex min-h-[34px] items-center gap-1 rounded-xl bg-[#FEF3C7] px-2.5 py-1.5 text-xs font-semibold text-[#B45309] ring-1 ring-[#F59E0B]/25 hover:bg-amber-100"
                            >
                              <Truck className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Dispatch</span>
                            </Link>
                          )}
                          {o.orderStatus === 'dispatched' && (
                            <button
                              type="button"
                              disabled={isUpdating}
                              onClick={() => void handleInlineUpdate(o.id, { orderStatus: 'delivered' })}
                              className="inline-flex min-h-[34px] items-center gap-1 rounded-xl bg-[#ECFDF5] px-2.5 py-1.5 text-xs font-semibold text-[#047857] ring-1 ring-[#059669]/25 hover:bg-emerald-100 disabled:opacity-60"
                            >
                              <Check className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Deliver</span>
                            </button>
                          )}
                          <Link
                            to={`/admin/orders/${o.id}`}
                            className="admin-btn-secondary min-h-[34px] px-2.5 py-1.5 text-xs"
                          >
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Manage</span>
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
