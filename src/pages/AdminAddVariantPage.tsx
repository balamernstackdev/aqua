import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  Info,
  Loader2,
  Plus,
  Trash2,
} from 'lucide-react';
import { BrandLoader } from '@/components/BrandLoader';
import { AdminSidebar } from '@/components/admin/AdminSidebar';
import { AdminTopBar } from '@/components/admin/AdminTopBar';
import {
  AdminAccessDenied,
  AdminBreadcrumb,
  AdminStatusBadge,
  getAvailabilityStatusBadge,
} from '@/components/admin/AdminUi';
import { ADMIN_NAV_ITEMS, type AdminTab } from '@/components/admin/types';
import { useAuth } from '@/context/AuthContext';
import { useCatalogue } from '@/context/CatalogueContext';
import { useToast } from '@/context/ToastContext';
import { apiFetch } from '@/lib/api';
import { usePageMeta } from '@/lib/usePageMeta';

type AvailabilityValue = 'in_stock' | 'made_to_order' | 'enquire' | 'out_of_stock';

interface ProductOption {
  id: number;
  name: string;
  sku: string | null;
}

interface AttributeDraft {
  id: number;
  key: string;
  value: string;
}

interface TopBarOverviewMeta {
  newEnquiriesCount: number;
  pendingOrdersCount: number;
  recentEnquiries: Array<{
    id: number;
    name: string;
    cityArea: string;
    productName: string | null;
    status: string;
    createdAt: string;
  }>;
  recentOrders: Array<{
    id: number;
    orderNumber: string;
    customerName: string;
    orderStatus: string;
    createdAt: string;
  }>;
}

interface LoadedVariantMeta {
  productId: number;
  productName: string;
  productSlug: string;
  categoryName: string;
  brandName: string;
}

