import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  Loader2,
  Percent,
  Save,
  Tag,
  TicketPercent,
  Trash2,
} from 'lucide-react';
import { BrandLoader } from '@/components/BrandLoader';
import { AdminSidebar } from '@/components/admin/AdminSidebar';
import { AdminTopBar } from '@/components/admin/AdminTopBar';
import {
  AdminAccessDenied,
  AdminBreadcrumb,
  AdminStatusBadge,
} from '@/components/admin/AdminUi';
import {
  ADMIN_NAV_ITEMS,
  type AdminCategoryRow,
  type AdminCouponRow,
  type AdminTab,
} from '@/components/admin/types';
import { useAuth } from '@/context/AuthContext';
import { useCatalogue } from '@/context/CatalogueContext';
import { useToast } from '@/context/ToastContext';
import {
  fetchAdminTaxonomyCached,
  fetchAdminTopBarMetaCached,
  getCachedAdminTopBarMeta,
  type CachedTopBarMeta,
} from '@/lib/adminCache';
import { apiFetch } from '@/lib/api';
import { usePageMeta } from '@/lib/usePageMeta';

interface CouponFormState {
  code: string;
  description: string;
  discountType: 'percentage' | 'fixed';
  discountValue: string;
  minOrderAmount: string;
  maxDiscountAmount: string;
  usageLimit: string;
  perUserLimit: string;
  categoryId: string;
  productId: string;
  startsAt: string;
  expiresAt: string;
  isActive: boolean;
}

const DEFAULT_FORM: CouponFormState = {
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
};

