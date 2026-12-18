import React from 'react';
import { Eye, Search, ShoppingCart } from 'lucide-react';
import type { AdminOrderRow } from './types';

interface AdminOrdersPanelProps {
  orders: AdminOrderRow[];
  search: string;
  onSearchChange: (q: string) => void;
  statusFilter: string;
  onStatusFilterChange: (status: string) => void;
  paymentFilter: string;
  onPaymentFilterChange: (paymentStatus: string) => void;
  onUpdateStatus: (orderId: number, patch: { orderStatus?: string; paymentStatus?: string }) => Promise<void>;
  onViewOrder: (orderId: number) => Promise<void>;
}

const ORDER_STATUS_PILLS = [
  ['', 'All Orders'],
  ['placed', 'Placed'],
  ['confirmed', 'Confirmed'],
  ['dispatched', 'Dispatched'],
  ['delivered', 'Delivered'],
  ['cancelled', 'Cancelled'],
] as const;

const ORDER_STATUS_COLORS: Record<string, string> = {
  placed: 'border-[#0369A1]/30 bg-[#E0F2FE]/60 text-[#0369A1]',
  confirmed: 'border-indigo-200 bg-indigo-50 text-indigo-700',
  dispatched: 'border-amber-200 bg-amber-50 text-amber-800',
  delivered: 'border-[#009B1C]/30 bg-[#ECFDF0] text-[#007B16]',
  cancelled: 'border-rose-200 bg-rose-50 text-rose-700',
};

const PAYMENT_STATUS_COLORS: Record<string, string> = {
  paid: 'border-[#009B1C]/30 bg-[#ECFDF0] text-[#007B16]',
  cod_due: 'border-amber-200 bg-amber-50 text-amber-800',
  pending: 'border-slate-300 bg-slate-50 text-slate-700',
  failed: 'border-rose-200 bg-rose-50 text-rose-700',
  cancelled: 'border-slate-300 bg-slate-100 text-slate-600',
};

export function AdminOrdersPanel({
  orders,
  search,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  paymentFilter,
  onPaymentFilterChange,
  onUpdateStatus,
  onViewOrder,
}: AdminOrdersPanelProps) {
  return (
    <div className="mt-6 space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[220px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search order #, customer name, mobile, or city..."
              className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] py-2 pl-9 pr-3 text-sm text-[#172338] focus:border-[#0369A1] focus:bg-white focus:outline-none"
            />
          </div>

          <select
            value={paymentFilter}
            onChange={(e) => onPaymentFilterChange(e.target.value)}
            aria-label="Filter by payment status"
            className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-sm text-slate-700 focus:border-[#0369A1] focus:bg-white focus:outline-none sm:w-48"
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
          <div className="flex flex-wrap items-center gap-1.5">
            {ORDER_STATUS_PILLS.map(([val, label]) => (
              <button
                key={val || 'all'}
                type="button"
                onClick={() => onStatusFilterChange(val)}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${statusFilter === val
                  ? 'bg-[#0369A1] text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
              >
                {label}
              </button>
            ))}
          </div>
          <span className="text-xs font-semibold text-slate-500">
            {orders.length} {orders.length === 1 ? 'order' : 'orders'}
          </span>
        </div>
      </div>

      {/* Orders Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-[#F8FAFC] text-left text-xs font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3.5">Order</th>
                <th className="px-4 py-3.5">Customer</th>
                <th className="px-4 py-3.5">Total / Items &amp; Variants</th>
                <th className="px-4 py-3.5">Order Status</th>
                <th className="px-4 py-3.5">Payment Status</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {orders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center">
                    <ShoppingCart className="mx-auto h-8 w-8 text-slate-300" aria-hidden="true" />
                    <p className="mt-2 text-sm font-semibold text-slate-800">No orders found</p>
                    <p className="mt-1 text-xs text-slate-500">
                      Matching orders will appear here once customers place orders.
                    </p>
                  </td>
                </tr>
              ) : (
                orders.map((o) => (
                  <tr key={o.id} className="transition-colors hover:bg-[#F7FAFF]/70">
                    <td className="px-4 py-3.5 align-top">
                      <button
                        type="button"
                        onClick={() => void onViewOrder(o.id)}
                        className="font-mono text-sm font-bold text-[#0369A1] hover:underline"
                      >
                        {o.orderNumber}
                      </button>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {new Date(o.createdAt).toLocaleString('en-IN')}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 align-top text-xs">
                      <p className="font-semibold text-slate-900">{o.customerName}</p>
                      <p className="mt-0.5 text-slate-500">
                        {o.mobileNumber} • {o.cityArea}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 align-top text-xs">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-[#172338]">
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
                              <span className="font-medium text-slate-900">{it.productName}</span>
                              <span className="text-slate-500">×{it.quantity}</span>
                              {it.variantLabel && (
                                <span className="rounded bg-[#E0F2FE] px-1.5 py-0.5 text-[10px] font-semibold text-[#0369A1]">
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
                        aria-label={`Order status for ${o.orderNumber}`}
                        onChange={(e) => void onUpdateStatus(o.id, { orderStatus: e.target.value })}
                        className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold focus:outline-none ${ORDER_STATUS_COLORS[o.orderStatus] || 'border-slate-300 bg-white text-slate-700'
                          }`}
                      >
                        <option value="placed">Placed</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="dispatched">Dispatched</option>
                        <option value="delivered">Delivered</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </td>
                    <td className="px-4 py-3.5 align-top">
                      <select
                        value={o.paymentStatus}
                        aria-label={`Payment status for ${o.orderNumber}`}
                        onChange={(e) => void onUpdateStatus(o.id, { paymentStatus: e.target.value })}
                        className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold focus:outline-none ${PAYMENT_STATUS_COLORS[o.paymentStatus] ||
                          'border-slate-300 bg-white text-slate-700'
                          }`}
                      >
                        <option value="pending">Pending</option>
                        <option value="cod_due">COD</option>
                        <option value="paid">Paid</option>
                        <option value="failed">Failed</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </td>
                    <td className="px-4 py-3.5 text-right align-top">
                      <button
                        type="button"
                        onClick={() => void onViewOrder(o.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-[#0369A1] hover:text-[#0369A1]"
                      >
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>View</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