export function AdminAddVariantPage() {
  const { variantId: variantIdParam } = useParams<{ variantId?: string }>();
  const editVariantId = variantIdParam ? Number(variantIdParam) : 0;
  const isEditMode = Boolean(variantIdParam);

  usePageMeta(
    isEditMode ? 'Edit Product Variant — Admin' : 'Add Product Variant — Admin',
    isEditMode
      ? 'Update configuration, pricing, SKU, and availability for a product variant.'
      : 'Create a sellable configuration for a catalogue product.',
    isEditMode ? `/admin/variants/${editVariantId}/edit` : '/admin/variants/new',
    { noIndex: true }
  );

  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const preselectedProductId = Number(searchParams.get('productId')) || 0;

  const { user, isAdmin, loading: authLoading, signOut } = useAuth();
  const {
    categories: catalogueCategories,
    brands: catalogueBrands,
    invalidateCache: invalidateStorefrontCache,
  } = useCatalogue();
  const { showToast } = useToast();

  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [topBarMeta, setTopBarMeta] = useState<TopBarOverviewMeta>({
    newEnquiriesCount: 0,
    pendingOrdersCount: 0,
    recentEnquiries: [],
    recentOrders: [],
  });

  const [productOptions, setProductOptions] = useState<ProductOption[]>([]);
  const [productsLoading, setProductsLoading] = useState(!isEditMode);
  const [productsError, setProductsError] = useState<string | null>(null);

  const [variantLoading, setVariantLoading] = useState(isEditMode);
  const [variantLoadError, setVariantLoadError] = useState<string | null>(null);
  const [loadedVariantMeta, setLoadedVariantMeta] = useState<LoadedVariantMeta | null>(null);

  const [productId, setProductId] = useState<number>(preselectedProductId);
  const [variantName, setVariantName] = useState('');
  const [sku, setSku] = useState('');
  const [unitPrice, setUnitPrice] = useState('');
  const [availabilityStatus, setAvailabilityStatus] = useState<AvailabilityValue>('in_stock');
  const [stockQuantity, setStockQuantity] = useState('');
  const [displayOrder, setDisplayOrder] = useState('0');
  const [attrRows, setAttrRows] = useState<AttributeDraft[]>([
    { id: 1, key: 'Variant', value: '' },
  ]);
  const [nextAttrId, setNextAttrId] = useState(2);
  const [isDefault, setIsDefault] = useState(false);
  const [isActive, setIsActive] = useState(true);

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [createdSuccess, setCreatedSuccess] = useState<string | null>(null);

  const loadVariantForEdit = useCallback(async () => {
    if (!isEditMode) return;
    if (!Number.isInteger(editVariantId) || editVariantId <= 0) {
      setVariantLoadError('Invalid variant ID.');
      setVariantLoading(false);
      return;
    }

    setVariantLoading(true);
    setVariantLoadError(null);
    try {
      const res = await apiFetch(`/api/admin/variants/${editVariantId}`, { cache: 'no-store' });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.item) {
        throw new Error(data?.error || 'Could not load variant details.');
      }
      const v = data.item;
      setLoadedVariantMeta({
        productId: Number(v.productId),
        productName: String(v.productName || ''),
        productSlug: String(v.productSlug || ''),
        categoryName: String(v.categoryName || ''),
        brandName: String(v.brandName || ''),
      });
      setProductId(Number(v.productId));
      setVariantName(v.variantName || '');
      setSku(v.sku || '');
      setUnitPrice(v.unitPrice != null ? String(v.unitPrice) : '');
      setAvailabilityStatus((v.availabilityStatus as AvailabilityValue) || 'in_stock');
      setStockQuantity(v.stockQuantity != null ? String(v.stockQuantity) : '');
      setDisplayOrder(String(v.displayOrder ?? 0));
      setIsDefault(Boolean(v.isDefault));
      setIsActive(Boolean(v.isActive));

      const entries = Object.entries((v.attributes || {}) as Record<string, string>);
      if (entries.length > 0) {
        setAttrRows(entries.map(([key, value], idx) => ({ id: idx + 1, key, value })));
        setNextAttrId(entries.length + 1);
      } else {
        setAttrRows([{ id: 1, key: 'Variant', value: '' }]);
        setNextAttrId(2);
      }
    } catch (err) {
      setVariantLoadError(err instanceof Error ? err.message : 'Unable to load variant.');
    } finally {
      setVariantLoading(false);
    }
  }, [isEditMode, editVariantId]);

  const loadAllProducts = useCallback(async () => {
    setProductsLoading(true);
    setProductsError(null);
    try {
      const collected: ProductOption[] = [];
      let currentPage = 1;
      let totalPages = 1;

      do {
        const res = await apiFetch(`/api/admin/products?page=${currentPage}&limit=200&status=all`, {
          cache: 'no-store',
        });
        const data = await res.json().catch(() => null);
        if (!res.ok || !Array.isArray(data?.items)) {
          throw new Error(data?.error || 'Could not load products from the database.');
        }
        for (const item of data.items) {
          collected.push({
            id: Number(item.id),
            name: String(item.name || ''),
            sku: item.sku ? String(item.sku) : null,
          });
        }
        totalPages = Number(data?.pagination?.totalPages || 1);
        currentPage += 1;
      } while (currentPage <= totalPages && currentPage <= 20);

      setProductOptions(collected);
      setProductId((prev) => {
        if (prev > 0 && collected.some((p) => p.id === prev)) return prev;
        if (preselectedProductId > 0 && collected.some((p) => p.id === preselectedProductId)) {
          return preselectedProductId;
        }
        return collected[0]?.id || 0;
      });
    } catch (err) {
      setProductsError(
        err instanceof Error ? err.message : 'Unable to load product options.'
      );
    } finally {
      setProductsLoading(false);
    }
  }, [preselectedProductId]);

  const loadTopBarMeta = useCallback(async () => {
    try {
      const res = await apiFetch('/api/admin/overview?days=30', { cache: 'no-store' });
      if (!res.ok) return;
      const data = await res.json();
      setTopBarMeta({
        newEnquiriesCount: data?.stats?.newEnquiries ?? 0,
        pendingOrdersCount: data?.stats?.pendingOrders ?? 0,
        recentEnquiries: Array.isArray(data?.recentEnquiries) ? data.recentEnquiries : [],
        recentOrders: Array.isArray(data?.recentOrders) ? data.recentOrders : [],
      });
    } catch {
      // Top bar metadata is supplemental.
    }
  }, []);

  useEffect(() => {
    if (!authLoading && isAdmin) {
      if (isEditMode) {
        void loadVariantForEdit();
      } else {
        void loadAllProducts();
      }
      void loadTopBarMeta();
    } else if (!authLoading && !isAdmin) {
      setProductsLoading(false);
      setVariantLoading(false);
    }
  }, [authLoading, isAdmin, isEditMode, loadAllProducts, loadVariantForEdit, loadTopBarMeta]);

  const handleSelectAdminTab = useCallback(
    (tab: AdminTab) => {
      const target = ADMIN_NAV_ITEMS.find((item) => item.id === tab);
      navigate(target ? target.path : '/admin');
    },
    [navigate]
  );

  const handleOpenMobileSidebar = useCallback(() => {
    setMobileSidebarOpen(true);
  }, []);

  const handleSearchProducts = useCallback(
    (q: string) => {
      const trimmed = q.trim();
      navigate(trimmed ? `/admin/products?q=${encodeURIComponent(trimmed)}` : '/admin/products');
    },
    [navigate]
  );

  const handleSignOut = useCallback(() => {
    void signOut().then(() => navigate('/'));
  }, [signOut, navigate]);

  const topBarUser = useMemo(
    () => ({
      fullName: user?.fullName || 'Admin',
      email: user?.email || '',
    }),
    [user?.fullName, user?.email]
  );

  const parsedPricePreview = useMemo(() => {
    if (unitPrice.trim() === '') return null;
    const n = Number(unitPrice);
    if (!Number.isFinite(n) || n < 0) return null;
    if (n === 0) return 'On Enquiry';
    return `₹${n.toLocaleString('en-IN')}`;
  }, [unitPrice]);

  function handleAddAttribute() {
    setAttrRows((prev) => [...prev, { id: nextAttrId, key: '', value: '' }]);
    setNextAttrId((n) => n + 1);
  }

  function handleRemoveAttribute(id: number) {
    setAttrRows((prev) => prev.filter((row) => row.id !== id));
  }

  function handleAttributeChange(id: number, field: 'key' | 'value', nextValue: string) {
    setAttrRows((prev) =>
      prev.map((row) => (row.id === id ? { ...row, [field]: nextValue } : row))
    );
  }

  function validateForm(): Record<string, string> {
    const errors: Record<string, string> = {};

    if (!productId || !Number.isInteger(productId) || productId <= 0) {
      errors.productId = 'Please select a product.';
    }
    if (variantName.trim().length > 160) {
      errors.variantName = 'Display label must be 160 characters or fewer.';
    }
    if (sku.trim().length > 100) {
      errors.sku = 'Variant SKU must be 100 characters or fewer.';
    }
    if (unitPrice.trim() !== '') {
      const priceNum = Number(unitPrice);
      if (!Number.isFinite(priceNum) || priceNum < 0 || priceNum > 99999999) {
        errors.unitPrice = 'Enter a valid non-negative price.';
      }
    }
    if (displayOrder.trim() !== '') {
      const orderNum = Number(displayOrder);
      if (!Number.isInteger(orderNum) || orderNum < 0 || orderNum > 10000) {
        errors.displayOrder = 'Display order must be a whole number between 0 and 10,000.';
      }
    }
    if (stockQuantity.trim() !== '') {
      const stockNum = Number(stockQuantity);
      if (!Number.isInteger(stockNum) || stockNum < 0 || stockNum > 1000000) {
        errors.stockQuantity = 'Stock quantity must be a whole number of 0 or more.';
      }
    }

    const partialRow = attrRows.find(
      (r) => (r.key.trim() !== '' && r.value.trim() === '') || (r.key.trim() === '' && r.value.trim() !== '')
    );
    if (partialRow) {
      errors.attributes =
        'Complete both Key and Value for filled attribute rows, or remove unused partial rows.';
    }

    return errors;
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitting) return;

    setSubmitError(null);
    setCreatedSuccess(null);

    const clientErrors = validateForm();
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      setSubmitError(
        isEditMode
          ? 'Please fix the highlighted fields before saving changes.'
          : 'Please fix the highlighted fields before creating the variant.'
      );
      return;
    }

    setFieldErrors({});
    setSubmitting(true);

    const attributes: Record<string, string> = {};
    for (const row of attrRows) {
      const k = row.key.trim();
      const v = row.value.trim();
      if (k && v) {
        attributes[k] = v;
      }
    }

    const payload = {
      sku: sku.trim() || null,
      variantName: variantName.trim() || null,
      attributes,
      unitPrice: unitPrice.trim() !== '' ? Number(unitPrice) : null,
      availabilityStatus,
      stockQuantity: stockQuantity.trim() !== '' ? Number(stockQuantity) : 0,
      isDefault,
      isActive,
      displayOrder: displayOrder.trim() !== '' ? Number(displayOrder) : 0,
    };

    try {
      const endpoint = isEditMode
        ? `/api/admin/variants/${editVariantId}`
        : `/api/admin/products/${productId}/variants`;
      const res = await apiFetch(endpoint, {
        method: isEditMode ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => null);

      if (!res.ok) {
        const message =
          data?.error ||
          (isEditMode
            ? 'Could not update variant. Please try again.'
            : 'Could not create variant. Please try again.');
        if (res.status === 409 || message.toLowerCase().includes('sku')) {
          setFieldErrors({ sku: message });
        }
        setSubmitError(message);
        return;
      }

      invalidateStorefrontCache();
      const selectedProdName = isEditMode
        ? loadedVariantMeta?.productName || 'selected product'
        : productOptions.find((p) => p.id === productId)?.name || 'selected product';
      setCreatedSuccess(
        isEditMode
          ? `Variant updated for ${selectedProdName}.`
          : `Variant created for ${selectedProdName}.`
      );
      showToast({
        tone: 'success',
        title: isEditMode ? 'Variant updated' : 'Variant created',
        description: payload.variantName || payload.sku || selectedProdName,
      });
      navigate('/admin/variants');
    } catch {
      setSubmitError(
        isEditMode
          ? 'Network error while updating the variant. Please check your connection.'
          : 'Network error while creating the variant. Please check your connection.'
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete() {
    if (!isEditMode || deleting || submitting) return;
    const label = variantName.trim() || sku.trim() || `Variant #${editVariantId}`;
    if (!window.confirm(`Permanently delete "${label}"? This cannot be undone.`)) {
      return;
    }

    setDeleting(true);
    setSubmitError(null);
    try {
      const res = await apiFetch(`/api/admin/variants/${editVariantId}`, {
        method: 'DELETE',
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setSubmitError(data?.error || 'Could not delete variant.');
        return;
      }
      invalidateStorefrontCache();
      showToast({
        tone: 'info',
        title: 'Variant deleted',
        description: label,
      });
      navigate('/admin/variants');
    } catch {
      setSubmitError('Network error while deleting variant.');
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
        redirectPath={isEditMode ? `/admin/variants/${editVariantId}/edit` : '/admin/variants/new'}
        description={
          isEditMode
            ? 'Please sign in with an administrator account to edit product variants.'
            : 'Please sign in with an administrator account to add product variants.'
        }
      />
    );
  }

  const formBusy = isEditMode ? variantLoading : productsLoading;
  const submitDisabled =
    submitting || deleting || formBusy || (isEditMode ? Boolean(variantLoadError) : productOptions.length === 0);
  const availBadge = getAvailabilityStatusBadge(availabilityStatus);
  const filledAttrs = attrRows.filter((r) => r.key.trim() && r.value.trim());
  const previewLabel =
    variantName.trim() ||
    (filledAttrs.length > 0
      ? filledAttrs.map((r) => `${r.key.trim()}: ${r.value.trim()}`).join(' / ')
      : 'Standard Variant');

  return (
    <div className="admin-shell flex min-h-screen bg-[#F5F8FC] text-[#0B1F33]">
      <AdminSidebar
        activeTab="variants"
        onSelectTab={handleSelectAdminTab}
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
        badges={{
          enquiries: topBarMeta.newEnquiriesCount,
          orders: topBarMeta.pendingOrdersCount,
        }}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <AdminTopBar
          activeTab="variants"
          onSelectTab={handleSelectAdminTab}
          onOpenMobileSidebar={handleOpenMobileSidebar}
          globalSearch={globalSearch}
          onGlobalSearchChange={setGlobalSearch}
          onSearchProducts={handleSearchProducts}
          categories={catalogueCategories}
          brands={catalogueBrands}
          newEnquiriesCount={topBarMeta.newEnquiriesCount}
          pendingOrdersCount={topBarMeta.pendingOrdersCount}
          recentEnquiries={topBarMeta.recentEnquiries}
          recentOrders={topBarMeta.recentOrders}
          user={topBarUser}
          onSignOut={handleSignOut}
        />

        <main
          id="admin-main-content"
          className="mx-auto w-full max-w-[1160px] flex-1 px-4 py-6 sm:px-6 lg:px-8"
        >
          <AdminBreadcrumb
            items={[
              { label: 'Admin', to: '/admin' },
              { label: 'Variants', to: '/admin/variants' },
              { label: isEditMode ? 'Edit Variant' : 'Add Variant' },
            ]}
          />

          {/* Back Link */}
          <div className="mt-2">
            <Link
              to="/admin/variants"
              className="inline-flex items-center gap-1.5 rounded-lg py-1 text-xs font-semibold text-[#0878D1] transition-colors hover:text-[#0663AE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0878D1] sm:text-sm"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Variants</span>
            </Link>
          </div>

          {/* Page Header + Primary Actions */}
          <div className="mt-3 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h1 className="font-display text-2xl font-bold tracking-tight text-[#0B1F33] sm:text-3xl">
                {isEditMode ? 'Edit Product Variant' : 'Add Product Variant'}
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                {isEditMode
                  ? 'Update SKU, price, attributes, and availability for this configuration'
                  : 'Create a sellable configuration for a catalogue product'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {isEditMode && !variantLoadError && (
                <button
                  type="button"
                  onClick={() => void handleDelete()}
                  disabled={deleting || submitting || variantLoading}
                  className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-[#DC2626] transition-colors hover:bg-[#FEF2F2] disabled:opacity-60"
                >
                  {deleting ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span>{deleting ? 'Deleting...' : 'Delete'}</span>
                </button>
              )}
              <Link
                to="/admin/variants"
                className="admin-btn-secondary min-h-[42px]"
              >
                Cancel
              </Link>
              <button
                type="submit"
                form="variant-editor-form"
                disabled={submitDisabled}
                className="admin-btn-primary min-h-[42px]"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                <span>
                  {submitting
                    ? isEditMode
                      ? 'Saving Changes...'
                      : 'Creating Variant...'
                    : isEditMode
                      ? 'Save Changes'
                      : 'Create Variant'}
                </span>
              </button>
            </div>
          </div>

          {/* Status Banners */}
          {submitError && (
            <div
              role="alert"
              className="mt-5 flex items-start gap-3 rounded-2xl border border-[#FF4208]/35 bg-orange-50 px-4 py-3.5 text-sm text-[#9A2500]"
            >
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#FF4208]" aria-hidden="true" />
              <div>
                <p className="font-bold">
                  {isEditMode ? 'Unable to save variant' : 'Unable to create variant'}
                </p>
                <p className="mt-0.5 text-xs sm:text-sm">{submitError}</p>
              </div>
            </div>
          )}

          {createdSuccess && (
            <div
              role="status"
              className="mt-5 flex items-start gap-3 rounded-2xl border border-[#059669]/30 bg-[#ECFDF5] px-4 py-3.5 text-sm text-[#047857]"
            >
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#059669]" aria-hidden="true" />
              <p className="font-semibold">{createdSuccess}</p>
            </div>
          )}

          {/* Main White Form Card */}
          <section className="admin-card mt-6 p-5 sm:p-7">
            {formBusy ? (
              <BrandLoader
                label={isEditMode ? 'Loading variant details...' : 'Loading catalogue products...'}
              />
            ) : isEditMode && variantLoadError ? (
              <div className="py-8 text-center">
                <AlertCircle className="mx-auto h-9 w-9 text-[#FF4208]" aria-hidden="true" />
                <p className="mt-3 text-sm font-semibold text-[#0B1F33]">{variantLoadError}</p>
                <div className="mt-4 flex flex-wrap justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => void loadVariantForEdit()}
                    className="admin-btn-primary px-4 py-2 text-xs"
                  >
                    Retry
                  </button>
                  <Link to="/admin/variants" className="admin-btn-secondary px-4 py-2 text-xs">
                    Back to Variants
                  </Link>
                </div>
              </div>
            ) : !isEditMode && productsError ? (
              <div className="py-8 text-center">
                <AlertCircle className="mx-auto h-9 w-9 text-[#FF4208]" aria-hidden="true" />
                <p className="mt-3 text-sm font-semibold text-[#0B1F33]">{productsError}</p>
                <button
                  type="button"
                  onClick={() => void loadAllProducts()}
                  className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#0878D1] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0663AE]"
                >
                  Retry loading products
                </button>
              </div>
            ) : !isEditMode && productOptions.length === 0 ? (
              <div className="py-8 text-center">
                <p className="text-sm font-semibold text-[#0B1F33]">
                  No products found in the catalogue.
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Create a product first before adding variants.
                </p>
                <Link
                  to="/admin/products"
                  className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#0878D1] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0663AE]"
                >
                  Go to Products
                </Link>
              </div>
            ) : (
              <form id="variant-editor-form" onSubmit={handleSubmit} noValidate className="space-y-6">
                {/* Product Selector (Add) or Linked Product Card (Edit) */}
                {isEditMode && loadedVariantMeta ? (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#DCE7FA] bg-[#F4F8FF] p-4">
                    <div className="min-w-0">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#0878D1]">
                        Parent Product
                      </p>
                      <p className="mt-0.5 truncate text-base font-bold text-[#0B1F33]">
                        {loadedVariantMeta.productName}
                      </p>
                      <p className="text-xs text-slate-600">
                        {loadedVariantMeta.categoryName} • {loadedVariantMeta.brandName}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        to={`/admin/products/${loadedVariantMeta.productId}`}
                        className="admin-btn-secondary px-3 py-1.5 text-xs"
                      >
                        Open Product
                      </Link>
                      {loadedVariantMeta.productSlug && (
                        <Link
                          to={`/products/${loadedVariantMeta.productSlug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="admin-btn-secondary px-3 py-1.5 text-xs text-[#0878D1]"
                        >
                          <span>Storefront</span>
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                      )}
                    </div>
                  </div>
                ) : (
                  <div>
                    <label
                      htmlFor="variant-product"
                      className="block text-sm font-semibold text-[#0B1F33]"
                    >
                      Product <span className="text-[#FF4208]">*</span>
                    </label>
                    <select
                      id="variant-product"
                      required
                      value={productId}
                      onChange={(e) => {
                        setProductId(Number(e.target.value));
                        setFieldErrors((prev) => ({ ...prev, productId: '' }));
                      }}
                      aria-invalid={Boolean(fieldErrors.productId)}
                      className="mt-2 block w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-[#0B1F33] transition-colors focus:border-[#0878D1] focus:outline-none focus:ring-2 focus:ring-[#0878D1]/20"
                    >
                      <option value={0} disabled>
                        Select a product...
                      </option>
                      {productOptions.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                    {fieldErrors.productId && (
                      <p className="mt-1.5 text-xs font-semibold text-[#FF4208]">
                        {fieldErrors.productId}
                      </p>
                    )}
                  </div>
                )}

                {/* Primary 2-column Grid */}
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="variant-label"
                      className="block text-sm font-semibold text-[#0B1F33]"
                    >
                      Display Label
                    </label>
                    <input
                      id="variant-label"
                      type="text"
                      maxLength={160}
                      value={variantName}
                      onChange={(e) => {
                        setVariantName(e.target.value);
                        setFieldErrors((prev) => ({ ...prev, variantName: '' }));
                      }}
                      placeholder="e.g. PUMP: BRIZO / MEMBRANE: CSM"
                      aria-invalid={Boolean(fieldErrors.variantName)}
                      className="mt-2 block w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0B1F33] placeholder:text-slate-400 focus:border-[#0878D1] focus:outline-none focus:ring-2 focus:ring-[#0878D1]/20"
                    />
                    {fieldErrors.variantName && (
                      <p className="mt-1.5 text-xs font-semibold text-[#FF4208]">
                        {fieldErrors.variantName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="variant-sku"
                      className="block text-sm font-semibold text-[#0B1F33]"
                    >
                      Variant SKU
                    </label>
                    <input
                      id="variant-sku"
                      type="text"
                      maxLength={100}
                      value={sku}
                      onChange={(e) => {
                        setSku(e.target.value);
                        setFieldErrors((prev) => ({ ...prev, sku: '' }));
                      }}
                      placeholder="e.g. 1710BRCM"
                      aria-invalid={Boolean(fieldErrors.sku)}
                      className={`mt-2 block w-full rounded-xl border bg-white px-3.5 py-2.5 font-mono text-sm text-[#0B1F33] placeholder:font-sans placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                        fieldErrors.sku
                          ? 'border-[#FF4208] focus:border-[#FF4208] focus:ring-[#FF4208]/20'
                          : 'border-slate-300 focus:border-[#0878D1] focus:ring-[#0878D1]/20'
                      }`}
                    />
                    {fieldErrors.sku && (
                      <p className="mt-1.5 text-xs font-semibold text-[#FF4208]">
                        {fieldErrors.sku}
                      </p>
                    )}
                  </div>

                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor="variant-price"
                        className="block text-sm font-semibold text-[#0B1F33]"
                      >
                        Unit Price (₹)
                      </label>
                      {parsedPricePreview && (
                        <span className="text-xs font-bold text-[#0878D1]">
                          {parsedPricePreview}
                        </span>
                      )}
                    </div>
                    <input
                      id="variant-price"
                      type="number"
                      step="0.01"
                      min="0"
                      value={unitPrice}
                      onChange={(e) => {
                        setUnitPrice(e.target.value);
                        setFieldErrors((prev) => ({ ...prev, unitPrice: '' }));
                      }}
                      placeholder="Leave blank for On Enquiry"
                      aria-describedby="variant-price-help"
                      aria-invalid={Boolean(fieldErrors.unitPrice)}
                      className="mt-2 block w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0B1F33] placeholder:text-slate-400 focus:border-[#0878D1] focus:outline-none focus:ring-2 focus:ring-[#0878D1]/20"
                    />
                    <p id="variant-price-help" className="mt-1 text-xs text-slate-500">
                      Leave blank for On Enquiry
                    </p>
                    {fieldErrors.unitPrice && (
                      <p className="mt-1 text-xs font-semibold text-[#FF4208]">
                        {fieldErrors.unitPrice}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="variant-availability"
                      className="block text-sm font-semibold text-[#0B1F33]"
                    >
                      Availability
                    </label>
                    <select
                      id="variant-availability"
                      value={availabilityStatus}
                      onChange={(e) =>
                        setAvailabilityStatus(e.target.value as AvailabilityValue)
                      }
                      className="mt-2 block w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-[#0B1F33] focus:border-[#0878D1] focus:outline-none focus:ring-2 focus:ring-[#0878D1]/20"
                    >
                      <option value="in_stock">In Stock</option>
                      <option value="made_to_order">Made to Order</option>
                      <option value="enquire">On Enquiry</option>
                      <option value="out_of_stock">Out of Stock</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="variant-stock"
                      className="block text-sm font-semibold text-[#0B1F33]"
                    >
                      Stock Quantity
                    </label>
                    <input
                      id="variant-stock"
                      type="number"
                      min="0"
                      step="1"
                      placeholder="0"
                      value={stockQuantity}
                      onChange={(e) => {
                        setStockQuantity(e.target.value);
                        setFieldErrors((prev) => ({ ...prev, stockQuantity: '' }));
                      }}
                      aria-invalid={Boolean(fieldErrors.stockQuantity)}
                      className="mt-2 block w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0B1F33] placeholder:text-slate-400 focus:border-[#0878D1] focus:outline-none focus:ring-2 focus:ring-[#0878D1]/20"
                    />
                    {fieldErrors.stockQuantity && (
                      <p className="mt-1.5 text-xs font-semibold text-[#FF4208]">
                        {fieldErrors.stockQuantity}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="variant-display-order"
                      className="block text-sm font-semibold text-[#0B1F33]"
                    >
                      Display Order
                    </label>
                    <input
                      id="variant-display-order"
                      type="number"
                      min="0"
                      step="1"
                      value={displayOrder}
                      onChange={(e) => {
                        setDisplayOrder(e.target.value);
                        setFieldErrors((prev) => ({ ...prev, displayOrder: '' }));
                      }}
                      aria-invalid={Boolean(fieldErrors.displayOrder)}
                      className="mt-2 block w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0B1F33] focus:border-[#0878D1] focus:outline-none focus:ring-2 focus:ring-[#0878D1]/20"
                    />
                    {fieldErrors.displayOrder && (
                      <p className="mt-1.5 text-xs font-semibold text-[#FF4208]">
                        {fieldErrors.displayOrder}
                      </p>
                    )}
                  </div>
                </div>

                {/* Attributes (Key / Value) Section */}
                <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC]/80 p-4 sm:p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-sm font-bold text-[#0B1F33]">Attributes (Key / Value)</h2>
                    <button
                      type="button"
                      onClick={handleAddAttribute}
                      className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-[#0878D1] transition-colors hover:bg-[#EBF5FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0878D1] sm:text-sm"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Add Attribute</span>
                    </button>
                  </div>

                  {attrRows.length === 0 ? (
                    <p className="mt-3 text-xs text-slate-500">
                      No attribute rows added. Click &ldquo;+ Add Attribute&rdquo; if this variant
                      needs key/value specifications.
                    </p>
                  ) : (
                    <div className="mt-3 space-y-2.5">
                      {attrRows.map((row, idx) => (
                        <div
                          key={row.id}
                          className="flex flex-col gap-2 sm:flex-row sm:items-center"
                        >
                          <div className="flex-1">
                            <label htmlFor={`attr-key-${row.id}`} className="sr-only">
                              Attribute key {idx + 1}
                            </label>
                            <input
                              id={`attr-key-${row.id}`}
                              type="text"
                              value={row.key}
                              onChange={(e) => {
                                handleAttributeChange(row.id, 'key', e.target.value);
                                setFieldErrors((prev) => ({ ...prev, attributes: '' }));
                              }}
                              placeholder="Key (e.g. PUMP)"
                              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#0B1F33] placeholder:text-slate-400 focus:border-[#0878D1] focus:outline-none focus:ring-2 focus:ring-[#0878D1]/20"
                            />
                          </div>

                          <div className="flex flex-1 items-center gap-2">
                            <div className="flex-1">
                              <label htmlFor={`attr-val-${row.id}`} className="sr-only">
                                Attribute value {idx + 1}
                              </label>
                              <input
                                id={`attr-val-${row.id}`}
                                type="text"
                                value={row.value}
                                onChange={(e) => {
                                  handleAttributeChange(row.id, 'value', e.target.value);
                                  setFieldErrors((prev) => ({ ...prev, attributes: '' }));
                                }}
                                placeholder="Value (e.g. BRIZO - 75 GPD)"
                                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#0B1F33] placeholder:text-slate-400 focus:border-[#0878D1] focus:outline-none focus:ring-2 focus:ring-[#0878D1]/20"
                              />
                            </div>

                            <button
                              type="button"
                              onClick={() => handleRemoveAttribute(row.id)}
                              aria-label={`Remove attribute row ${idx + 1}`}
                              title="Remove attribute"
                              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-transparent text-slate-400 transition-colors hover:border-[#FF4208]/30 hover:bg-orange-50 hover:text-[#FF4208] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4208]"
                            >
                              <Trash2 className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {fieldErrors.attributes && (
                    <p className="mt-2 text-xs font-semibold text-[#FF4208]">
                      {fieldErrors.attributes}
                    </p>
                  )}
                </div>

                {/* Default Variant & Active Checkboxes */}
                <div className="flex flex-wrap items-center gap-6 pt-1">
                  <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm font-semibold text-[#0B1F33]">
                    <input
                      type="checkbox"
                      checked={isDefault}
                      onChange={(e) => setIsDefault(e.target.checked)}
                      className="h-4 w-4 rounded border-slate-300 text-[#0878D1] focus:ring-[#0878D1]"
                    />
                    <span>Default Variant</span>
                  </label>

                  <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm font-semibold text-[#0B1F33]">
                    <input
                      type="checkbox"
                      checked={isActive}
                      onChange={(e) => setIsActive(e.target.checked)}
                      className="h-4 w-4 rounded border-slate-300 text-[#0878D1] focus:ring-[#0878D1]"
                    />
                    <span>Active</span>
                    {isActive && (
                      <span className="rounded-full bg-[#ECFDF5] px-2.5 py-0.5 text-xs font-semibold text-[#047857]">
                        Active
                      </span>
                    )}
                  </label>
                </div>

                {/* Live Preview Card */}
                <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 p-4">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Storefront Option Preview
                  </p>
                  <div className="mt-2.5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-xs">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-[#0B1F33]">{previewLabel}</span>
                        {isDefault && <AdminStatusBadge label="Default" tone="blue" />}
                        <AdminStatusBadge
                          label={isActive ? 'Active' : 'Archived'}
                          tone={isActive ? 'green' : 'slate'}
                          showDot
                        />
                      </div>
                      <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                        {sku.trim() && (
                          <span className="font-mono font-semibold text-slate-700">
                            SKU: {sku.trim()}
                          </span>
                        )}
                        {filledAttrs.map((r) => (
                          <span
                            key={r.id}
                            className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[11px]"
                          >
                            {r.key.trim()}: <strong className="text-[#0B1F33]">{r.value.trim()}</strong>
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2.5">
                      <AdminStatusBadge label={availBadge.label} tone={availBadge.tone} />
                      <span className="font-display text-base font-extrabold text-[#0B1F33]">
                        {parsedPricePreview || 'On Enquiry'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Bottom Helper Tip Banner */}
                <div className="flex items-start gap-3 rounded-xl border border-[#DCE7FA] bg-[#F4F8FF] px-4 py-3 text-xs text-slate-700 sm:items-center sm:text-sm">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#0878D1] sm:mt-0" aria-hidden="true" />
                  <p>
                    Attributes such as capacity or configuration can be used to distinguish variants
                    (e.g. &ldquo;Variant&rdquo;).
                  </p>
                </div>

                {/* Mobile-friendly bottom action row */}
                <div className="flex flex-col-reverse gap-2.5 border-t border-slate-100 pt-4 sm:hidden">
                  <Link
                    to="/admin/variants"
                    className="inline-flex min-h-[42px] w-full items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-[#0B1F33]"
                  >
                    Cancel
                  </Link>
                  {isEditMode && !variantLoadError && (
                    <button
                      type="button"
                      onClick={() => void handleDelete()}
                      disabled={deleting || submitting}
                      className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-[#DC2626] disabled:opacity-60"
                    >
                      {deleting ? (
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      ) : (
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      )}
                      <span>{deleting ? 'Deleting...' : 'Delete Variant'}</span>
                    </button>
                  )}
                  <button
                    type="submit"
                    disabled={submitDisabled}
                    className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl bg-[#0878D1] px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-[#0663AE] disabled:opacity-60"
                  >
                    {submitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                    <span>
                      {submitting
                        ? isEditMode
                          ? 'Saving Changes...'
                          : 'Creating Variant...'
                        : isEditMode
                          ? 'Save Changes'
                          : 'Create Variant'}
                    </span>
                  </button>
                </div>
              </form>
            )}
          </section>
        </main>
      </div>
    </div>
  );
}
