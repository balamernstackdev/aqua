import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Edit3,
  Loader2,
  Pause,
  Play,
  Plus,
  Search,
  TicketPercent,
  Trash2,
  TrendingUp,
  X,
} from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { fetchAdminTaxonomyCached } from '@/lib/adminCache';
import {
  AdminPagination,
  AdminStatusBadge,
  AdminSummaryCard,
  AdminTableLoadingRow,
} from './AdminUi';
import type { AdminCategoryRow, AdminCouponRow } from './types';

const COUPONS_PAGE_SIZE = 15;

interface CouponStats {
  total: number;
  active: number;
  expired: number;
  totalRedemptions: number;
}

interface AdminCouponsPanelProps {
  notify: (type: 'ok' | 'err', text: string) => void;
}

function toDatetimeLocalValue(iso: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function AdminCouponsPanel({ notify }: AdminCouponsPanelProps) {
  const [coupons, setCoupons] = useState<AdminCouponRow[]>([]);
  const [stats, setStats] = useState<CouponStats>({
    total: 0,
    active: 0,
    expired: 0,
    totalRedemptions: 0,
  });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'active' | 'inactive' | 'expired'>('all');
  const [page, setPage] = useState(1);
  const [busyId, setBusyId] = useState<number | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AdminCouponRow | null>(null);
  const [saving, setSaving] = useState(false);
  const [categories, setCategories] = useState<AdminCategoryRow[]>([]);
  const [categoryProducts, setCategoryProducts] = useState<Array<{ id: number; name: string }>>([]);
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [form, setForm] = useState({
    code: '',
    description: '',
    discountType: 'percentage' as 'percentage' | 'fixed',
    discountValue: '10',
    minOrderAmount: '0',
    maxDiscountAmount: '',
    usageLimit: '',
    perUserLimit: '1',
    categoryId: '',
    productId: '',
    startsAt: '',
    expiresAt: '',
    isActive: true,
  });

  useEffect(() => {
    let active = true;
    fetchAdminTaxonomyCached()
      .then((tax) => {
        if (active) setCategories(tax.categories || []);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!modalOpen || !form.categoryId) {
      setCategoryProducts([]);
      setLoadingProducts(false);
      return;
    }
    let active = true;
    const controller = new AbortController();
    setLoadingProducts(true);
    apiFetch(
      `/api/admin/products?categoryId=${encodeURIComponent(form.categoryId)}&limit=200&status=all`,
      { cache: 'no-store', signal: controller.signal }
    )
      .then(async (res) => {
        if (!res.ok) return;
        const data = await res.json();
        if (!active) return;
        const list = Array.isArray(data.items)
          ? data.items
              .map((p: { id: number; name: string }) => ({ id: Number(p.id), name: String(p.name) }))
              .sort((a: { name: string }, b: { name: string }) => a.name.localeCompare(b.name))
          : [];
        setCategoryProducts(list);
      })
      .catch(() => {
        if (active) setCategoryProducts([]);
      })
      .finally(() => {
        if (active) setLoadingProducts(false);
      });
    return () => {
      active = false;
      controller.abort();
    };
  }, [modalOpen, form.categoryId]);

  const loadCoupons = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filter !== 'all') params.set('status', filter);
      if (search.trim()) params.set('q', search.trim());
      const res = await apiFetch(`/api/admin/coupons?${params.toString()}`, {
        cache: 'no-store',
      });
      if (!res.ok) {
        const err = await res.json().catch(() => null);
        notify('err', err?.error || 'Could not load coupons.');
        return;
      }
      const data = await res.json();
      setCoupons(Array.isArray(data.items) ? data.items : []);
      if (data.stats) setStats(data.stats);
    } catch {
      notify('err', 'Network error while loading coupons.');
    } finally {
      setLoading(false);
    }
  }, [filter, search, notify]);

  useEffect(() => {
    const t = window.setTimeout(() => {
      void loadCoupons();
    }, 180);
    return () => window.clearTimeout(t);
  }, [loadCoupons]);

  useEffect(() => {
    setPage(1);
  }, [filter, search]);

  const totalPages = Math.max(1, Math.ceil(coupons.length / COUPONS_PAGE_SIZE));
  const paginated = useMemo(() => {
    const start = (page - 1) * COUPONS_PAGE_SIZE;
    return coupons.slice(start, start + COUPONS_PAGE_SIZE);
  }, [coupons, page]);

  function openCreate() {
    setEditing(null);
    setForm({
      code: '',
      description: '',
      discountType: 'percentage',
      discountValue: '10',
      minOrderAmount: '0',
      maxDiscountAmount: '',
      usageLimit: '',
      perUserLimit: '1',
      categoryId: '',
      productId: '',
      startsAt: '',
      expiresAt: '',
      isActive: true,
    });
    setModalOpen(true);
  }

  function openEdit(c: AdminCouponRow) {
    setEditing(c);
    setForm({
      code: c.code,
      description: c.description || '',
      discountType: c.discountType,
      discountValue: String(c.discountValue),
      minOrderAmount: String(c.minOrderAmount || 0),
      maxDiscountAmount: c.maxDiscountAmount != null ? String(c.maxDiscountAmount) : '',
      usageLimit: c.usageLimit != null ? String(c.usageLimit) : '',
      perUserLimit: c.perUserLimit != null ? String(c.perUserLimit) : '',
      categoryId: c.categoryId != null ? String(c.categoryId) : '',
      productId: c.productId != null ? String(c.productId) : '',
      startsAt: toDatetimeLocalValue(c.startsAt),
      expiresAt: toDatetimeLocalValue(c.expiresAt),
      isActive: c.isActive,
    });
    setModalOpen(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const url = editing ? `/api/admin/coupons/${editing.id}` : '/api/admin/coupons';
      const method = editing ? 'PATCH' : 'POST';
      const payload = {
        code: form.code.trim().toUpperCase(),
        description: form.description.trim() || null,
        discountType: form.discountType,
        discountValue: Number(form.discountValue),
        minOrderAmount: form.minOrderAmount === '' ? 0 : Number(form.minOrderAmount),
        maxDiscountAmount: form.maxDiscountAmount === '' ? null : Number(form.maxDiscountAmount),
        usageLimit: form.usageLimit === '' ? null : Number(form.usageLimit),
        perUserLimit: form.perUserLimit === '' ? null : Number(form.perUserLimit),
        categoryId: form.categoryId ? Number(form.categoryId) : null,
        productId: form.productId ? Number(form.productId) : null,
        startsAt: form.startsAt ? new Date(form.startsAt).toISOString() : null,
        expiresAt: form.expiresAt ? new Date(form.expiresAt).toISOString() : null,
        isActive: form.isActive,
      };
      const res = await apiFetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        notify('err', data?.error || 'Could not save coupon.');
        return;
      }
      setModalOpen(false);
      notify('ok', editing ? 'Coupon updated.' : 'Coupon created.');
      await loadCoupons();
    } catch {
      notify('err', 'Network error while saving coupon.');
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(c: AdminCouponRow) {
    setBusyId(c.id);
    try {
      const res = await apiFetch(`/api/admin/coupons/${c.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !c.isActive }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        notify('err', data?.error || 'Could not update coupon status.');
        return;
      }
      notify('ok', !c.isActive ? `Coupon ${c.code} activated.` : `Coupon ${c.code} paused.`);
      await loadCoupons();
    } catch {
      notify('err', 'Network error while updating coupon.');
    } finally {
      setBusyId(null);
    }
  }

  async function deleteCoupon(c: AdminCouponRow) {
    if (!window.confirm(`Delete coupon "${c.code}"? Past order history stays intact.`)) return;
    setBusyId(c.id);
    try {
      const res = await apiFetch(`/api/admin/coupons/${c.id}`, { method: 'DELETE' });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        notify('err', data?.error || 'Could not delete coupon.');
        return;
      }
      notify('ok', `Coupon ${c.code} deleted.`);
      await loadCoupons();
    } catch {
      notify('err', 'Network error while deleting coupon.');
    } finally {
      setBusyId(null);
    }
  }

  const statsLoading = loading && stats.total === 0 && coupons.length === 0;

  return (
    <div className="mt-5 space-y-5">
      <section aria-label="Coupons summary" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <AdminSummaryCard
          label="Total Coupons"
          value={stats.total}
          loading={statsLoading}
          icon={TicketPercent}
          accent="blue"
          active={filter === 'all'}
          onClick={() => setFilter('all')}
        />
        <AdminSummaryCard
          label="Active"
          value={stats.active}
          loading={statsLoading}
          icon={CheckCircle2}
          accent="teal"
          active={filter === 'active'}
          onClick={() => setFilter('active')}
        />
        <AdminSummaryCard
          label="Expired"
          value={stats.expired}
          loading={statsLoading}
          icon={Clock}
          accent="amber"
          active={filter === 'expired'}
          onClick={() => setFilter('expired')}
        />
        <AdminSummaryCard
          label="Total Used"
          value={stats.totalRedemptions}
          loading={statsLoading}
          icon={TrendingUp}
          accent="slate"
        />
      </section>

      <div className="admin-card flex flex-col gap-3 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative min-w-[220px] flex-1 sm:max-w-sm">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              aria-label="Search coupons"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search coupon code or description..."
              className="admin-input w-full py-2 pl-9 pr-3 text-sm"
            />
          </div>

          <button
            type="button"
            onClick={openCreate}
            className="admin-btn-primary min-h-[38px] px-4 py-2 text-xs sm:text-sm"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Create Coupon</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter coupons">
            {(
              [
                ['all', 'All'],
                ['active', 'Active'],
                ['inactive', 'Paused'],
                ['expired', 'Expired'],
              ] as const
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                aria-pressed={filter === val}
                onClick={() => setFilter(val)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  filter === val
                    ? 'bg-[#0878D1] text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <span className="text-xs font-semibold text-slate-500">
            {loading ? 'Loading...' : `${coupons.length} ${coupons.length === 1 ? 'coupon' : 'coupons'}`}
          </span>
        </div>
      </div>

      <div className="admin-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-[#F8FAFC] text-left text-xs font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th scope="col" className="px-4 py-3.5">Code</th>
                <th scope="col" className="px-4 py-3.5">Discount</th>
                <th scope="col" className="px-4 py-3.5">Rules / Usage</th>
                <th scope="col" className="px-4 py-3.5">Validity</th>
                <th scope="col" className="px-4 py-3.5">Status</th>
                <th scope="col" className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading && coupons.length === 0 ? (
                <AdminTableLoadingRow colSpan={6} label="Loading coupons..." />
              ) : paginated.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center">
                    <TicketPercent className="mx-auto h-8 w-8 text-slate-300" aria-hidden="true" />
                    <p className="mt-2 text-sm font-semibold text-[#0B1F33]">No coupons found</p>
                    <p className="mt-1 text-xs text-slate-500">
                      Create your first promo code to offer discounts at checkout.
                    </p>
                  </td>
                </tr>
              ) : (
                paginated.map((c) => {
                  const isBusy = busyId === c.id;
                  const isExpired = Boolean(c.expiresAt && new Date(c.expiresAt).getTime() < Date.now());
                  const statusBadge = isExpired
                    ? { label: 'Expired', tone: 'red' as const }
                    : c.isActive
                      ? { label: 'Active', tone: 'green' as const }
                      : { label: 'Paused', tone: 'amber' as const };

                  return (
                    <tr key={c.id} className="transition-colors hover:bg-[#F5F8FC]/80">
                      <td className="px-4 py-3.5 align-top">
                        <span className="inline-block rounded-lg border border-dashed border-[#0878D1]/50 bg-[#EBF5FF] px-2.5 py-1 font-mono text-xs font-bold text-[#0878D1]">
                          {c.code}
                        </span>
                        {c.description && (
                          <p className="mt-1 max-w-xs text-xs text-slate-500">{c.description}</p>
                        )}
                      </td>

                      <td className="px-4 py-3.5 align-top text-xs">
                        <p className="font-bold text-[#0B1F33]">
                          {c.discountType === 'percentage'
                            ? `${c.discountValue}% off`
                            : `₹${c.discountValue.toLocaleString('en-IN')} off`}
                        </p>
                        {c.maxDiscountAmount != null && c.discountType === 'percentage' && (
                          <p className="text-slate-500">
                            Max ₹{c.maxDiscountAmount.toLocaleString('en-IN')}
                          </p>
                        )}
                      </td>

                      <td className="px-4 py-3.5 align-top text-xs text-slate-600">
                        <p>
                          Min:{' '}
                          <strong className="text-[#0B1F33]">
                            ₹{c.minOrderAmount.toLocaleString('en-IN')}
                          </strong>
                        </p>
                        <p className="mt-0.5">
                          Used:{' '}
                          <strong className="text-[#0B1F33]">
                            {c.usedCount}
                            {c.usageLimit != null ? ` / ${c.usageLimit}` : ''}
                          </strong>
                          {c.perUserLimit != null ? ` • ${c.perUserLimit}/user` : ''}
                        </p>
                        <p className="mt-1">
                          {c.productName ? (
                            <span className="inline-block rounded-md bg-blue-50 px-1.5 py-0.5 text-[10px] font-semibold text-[#0878D1]">
                              Product: {c.productName}
                            </span>
                          ) : c.categoryName ? (
                            <span className="inline-block rounded-md bg-teal-50 px-1.5 py-0.5 text-[10px] font-semibold text-teal-700">
                              Category: {c.categoryName}
                            </span>
                          ) : (
                            <span className="inline-block rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600">
                              All Products
                            </span>
                          )}
                        </p>
                      </td>

                      <td className="px-4 py-3.5 align-top text-xs text-slate-500">
                        <p>
                          Start:{' '}
                          {c.startsAt ? new Date(c.startsAt).toLocaleDateString('en-IN') : 'Immediate'}
                        </p>
                        <p className="mt-0.5">
                          End:{' '}
                          {c.expiresAt ? new Date(c.expiresAt).toLocaleDateString('en-IN') : 'No expiry'}
                        </p>
                      </td>

                      <td className="px-4 py-3.5 align-top">
                        <AdminStatusBadge label={statusBadge.label} tone={statusBadge.tone} showDot />
                      </td>

                      <td className="px-4 py-3.5 text-right align-top">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void toggleActive(c)}
                            title={c.isActive ? 'Pause coupon' : 'Activate coupon'}
                            className="admin-btn-secondary min-h-[32px] px-2.5 py-1 text-xs disabled:opacity-50"
                          >
                            {c.isActive ? (
                              <>
                                <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Pause</span>
                              </>
                            ) : (
                              <>
                                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Activate</span>
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => openEdit(c)}
                            className="admin-btn-secondary min-h-[32px] px-2.5 py-1 text-xs disabled:opacity-50"
                          >
                            <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void deleteCoupon(c)}
                            aria-label={`Delete coupon ${c.code}`}
                            className="inline-flex min-h-[32px] items-center justify-center rounded-lg border border-slate-200 bg-white px-2 text-slate-400 hover:border-[#DC2626] hover:bg-[#FEF2F2] hover:text-[#DC2626] disabled:opacity-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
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

      <AdminPagination
        page={page}
        totalPages={totalPages}
        total={coupons.length}
        itemLabel="coupons"
        onPageChange={setPage}
      />

      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={editing ? 'Edit coupon' : 'Create coupon'}
          onClick={() => setModalOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1F33]/55 p-4 backdrop-blur-xs"
        >
          <form
            onSubmit={handleSave}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <h2 className="text-base font-bold text-[#0B1F33]">
                {editing ? `Edit Coupon: ${editing.code}` : 'Create Coupon'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4 p-6 text-sm">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="cpn-code" className="block text-xs font-semibold text-slate-700">
                    Coupon Code <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="cpn-code"
                    type="text"
                    required
                    minLength={2}
                    maxLength={40}
                    value={form.code}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        code: e.target.value.toUpperCase().replace(/[^A-Z0-9_-]/g, ''),
                      })
                    }
                    placeholder="e.g. WELCOME10"
                    className="admin-input mt-1 w-full px-3 py-2 font-mono text-sm uppercase"
                  />
                </div>

                <div>
                  <label htmlFor="cpn-type" className="block text-xs font-semibold text-slate-700">
                    Discount Type
                  </label>
                  <select
                    id="cpn-type"
                    value={form.discountType}
                    onChange={(e) =>
                      setForm({ ...form, discountType: e.target.value as 'percentage' | 'fixed' })
                    }
                    className="admin-input mt-1 w-full px-3 py-2 text-sm"
                  >
                    <option value="percentage">Percentage (%)</option>
                    <option value="fixed">Fixed Amount (₹)</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="cpn-desc" className="block text-xs font-semibold text-slate-700">
                  Description (shown on hover)
                </label>
                <input
                  id="cpn-desc"
                  type="text"
                  maxLength={240}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="e.g. 10% off on orders above ₹5,000"
                  className="admin-input mt-1 w-full px-3 py-2 text-sm"
                />
              </div>

              <div className="grid gap-3 rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-3.5 sm:grid-cols-2">
                <div>
                  <label htmlFor="cpn-category" className="block text-xs font-semibold text-slate-700">
                    Category Scope
                  </label>
                  <select
                    id="cpn-category"
                    value={form.categoryId}
                    onChange={(e) =>
                      setForm({ ...form, categoryId: e.target.value, productId: '' })
                    }
                    className="admin-input mt-1 w-full bg-white px-3 py-2 text-sm"
                  >
                    <option value="">All Categories</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={String(cat.id)}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="cpn-product" className="block text-xs font-semibold text-slate-700">
                    Product Name
                  </label>
                  <select
                    id="cpn-product"
                    value={form.productId}
                    disabled={!form.categoryId || loadingProducts}
                    onChange={(e) => setForm({ ...form, productId: e.target.value })}
                    className="admin-input mt-1 w-full bg-white px-3 py-2 text-sm disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400"
                  >
                    <option value="">
                      {!form.categoryId
                        ? 'Select a category first'
                        : loadingProducts
                          ? 'Loading products...'
                          : 'All Products in Category'}
                    </option>
                    {categoryProducts.map((prod) => (
                      <option key={prod.id} value={String(prod.id)}>
                        {prod.name}
                      </option>
                    ))}
                  </select>
                </div>
                <p className="text-[11px] text-slate-500 sm:col-span-2">
                  Leave both on default to apply this coupon store-wide, or restrict it to a specific category or product.
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label htmlFor="cpn-val" className="block text-xs font-semibold text-slate-700">
                    {form.discountType === 'percentage' ? 'Percent (%)' : 'Amount (₹)'}{' '}
                    <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="cpn-val"
                    type="number"
                    required
                    min="0.01"
                    max={form.discountType === 'percentage' ? '100' : undefined}
                    step="0.01"
                    value={form.discountValue}
                    onChange={(e) => setForm({ ...form, discountValue: e.target.value })}
                    className="admin-input mt-1 w-full px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="cpn-min" className="block text-xs font-semibold text-slate-700">
                    Min Order (₹)
                  </label>
                  <input
                    id="cpn-min"
                    type="number"
                    min="0"
                    step="1"
                    value={form.minOrderAmount}
                    onChange={(e) => setForm({ ...form, minOrderAmount: e.target.value })}
                    className="admin-input mt-1 w-full px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="cpn-max" className="block text-xs font-semibold text-slate-700">
                    Max Discount (₹)
                  </label>
                  <input
                    id="cpn-max"
                    type="number"
                    min="1"
                    step="1"
                    placeholder="Optional"
                    value={form.maxDiscountAmount}
                    onChange={(e) => setForm({ ...form, maxDiscountAmount: e.target.value })}
                    className="admin-input mt-1 w-full px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="cpn-usage" className="block text-xs font-semibold text-slate-700">
                    Total Usage Limit
                  </label>
                  <input
                    id="cpn-usage"
                    type="number"
                    min="1"
                    step="1"
                    placeholder="Unlimited if blank"
                    value={form.usageLimit}
                    onChange={(e) => setForm({ ...form, usageLimit: e.target.value })}
                    className="admin-input mt-1 w-full px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="cpn-per-user" className="block text-xs font-semibold text-slate-700">
                    Limit Per Customer
                  </label>
                  <input
                    id="cpn-per-user"
                    type="number"
                    min="1"
                    step="1"
                    placeholder="Unlimited if blank"
                    value={form.perUserLimit}
                    onChange={(e) => setForm({ ...form, perUserLimit: e.target.value })}
                    className="admin-input mt-1 w-full px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="cpn-start" className="block text-xs font-semibold text-slate-700">
                    Start Date (optional)
                  </label>
                  <input
                    id="cpn-start"
                    type="datetime-local"
                    value={form.startsAt}
                    onChange={(e) => setForm({ ...form, startsAt: e.target.value })}
                    className="admin-input mt-1 w-full px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="cpn-end" className="block text-xs font-semibold text-slate-700">
                    Expiry Date (optional)
                  </label>
                  <input
                    id="cpn-end"
                    type="datetime-local"
                    value={form.expiresAt}
                    onChange={(e) => setForm({ ...form, expiresAt: e.target.value })}
                    className="admin-input mt-1 w-full px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                  className="h-4 w-4 rounded border-slate-300 text-[#0878D1]"
                />
                <span>Active (customers can apply this code immediately)</span>
              </label>
            </div>

            <div className="flex justify-end gap-2 border-t border-slate-200 bg-[#F8FAFC] px-6 py-4">
              <button
                type="button"
                disabled={saving}
                onClick={() => setModalOpen(false)}
                className="admin-btn-secondary px-4 py-2 text-xs"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="admin-btn-primary px-4 py-2 text-xs disabled:opacity-60"
              >
                {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
                <span>{saving ? 'Saving...' : editing ? 'Save Changes' : 'Create Coupon'}</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