function toDatetimeLocalValue(iso: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function AdminCouponEditPage() {
  const { couponId } = useParams<{ couponId?: string }>();
  const isEditing = Boolean(couponId);
  const parsedId = couponId ? Number(couponId) : 0;

  usePageMeta(
    isEditing ? 'Edit Coupon — Admin' : 'Create Coupon — Admin',
    isEditing
      ? 'Edit promo code rules, discount value, scope, and schedule.'
      : 'Create a new promo code or discount coupon for checkout.',
    isEditing ? `/admin/coupons/${couponId}/edit` : '/admin/coupons/new',
    { noIndex: true }
  );

  const navigate = useNavigate();
  const { user, isAdmin, loading: authLoading, signOut } = useAuth();
  const { categories: catalogueCategories, brands: catalogueBrands } = useCatalogue();
  const { showToast } = useToast();

  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [topBarMeta, setTopBarMeta] = useState<CachedTopBarMeta>(
    () =>
      getCachedAdminTopBarMeta() || {
        newEnquiriesCount: 0,
        pendingOrdersCount: 0,
        recentEnquiries: [],
        recentOrders: [],
      }
  );

  const [form, setForm] = useState<CouponFormState>(DEFAULT_FORM);
  const [usedCount, setUsedCount] = useState(0);
  const [initialCode, setInitialCode] = useState('');
  const [initialProduct, setInitialProduct] = useState<{ id: number; name: string } | null>(null);
  const [categories, setCategories] = useState<AdminCategoryRow[]>([]);
  const [categoryProducts, setCategoryProducts] = useState<Array<{ id: number; name: string }>>([]);
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!user || !isAdmin) return;
    let cancelled = false;
    void fetchAdminTopBarMetaCached().then((m) => {
      if (!cancelled && m) setTopBarMeta(m);
    });
    void fetchAdminTaxonomyCached()
      .then((tax) => {
        if (!cancelled) setCategories(tax.categories || []);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [user, isAdmin]);

  const loadCouponData = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    setNotFound(false);

    if (isEditing && (!Number.isInteger(parsedId) || parsedId <= 0)) {
      setNotFound(true);
      setLoading(false);
      return;
    }

    if (!isEditing) {
      setForm(DEFAULT_FORM);
      setInitialCode('');
      setInitialProduct(null);
      setUsedCount(0);
      setLoading(false);
      return;
    }

    try {
      const res = await apiFetch('/api/admin/coupons', { cache: 'no-store' });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setLoadError(data?.error || 'Could not load coupons.');
        return;
      }
      const list = (Array.isArray(data?.items) ? data.items : []) as AdminCouponRow[];
      const found = list.find((c) => c.id === parsedId);
      if (!found) {
        setNotFound(true);
        return;
      }

      setInitialCode(found.code);
      setUsedCount(found.usedCount ?? 0);
      setInitialProduct(
        found.productId != null && found.productName
          ? { id: found.productId, name: found.productName }
          : null
      );
      setForm({
        code: found.code,
        description: found.description || '',
        discountType: found.discountType,
        discountValue: String(found.discountValue),
        minOrderAmount: String(found.minOrderAmount || 0),
        maxDiscountAmount: found.maxDiscountAmount != null ? String(found.maxDiscountAmount) : '',
        usageLimit: found.usageLimit != null ? String(found.usageLimit) : '',
        perUserLimit: found.perUserLimit != null ? String(found.perUserLimit) : '',
        categoryId: found.categoryId != null ? String(found.categoryId) : '',
        productId: found.productId != null ? String(found.productId) : '',
        startsAt: toDatetimeLocalValue(found.startsAt),
        expiresAt: toDatetimeLocalValue(found.expiresAt),
        isActive: found.isActive,
      });
    } catch {
      setLoadError('Network error while loading coupon.');
    } finally {
      setLoading(false);
    }
  }, [isEditing, parsedId]);

  useEffect(() => {
    if (!authLoading && isAdmin) {
      void loadCouponData();
    } else if (!authLoading && !isAdmin) {
      setLoading(false);
    }
  }, [authLoading, isAdmin, loadCouponData]);

  useEffect(() => {
    if (!form.categoryId) {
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
  }, [form.categoryId]);

  const handleSelectTab = useCallback(
    (tab: AdminTab) => {
      const target = ADMIN_NAV_ITEMS.find((item) => item.id === tab);
      navigate(target ? target.path : '/admin');
    },
    [navigate]
  );

  const productOptions = useMemo(() => {
    if (
      initialProduct &&
      form.productId === String(initialProduct.id) &&
      !categoryProducts.some((p) => p.id === initialProduct.id)
    ) {
      return [initialProduct, ...categoryProducts];
    }
    return categoryProducts;
  }, [categoryProducts, form.productId, initialProduct]);

  const selectedCategoryName = useMemo(() => {
    if (!form.categoryId) return null;
    return categories.find((c) => String(c.id) === form.categoryId)?.name || null;
  }, [categories, form.categoryId]);

  const selectedProductName = useMemo(() => {
    if (!form.productId) return null;
    return productOptions.find((p) => String(p.id) === form.productId)?.name || null;
  }, [form.productId, productOptions]);

  const previewExpired = Boolean(form.expiresAt && new Date(form.expiresAt).getTime() < Date.now());
  const previewStatus = previewExpired
    ? { label: 'Expired', tone: 'red' as const }
    : form.isActive
      ? { label: 'Active', tone: 'green' as const }
      : { label: 'Paused', tone: 'amber' as const };

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);

    const cleanCode = form.code.trim().toUpperCase();
    if (cleanCode.length < 2) {
      setFormError('Coupon code must be at least 2 characters.');
      return;
    }

    const numericValue = Number(form.discountValue);
    if (!Number.isFinite(numericValue) || numericValue <= 0) {
      setFormError('Discount value must be greater than 0.');
      return;
    }
    if (form.discountType === 'percentage' && numericValue > 100) {
      setFormError('Percentage discount cannot exceed 100%.');
      return;
    }

    if (
      form.startsAt &&
      form.expiresAt &&
      new Date(form.expiresAt).getTime() <= new Date(form.startsAt).getTime()
    ) {
      setFormError('Expiry date must be after the start date.');
      return;
    }

    setSaving(true);
    const payload = {
      code: cleanCode,
      description: form.description.trim() || null,
      discountType: form.discountType,
      discountValue: numericValue,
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

    try {
      const url = isEditing ? `/api/admin/coupons/${parsedId}` : '/api/admin/coupons';
      const method = isEditing ? 'PATCH' : 'POST';
      const res = await apiFetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        const msg = data?.error || 'Could not save coupon.';
        setFormError(msg);
        showToast({ tone: 'error', title: 'Save failed', description: msg });
        return;
      }

      showToast({
        tone: 'success',
        title: isEditing ? 'Coupon updated' : 'Coupon created',
        description: `Code ${cleanCode} has been saved.`,
      });
      navigate('/admin/coupons');
    } catch {
      const msg = 'Network error while saving coupon.';
      setFormError(msg);
      showToast({ tone: 'error', title: 'Network error', description: msg });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!isEditing) return;
    const label = initialCode || form.code || `#${parsedId}`;
    if (!window.confirm(`Delete coupon "${label}"? Past order history stays intact.`)) return;

    setDeleting(true);
    try {
      const res = await apiFetch(`/api/admin/coupons/${parsedId}`, { method: 'DELETE' });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        const msg = data?.error || 'Could not delete coupon.';
        setFormError(msg);
        showToast({ tone: 'error', title: 'Delete failed', description: msg });
        return;
      }
      showToast({
        tone: 'success',
        title: 'Coupon deleted',
        description: `Code ${label} has been removed.`,
      });
      navigate('/admin/coupons');
    } catch {
      const msg = 'Network error while deleting coupon.';
      setFormError(msg);
      showToast({ tone: 'error', title: 'Network error', description: msg });
    } finally {
      setDeleting(false);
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
      <AdminAccessDenied
        redirectPath="/admin/coupons"
        description="Please sign in with an administrator account to manage coupons."
      />
    );
  }

  const parsedValue = Number(form.discountValue);
  const parsedMinOrder = Number(form.minOrderAmount || 0);
  const parsedMaxDiscount = form.maxDiscountAmount ? Number(form.maxDiscountAmount) : null;

  return (
    <div className="admin-shell flex min-h-screen bg-[#F5F8FC] text-[#0B1F33]">
      <AdminSidebar
        activeTab="coupons"
        onSelectTab={handleSelectTab}
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
        badges={{
          enquiries: topBarMeta.newEnquiriesCount,
          orders: topBarMeta.pendingOrdersCount,
        }}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <AdminTopBar
          activeTab="coupons"
          onSelectTab={handleSelectTab}
          onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
          globalSearch={globalSearch}
          onGlobalSearchChange={setGlobalSearch}
          onSearchProducts={(q) =>
            navigate(
              q.trim()
                ? `/admin/products?q=${encodeURIComponent(q.trim())}`
                : '/admin/products'
            )
          }
          categories={catalogueCategories}
          brands={catalogueBrands}
          newEnquiriesCount={topBarMeta.newEnquiriesCount}
          pendingOrdersCount={topBarMeta.pendingOrdersCount}
          recentEnquiries={topBarMeta.recentEnquiries}
          recentOrders={topBarMeta.recentOrders}
          user={{ fullName: user.fullName || 'Admin', email: user.email || '' }}
          onSignOut={() => void signOut().then(() => navigate('/'))}
        />

        <main
          id="admin-main-content"
          className="w-full flex-1 px-4 py-5 sm:px-5 lg:px-6"
        >
          <AdminBreadcrumb
            items={[
              { label: 'Admin', to: '/admin' },
              { label: 'Coupons', to: '/admin/coupons' },
              { label: isEditing ? 'Edit Coupon' : 'Create Coupon' },
            ]}
          />

          <div className="mt-2 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 pb-5">
            <div className="min-w-0">
              <Link
                to="/admin/coupons"
                className="mb-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[#0878D1] hover:underline"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Back to Coupons</span>
              </Link>
              <h1 className="flex items-center gap-2.5 font-display text-2xl font-bold tracking-tight text-[#0B1F33] sm:text-3xl">
                <TicketPercent className="h-6 w-6 shrink-0 text-[#0878D1]" aria-hidden="true" />
                <span>
                  {isEditing ? `Edit Coupon${initialCode ? `: ${initialCode}` : ''}` : 'Create Coupon'}
                </span>
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                {isEditing
                  ? `Update discount rules, scope, and validity (${usedCount} ${usedCount === 1 ? 'redemption' : 'redemptions'} so far).`
                  : 'Create a promo code with percentage or fixed discounts, usage limits, and optional category/product scope.'}
              </p>
            </div>
          </div>

          {loading ? (
            <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-10 shadow-xs">
              <BrandLoader label="Loading coupon details..." />
            </div>
          ) : notFound ? (
            <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-xs">
              <AlertCircle className="mx-auto h-9 w-9 text-amber-500" aria-hidden="true" />
              <h2 className="mt-3 text-lg font-bold text-[#0B1F33]">Coupon not found</h2>
              <p className="mt-1 text-sm text-slate-600">
                This coupon may have been deleted or the link is invalid.
              </p>
              <Link
                to="/admin/coupons"
                className="admin-btn-primary mt-5 inline-flex px-4 py-2 text-xs"
              >
                Return to Coupons
              </Link>
            </div>
          ) : loadError ? (
            <div className="mt-8 rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
              <p className="font-semibold">{loadError}</p>
              <button
                type="button"
                onClick={() => void loadCouponData()}
                className="admin-btn-secondary mt-3 px-3.5 py-1.5 text-xs"
              >
                Retry
              </button>
            </div>
          ) : (
            <form onSubmit={handleSave} className="mt-6 grid items-start gap-6 lg:grid-cols-12">
              <div className="space-y-5 lg:col-span-8">
                {formError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700 sm:text-sm"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{formError}</span>
                  </div>
                )}

                <section className="admin-card space-y-4 p-5 sm:p-6">
                  <h2 className="flex items-center gap-2 border-b border-slate-100 pb-3 text-base font-bold text-[#0B1F33]">
                    <Tag className="h-4 w-4 text-[#0878D1]" aria-hidden="true" />
                    <span>Basic Details</span>
                  </h2>

                  <div className="grid gap-4 sm:grid-cols-2">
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
                        className="admin-input mt-1.5 w-full px-3.5 py-2.5 font-mono text-sm uppercase"
                      />
                      <p className="mt-1 text-[11px] text-slate-500">
                        Uppercase letters, numbers, hyphens, or underscores only.
                      </p>
                    </div>

                    <div>
                      <label htmlFor="cpn-type" className="block text-xs font-semibold text-slate-700">
                        Discount Type
                      </label>
                      <select
                        id="cpn-type"
                        value={form.discountType}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            discountType: e.target.value as 'percentage' | 'fixed',
                          })
                        }
                        className="admin-input mt-1.5 w-full px-3.5 py-2.5 text-sm"
                      >
                        <option value="percentage">Percentage (%)</option>
                        <option value="fixed">Fixed Amount (₹)</option>
                      </select>
                    </div>

                    <div className="sm:col-span-2">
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
                        className="admin-input mt-1.5 w-full px-3.5 py-2.5 text-sm"
                      />
                    </div>
                  </div>
                </section>

                <section className="admin-card space-y-4 p-5 sm:p-6">
                  <h2 className="flex items-center gap-2 border-b border-slate-100 pb-3 text-base font-bold text-[#0B1F33]">
                    <Percent className="h-4 w-4 text-[#0878D1]" aria-hidden="true" />
                    <span>Discount &amp; Usage Limits</span>
                  </h2>

                  <div className="grid gap-4 sm:grid-cols-3">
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
                        className="admin-input mt-1.5 w-full px-3.5 py-2.5 text-sm"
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
                        className="admin-input mt-1.5 w-full px-3.5 py-2.5 text-sm"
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
                        className="admin-input mt-1.5 w-full px-3.5 py-2.5 text-sm"
                      />
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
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
                        className="admin-input mt-1.5 w-full px-3.5 py-2.5 text-sm"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="cpn-per-user"
                        className="block text-xs font-semibold text-slate-700"
                      >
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
                        className="admin-input mt-1.5 w-full px-3.5 py-2.5 text-sm"
                      />
                    </div>
                  </div>
                </section>

                <section className="admin-card space-y-4 p-5 sm:p-6">
                  <h2 className="border-b border-slate-100 pb-3 text-base font-bold text-[#0B1F33]">
                    Applicability Scope
                  </h2>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="cpn-category"
                        className="block text-xs font-semibold text-slate-700"
                      >
                        Category Scope
                      </label>
                      <select
                        id="cpn-category"
                        value={form.categoryId}
                        onChange={(e) =>
                          setForm({ ...form, categoryId: e.target.value, productId: '' })
                        }
                        className="admin-input mt-1.5 w-full bg-white px-3.5 py-2.5 text-sm"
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
                      <label
                        htmlFor="cpn-product"
                        className="block text-xs font-semibold text-slate-700"
                      >
                        Product Name
                      </label>
                      <select
                        id="cpn-product"
                        value={form.productId}
                        disabled={!form.categoryId || loadingProducts}
                        onChange={(e) => setForm({ ...form, productId: e.target.value })}
                        className="admin-input mt-1.5 w-full bg-white px-3.5 py-2.5 text-sm disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400"
                      >
                        <option value="">
                          {!form.categoryId
                            ? 'Select a category first'
                            : loadingProducts
                              ? 'Loading products...'
                              : 'All Products in Category'}
                        </option>
                        {productOptions.map((prod) => (
                          <option key={prod.id} value={String(prod.id)}>
                            {prod.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <p className="text-xs text-slate-500">
                    Leave both on default to apply this coupon store-wide, or restrict it to a
                    specific category or product.
                  </p>
                </section>

                <section className="admin-card space-y-4 p-5 sm:p-6">
                  <h2 className="flex items-center gap-2 border-b border-slate-100 pb-3 text-base font-bold text-[#0B1F33]">
                    <Calendar className="h-4 w-4 text-[#0878D1]" aria-hidden="true" />
                    <span>Schedule &amp; Status</span>
                  </h2>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="cpn-start"
                        className="block text-xs font-semibold text-slate-700"
                      >
                        Start Date (optional)
                      </label>
                      <input
                        id="cpn-start"
                        type="datetime-local"
                        value={form.startsAt}
                        onChange={(e) => setForm({ ...form, startsAt: e.target.value })}
                        className="admin-input mt-1.5 w-full px-3.5 py-2.5 text-sm"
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
                        className="admin-input mt-1.5 w-full px-3.5 py-2.5 text-sm"
                      />
                    </div>
                  </div>

                  <label className="inline-flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-3 text-xs font-semibold text-slate-700 sm:text-sm">
                    <input
                      type="checkbox"
                      checked={form.isActive}
                      onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                      className="h-4 w-4 rounded border-slate-300 text-[#0878D1]"
                    />
                    <span>Active (customers can apply this code immediately)</span>
                  </label>
                </section>
              </div>

              <aside className="space-y-5 lg:sticky lg:top-24 lg:col-span-4">
                <section className="admin-card space-y-4 p-5">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="flex items-center gap-2 text-sm font-bold text-[#0B1F33]">
                      <TicketPercent className="h-4 w-4 text-[#0878D1]" aria-hidden="true" />
                      <span>Coupon Summary</span>
                    </h2>
                    <AdminStatusBadge
                      label={previewStatus.label}
                      tone={previewStatus.tone}
                      showDot
                    />
                  </div>

                  <div className="rounded-xl border border-dashed border-[#0878D1]/50 bg-[#EBF5FF] p-4 text-center">
                    <p className="font-mono text-lg font-bold tracking-wider text-[#0878D1]">
                      {form.code.trim() || 'COUPONCODE'}
                    </p>
                    <p className="mt-1 text-sm font-bold text-[#0B1F33]">
                      {Number.isFinite(parsedValue) && parsedValue > 0
                        ? form.discountType === 'percentage'
                          ? `${parsedValue}% OFF`
                          : `₹${parsedValue.toLocaleString('en-IN')} OFF`
                        : 'Set discount value'}
                    </p>
                    {form.discountType === 'percentage' &&
                      parsedMaxDiscount != null &&
                      Number.isFinite(parsedMaxDiscount) &&
                      parsedMaxDiscount > 0 && (
                        <p className="mt-0.5 text-[11px] text-slate-600">
                          Up to ₹{parsedMaxDiscount.toLocaleString('en-IN')}
                        </p>
                      )}
                  </div>

                  <dl className="space-y-2 text-xs text-slate-600">
                    <div className="flex justify-between gap-2">
                      <dt>Min order</dt>
                      <dd className="font-semibold text-[#0B1F33]">
                        ₹{(Number.isFinite(parsedMinOrder) ? parsedMinOrder : 0).toLocaleString('en-IN')}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt>Scope</dt>
                      <dd className="max-w-[60%] truncate text-right font-semibold text-[#0B1F33]">
                        {selectedProductName
                          ? selectedProductName
                          : selectedCategoryName
                            ? selectedCategoryName
                            : 'All Products'}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt>Total limit</dt>
                      <dd className="font-semibold text-[#0B1F33]">
                        {form.usageLimit ? form.usageLimit : 'Unlimited'}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt>Per customer</dt>
                      <dd className="font-semibold text-[#0B1F33]">
                        {form.perUserLimit ? form.perUserLimit : 'Unlimited'}
                      </dd>
                    </div>
                    {isEditing && (
                      <div className="flex justify-between gap-2 border-t border-slate-100 pt-2">
                        <dt>Redeemed</dt>
                        <dd className="font-semibold text-[#0B1F33]">{usedCount}</dd>
                      </div>
                    )}
                  </dl>
                </section>

                <div className="admin-card flex flex-col gap-2.5 p-4">
                  <button
                    type="submit"
                    disabled={saving || deleting}
                    className="admin-btn-primary w-full justify-center py-2.5 text-sm disabled:opacity-60"
                  >
                    {saving ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        <span>Saving...</span>
                      </>
                    ) : (
                      <>
                        <Save className="h-4 w-4" aria-hidden="true" />
                        <span>{isEditing ? 'Save Changes' : 'Create Coupon'}</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    disabled={saving || deleting}
                    onClick={() => navigate('/admin/coupons')}
                    className="admin-btn-secondary w-full justify-center py-2 text-sm"
                  >
                    Cancel
                  </button>

                  {isEditing && (
                    <button
                      type="button"
                      disabled={saving || deleting}
                      onClick={() => void handleDelete()}
                      className="mt-1 inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-red-200 bg-white px-4 py-2 text-xs font-semibold text-[#DC2626] transition-colors hover:bg-[#FEF2F2] disabled:opacity-50"
                    >
                      {deleting ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                      ) : (
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      <span>{deleting ? 'Deleting...' : 'Delete Coupon'}</span>
                    </button>
                  )}
                </div>
              </aside>
            </form>
          )}
        </main>
      </div>
    </div>
  );
}
