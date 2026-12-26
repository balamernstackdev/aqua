import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  Edit3,
  Pause,
  Play,
  Plus,
  Search,
  TicketPercent,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import { apiFetch } from '@/lib/api';
import {
  AdminPagination,
  AdminStatusBadge,
  AdminSummaryCard,
  AdminTableLoadingRow,
} from './AdminUi';
import type { AdminCouponRow } from './types';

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

          <Link
            to="/admin/coupons/new"
            className="admin-btn-primary min-h-[38px] px-4 py-2 text-xs sm:text-sm"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Create Coupon</span>
          </Link>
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
                          <Link
                            to={`/admin/coupons/${c.id}/edit`}
                            className={`admin-btn-secondary min-h-[32px] px-2.5 py-1 text-xs ${
                              isBusy ? 'pointer-events-none opacity-50' : ''
                            }`}
                          >
                            <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Edit</span>
                          </Link>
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
    </div>
  );
}
