import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  Image as ImageIcon,
  Layers,
  Loader2,
  Package,
  Plus,
  RefreshCw,
  Save,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { BrandLoader } from '@/components/BrandLoader';
import { AdminSidebar } from '@/components/admin/AdminSidebar';
import { AdminTopBar } from '@/components/admin/AdminTopBar';
import { AdminAccessDenied, AdminBreadcrumb } from '@/components/admin/AdminUi';
import {
  ADMIN_NAV_ITEMS,
  type AdminBrandRow,
  type AdminCategoryRow,
  type AdminTab,
  type EditorSection,
} from '@/components/admin/types';
import { useAuth } from '@/context/AuthContext';
import { useCatalogue } from '@/context/CatalogueContext';
import { useToast } from '@/context/ToastContext';
import { apiFetch } from '@/lib/api';
import {
  fetchAdminProductCached,
  fetchAdminTaxonomyCached,
  fetchAdminTopBarMetaCached,
  getCachedAdminProduct,
  getCachedAdminTaxonomy,
  getCachedAdminTopBarMeta,
  invalidateAdminProductCache,
} from '@/lib/adminCache';
import { usePageMeta } from '@/lib/usePageMeta';

interface VariantDraft {
  id?: number;
  sku: string;
  variantName: string;
  attrRows: Array<{ key: string; value: string }>;
  unitPrice: string;
  availabilityStatus: 'in_stock' | 'made_to_order' | 'enquire' | 'out_of_stock';
  stockQuantity: string;
  isDefault: boolean;
  isActive: boolean;
}

interface ProductFormState {
  id?: number;
  name: string;
  slug: string;
  sku: string;
  modelNumber: string;
  categoryId: number;
  brandId: number;
  shortDescription: string;
  description: string;
  useCasesText: string;
  availabilityStatus: 'in_stock' | 'made_to_order' | 'enquire' | 'out_of_stock';
  unitPrice: string;
  warrantyDetails: string;
  serviceDetails: string;
  isFeatured: boolean;
  isActive: boolean;
  metaTitle: string;
  metaDescription: string;
  faqItems: Array<{ question: string; answer: string }>;
  geoSummary: string;
  geoRegions: string;
  geoKeyFacts: string[];
  images: Array<{ url: string; alt: string; isPrimary: boolean }>;
  specifications: Array<{ group: string; key: string; value: string }>;
  variants: VariantDraft[];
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

const VALID_SECTIONS: ReadonlySet<EditorSection> = new Set([
  'basic',
  'variants',
  'images',
  'specs',
  'seo',
]);

function mapAdminProductToForm(product: any): ProductFormState {
  return {
    id: product.id,
    name: product.name || '',
    slug: product.slug || '',
    sku: product.sku || '',
    modelNumber: product.modelNumber || '',
    categoryId: Number(product.categoryId) || 1,
    brandId: Number(product.brandId) || 1,
    shortDescription: product.shortDescription || '',
    description: product.description || '',
    useCasesText: Array.isArray(product.useCases) ? product.useCases.join(', ') : '',
    availabilityStatus: product.availabilityStatus || 'in_stock',
    unitPrice: product.unitPrice != null ? String(product.unitPrice) : '',
    warrantyDetails: product.warrantyDetails || '',
    serviceDetails: product.serviceDetails || '',
    isFeatured: Boolean(product.isFeatured),
    isActive: product.isActive !== false,
    metaTitle: product.metaTitle || '',
    metaDescription: product.metaDescription || '',
    faqItems: Array.isArray(product.faqItems) ? product.faqItems : [],
    geoSummary: product.geoSummary || '',
    geoRegions: product.geoRegions || '',
    geoKeyFacts: Array.isArray(product.geoKeyFacts) ? product.geoKeyFacts : [],
    images:
      Array.isArray(product.images) && product.images.length > 0
        ? product.images.map((img: any) => ({
            url: img.url || '',
            alt: img.alt || '',
            isPrimary: Boolean(img.isPrimary),
          }))
        : [{ url: '', alt: '', isPrimary: true }],
    specifications: Array.isArray(product.specifications)
      ? product.specifications.map((sp: any) => ({
          group: sp.group || 'General',
          key: sp.key || '',
          value: sp.value || '',
        }))
      : [],
    variants: Array.isArray(product.variants)
      ? product.variants.map((v: any) => ({
          id: v.id,
          sku: v.sku || '',
          variantName: v.variantName || '',
          attrRows: Object.entries(v.attributes || {}).map(([key, value]) => ({
            key,
            value: String(value),
          })),
          unitPrice: v.unitPrice != null ? String(v.unitPrice) : '',
          availabilityStatus: v.availabilityStatus || 'in_stock',
          stockQuantity: v.stockQuantity != null ? String(v.stockQuantity) : '',
          isDefault: Boolean(v.isDefault),
          isActive: v.isActive !== false,
        }))
      : [],
  };
}

function createEmptyProductForm(defaultCatId: number, defaultBrandId: number): ProductFormState {
  return {
    name: '',
    slug: '',
    sku: '',
    modelNumber: '',
    categoryId: defaultCatId,
    brandId: defaultBrandId,
    shortDescription: '',
    description: '',
    useCasesText: '',
    availabilityStatus: 'in_stock',
    unitPrice: '',
    warrantyDetails: '',
    serviceDetails: '',
    isFeatured: false,
    isActive: true,
    metaTitle: '',
    metaDescription: '',
    faqItems: [],
    geoSummary: '',
    geoRegions: '',
    geoKeyFacts: [],
    images: [{ url: '/images/cat-domestic.webp', alt: '', isPrimary: true }],
    specifications: [],
    variants: [],
  };
}

export function AdminProductEditPage() {
  const { productId } = useParams<{ productId?: string }>();
  const isNewMode = !productId || productId === 'new';
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { user, isAdmin, loading: authLoading, signOut } = useAuth();
  const {
    categories: catalogueCategories,
    brands: catalogueBrands,
    invalidateCache: invalidateStorefrontCache,
  } = useCatalogue();
  const { showToast } = useToast();

  const fromParam = searchParams.get('from');
  const sectionParam = searchParams.get('section') as EditorSection | null;
  const initialSection: EditorSection =
    sectionParam && VALID_SECTIONS.has(sectionParam) ? sectionParam : 'basic';

  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [activeSection, setActiveSection] = useState<EditorSection>(initialSection);

  const cachedTaxonomy = getCachedAdminTaxonomy();
  const numericEditId = !isNewMode ? Number(productId) : 0;
  const cachedProduct =
    !isNewMode && Number.isInteger(numericEditId) && numericEditId > 0
      ? getCachedAdminProduct(numericEditId)
      : null;

  const [categories, setCategories] = useState<AdminCategoryRow[]>(
    () => cachedTaxonomy?.categories || []
  );
  const [brands, setBrands] = useState<AdminBrandRow[]>(() => cachedTaxonomy?.brands || []);
  const [topBarMeta, setTopBarMeta] = useState<TopBarOverviewMeta>(
    () =>
      getCachedAdminTopBarMeta() || {
        newEnquiriesCount: 0,
        pendingOrdersCount: 0,
        recentEnquiries: [],
        recentOrders: [],
      }
  );

  const initialForm = useMemo(() => {
    if (isNewMode) {
      if (!cachedTaxonomy) return null;
      return createEmptyProductForm(
        cachedTaxonomy.categories[0]?.id || 1,
        cachedTaxonomy.brands[0]?.id || 1
      );
    }
    return cachedProduct ? mapAdminProductToForm(cachedProduct) : null;
  }, [isNewMode, cachedProduct, cachedTaxonomy]);

  const [form, setForm] = useState<ProductFormState | null>(initialForm);
  const initialSnapshotRef = useRef<string>(initialForm ? JSON.stringify(initialForm) : '');
  const [loading, setLoading] = useState(!initialForm);
  const [notFound, setNotFound] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [categoryProducts, setCategoryProducts] = useState<Array<{ id: number; name: string }>>([]);
  const [loadingCategoryProducts, setLoadingCategoryProducts] = useState(false);

  const selectedCategoryId = form?.categoryId || 0;
  const currentEditingId = form?.id || 0;

  useEffect(() => {
    if (!isAdmin || !selectedCategoryId) {
      setCategoryProducts([]);
      setLoadingCategoryProducts(false);
      return;
    }
    let active = true;
    const controller = new AbortController();
    setLoadingCategoryProducts(true);
    apiFetch(
      `/api/admin/products?categoryId=${encodeURIComponent(String(selectedCategoryId))}&limit=200&status=all`,
      { cache: 'no-store', signal: controller.signal }
    )
      .then(async (res) => {
        if (!res.ok) return;
        const data = await res.json();
        if (!active) return;
        const seen = new Set<string>();
        const list: Array<{ id: number; name: string }> = [];
        for (const row of Array.isArray(data.items) ? data.items : []) {
          const rowId = Number(row.id);
          const rowName = String(row.name || '').trim();
          if (!rowName || (currentEditingId && rowId === currentEditingId)) continue;
          const key = rowName.toLowerCase();
          if (seen.has(key)) continue;
          seen.add(key);
          list.push({ id: rowId, name: rowName });
        }
        list.sort((a, b) => a.name.localeCompare(b.name));
        setCategoryProducts(list);
      })
      .catch(() => {
        if (active) setCategoryProducts([]);
      })
      .finally(() => {
        if (active) setLoadingCategoryProducts(false);
      });
    return () => {
      active = false;
      controller.abort();
    };
  }, [isAdmin, selectedCategoryId, currentEditingId]);

  usePageMeta(
    isNewMode
      ? 'Create Product — Admin'
      : form?.name
        ? `Edit ${form.name} — Admin`
        : 'Edit Product — Admin',
    'Configure Auro Water product details, variants, images, technical specifications, and SEO metadata.',
    isNewMode ? '/admin/products/new' : `/admin/products/${productId}/edit`,
    { noIndex: true }
  );

  // Sync active tab if ?section changes
  useEffect(() => {
    if (sectionParam && VALID_SECTIONS.has(sectionParam)) {
      setActiveSection(sectionParam);
    }
  }, [sectionParam]);

  const isDirty = useMemo(() => {
    if (!form || !initialSnapshotRef.current) return false;
    return JSON.stringify(form) !== initialSnapshotRef.current;
  }, [form]);

  // Warn before browser refresh / tab close when there are unsaved changes
  useEffect(() => {
    if (!isDirty) return;
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isDirty]);

  const confirmLeaveIfDirty = useCallback(() => {
    if (!isDirty) return true;
    return window.confirm('You have unsaved changes. Leave this page without saving?');
  }, [isDirty]);

  const safeNavigate = useCallback(
    (to: string) => {
      if (!confirmLeaveIfDirty()) return;
      navigate(to);
    },
    [confirmLeaveIfDirty, navigate]
  );

  const loadData = useCallback(async () => {
    const hasInitialForm = Boolean(
      isNewMode
        ? getCachedAdminTaxonomy()
        : Number.isInteger(Number(productId)) &&
          Number(productId) > 0 &&
          getCachedAdminProduct(Number(productId))
    );
    if (!hasInitialForm) {
      setLoading(true);
    }
    setNotFound(false);
    setLoadError(null);
    setSaveFeedback(null);

    try {
      const [taxonomy, topMeta] = await Promise.all([
        fetchAdminTaxonomyCached(),
        fetchAdminTopBarMetaCached(),
      ]);

      setCategories(taxonomy.categories);
      setBrands(taxonomy.brands);
      if (topMeta) setTopBarMeta(topMeta);

      if (isNewMode) {
        if (!initialSnapshotRef.current) {
          const fresh = createEmptyProductForm(
            taxonomy.categories[0]?.id || 1,
            taxonomy.brands[0]?.id || 1
          );
          initialSnapshotRef.current = JSON.stringify(fresh);
          setForm(fresh);
        }
        return;
      }

      const numericId = Number(productId);
      if (!Number.isInteger(numericId) || numericId <= 0) {
        setNotFound(true);
        setLoadError('Invalid product ID.');
        setForm(null);
        return;
      }

      const { product: fetchedProduct, status, error: errMsg } = await fetchAdminProductCached(
        numericId
      );
      if (status === 404) {
        setNotFound(true);
        setLoadError(errMsg || 'Product not found.');
        setForm(null);
        return;
      }
      if (!fetchedProduct) {
        setLoadError(errMsg || 'Could not load product details.');
        setForm(null);
        return;
      }

      const mapped = mapAdminProductToForm(fetchedProduct);
      if (!initialSnapshotRef.current) {
        initialSnapshotRef.current = JSON.stringify(mapped);
        setForm(mapped);
      }
    } catch {
      setLoadError('Network error while loading product editor.');
      setForm(null);
    } finally {
      setLoading(false);
    }
  }, [isNewMode, productId]);

  useEffect(() => {
    if (!authLoading && isAdmin) {
      void loadData();
    } else if (!authLoading && !isAdmin) {
      setLoading(false);
    }
  }, [authLoading, isAdmin, loadData]);

  function handleSelectTab(tab: AdminTab) {
    const target = ADMIN_NAV_ITEMS.find((item) => item.id === tab);
    safeNavigate(target ? target.path : '/admin');
  }

  function handleSearchProducts(q: string) {
    const trimmed = q.trim();
    safeNavigate(
      trimmed ? `/admin/products?q=${encodeURIComponent(trimmed)}` : '/admin/products'
    );
  }

  function handleSectionSwitch(next: EditorSection) {
    setActiveSection(next);
    const nextParams = new URLSearchParams(searchParams);
    if (next === 'basic') {
      nextParams.delete('section');
    } else {
      nextParams.set('section', next);
    }
    setSearchParams(nextParams, { replace: true });
  }

  function validateForm(current: ProductFormState): Record<string, string> {
    const errors: Record<string, string> = {};
    if (current.name.trim().length < 2) {
      errors.name = 'Product name must be at least 2 characters.';
    }
    if (!current.categoryId || current.categoryId <= 0) {
      errors.categoryId = 'Please select a category.';
    }
    if (!current.brandId || current.brandId <= 0) {
      errors.brandId = 'Please select a brand.';
    }
    if (current.unitPrice.trim() !== '') {
      const parsed = Number(current.unitPrice);
      if (!Number.isFinite(parsed) || parsed < 0) {
        errors.unitPrice = 'Enter a valid non-negative price.';
      }
    }
    return errors;
  }

  async function handleSave(e?: React.FormEvent) {
    if (e) e.preventDefault();
    if (!form) return;

    const errors = validateForm(form);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setActiveSection('basic');
      setSaveFeedback({
        type: 'err',
        text: 'Please fix the highlighted required fields before saving.',
      });
      return;
    }

    setFieldErrors({});
    setSaveFeedback(null);
    setSaving(true);

    try {
      const payload = {
        name: form.name.trim(),
        slug: form.slug.trim(),
        sku: form.sku.trim() || null,
        modelNumber: form.modelNumber.trim() || null,
        categoryId: Number(form.categoryId),
        brandId: Number(form.brandId),
        shortDescription: form.shortDescription.trim() || null,
        description: form.description.trim() || null,
        useCases: form.useCasesText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        availabilityStatus: form.availabilityStatus,
        unitPrice: form.unitPrice.trim() !== '' ? Number(form.unitPrice) : null,
        warrantyDetails: form.warrantyDetails.trim() || null,
        serviceDetails: form.serviceDetails.trim() || null,
        isFeatured: form.isFeatured,
        isActive: form.isActive,
        metaTitle: form.metaTitle.trim() || null,
        metaDescription: form.metaDescription.trim() || null,
        faqItems: form.faqItems.filter((f) => f.question.trim() && f.answer.trim()),
        geoSummary: form.geoSummary.trim() || null,
        geoRegions: form.geoRegions.trim() || null,
        geoKeyFacts: form.geoKeyFacts.map((f) => f.trim()).filter(Boolean),
        images: form.images.filter((img) => img.url.trim()),
        specifications: form.specifications.filter((sp) => sp.key.trim() && sp.value.trim()),
        variants: form.variants.map((v, idx) => {
          const attributes: Record<string, string> = {};
          for (const row of v.attrRows) {
            if (row.key.trim() && row.value.trim()) {
              attributes[row.key.trim()] = row.value.trim();
            }
          }
          return {
            id: v.id,
            sku: v.sku.trim() || null,
            variantName: v.variantName.trim() || null,
            attributes,
            unitPrice: v.unitPrice.trim() !== '' ? Number(v.unitPrice) : null,
            availabilityStatus: v.availabilityStatus,
            stockQuantity: v.stockQuantity.trim() !== '' ? Number(v.stockQuantity) : null,
            isDefault: v.isDefault,
            isActive: v.isActive,
            displayOrder: idx,
          };
        }),
      };

      const url = form.id ? `/api/admin/products/${form.id}` : '/api/admin/products';
      const method = form.id ? 'PATCH' : 'POST';

      const res = await apiFetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        const msg = data.error || 'Could not save product changes.';
        setSaveFeedback({ type: 'err', text: msg });
        showToast({ tone: 'error', title: 'Save failed', description: msg });
        return;
      }

      invalidateStorefrontCache();
      if (form.id) {
        invalidateAdminProductCache(form.id);
      }

      const nextSlug = data.slug || form.slug;
      const savedId = data.id || form.id;
      const updatedForm: ProductFormState = {
        ...form,
        id: savedId,
        slug: nextSlug,
      };
      initialSnapshotRef.current = JSON.stringify(updatedForm);
      setForm(updatedForm);

      const okMsg = data.message || 'Product changes saved successfully.';
      setSaveFeedback({ type: 'ok', text: okMsg });
      showToast({
        tone: 'success',
        title: form.id ? 'Product updated' : 'Product created',
        description: updatedForm.name,
      });

      if (isNewMode && savedId) {
        navigate(`/admin/products/${savedId}/edit`, { replace: true });
      }
    } catch {
      const msg = 'Network error while saving product.';
      setSaveFeedback({ type: 'err', text: msg });
      showToast({ tone: 'error', title: 'Network error', description: msg });
    } finally {
      setSaving(false);
    }
  }

  const cancelTarget =
    !isNewMode && fromParam === 'detail' && productId
      ? `/admin/products/${productId}`
      : '/admin/products';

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
        redirectPath={isNewMode ? '/admin/products/new' : `/admin/products/${productId}/edit`}
        description="Please sign in with an administrator account to edit products."
      />
    );
  }

  const topBarUser = { fullName: user.fullName, email: user.email };

  const tabs: Array<{ id: EditorSection; label: string }> = [
    { id: 'basic', label: 'General Details' },
    { id: 'variants', label: `Variants (${form?.variants.length ?? 0})` },
    { id: 'images', label: `Images (${form?.images.length ?? 0})` },
    { id: 'specs', label: `Specs (${form?.specifications.length ?? 0})` },
    { id: 'seo', label: 'SEO, AEO & GEO' },
  ];

  const parsedPricePreview =
    form && form.unitPrice.trim() !== '' && Number.isFinite(Number(form.unitPrice))
      ? Number(form.unitPrice)
      : null;

  return (
    <div className="admin-shell flex min-h-screen bg-[#F5F8FC] text-[#0B1F33]">
      <AdminSidebar
        activeTab="products"
        onSelectTab={handleSelectTab}
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <AdminTopBar
          activeTab="products"
          onSelectTab={handleSelectTab}
          onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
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
          onSignOut={() => {
            if (!confirmLeaveIfDirty()) return;
            void signOut().then(() => navigate('/'));
          }}
        />

        <main
          id="admin-main-content"
          className="mx-auto w-full max-w-[1360px] flex-1 px-4 pt-5 pb-24 sm:px-6 sm:pb-12 lg:px-8"
        >
          <AdminBreadcrumb
            items={[
              { label: 'Admin', onClick: () => safeNavigate('/admin') },
              { label: 'Products', onClick: () => safeNavigate('/admin/products') },
              { label: isNewMode ? 'Create Product' : 'Edit Product' },
            ]}
          />

          {/* Back link */}
          <div className="mt-2">
            <button
              type="button"
              onClick={() => safeNavigate('/admin/products')}
              className="inline-flex items-center gap-1.5 rounded-lg py-1 text-xs font-semibold text-[#0878D1] transition-colors hover:text-[#0663AE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0878D1] sm:text-sm"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Products</span>
            </button>
          </div>

          {loading ? (
            <div className="mt-6 rounded-2xl border border-slate-200/80 bg-white p-10 shadow-xs">
              <BrandLoader label="Loading product editor..." />
            </div>
          ) : notFound || loadError || !form ? (
            <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-xs sm:p-12">
              {notFound ? (
                <Package className="mx-auto h-11 w-11 text-slate-300" aria-hidden="true" />
              ) : (
                <AlertCircle className="mx-auto h-11 w-11 text-[#FF4208]" aria-hidden="true" />
              )}
              <h1 className="mt-4 font-display text-xl font-bold text-[#0B1F33]">
                {notFound ? 'Product not found' : 'Unable to load product'}
              </h1>
              <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-600">
                {loadError || 'The requested product record could not be loaded.'}
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Link
                  to="/admin/products"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#0878D1] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#0663AE]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Back to Products</span>
                </Link>
                {!notFound && (
                  <button
                    type="button"
                    onClick={() => void loadData()}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-[#0B1F33] hover:border-[#0878D1] hover:text-[#0878D1]"
                  >
                    <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Retry</span>
                  </button>
                )}
              </div>
            </section>
          ) : (
            <form onSubmit={handleSave} noValidate className="mt-3 space-y-6">
              {/* Page Title & Actions Bar */}
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h1 className="font-display text-2xl font-bold tracking-tight text-[#0B1F33] sm:text-3xl">
                      {isNewMode ? 'Create Product' : 'Edit Product'}
                    </h1>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-0.5 text-xs font-semibold ${
                        form.isActive
                          ? 'bg-[#ECFDF5] text-[#047857]'
                          : 'bg-slate-200/80 text-slate-700'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`h-1.5 w-1.5 rounded-full ${
                          form.isActive ? 'bg-[#059669]' : 'bg-slate-500'
                        }`}
                      />
                      <span>{form.isActive ? 'Active' : 'Archived'}</span>
                    </span>
                    {isDirty && (
                      <span className="inline-flex items-center rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800 ring-1 ring-amber-200">
                        Unsaved changes
                      </span>
                    )}
                  </div>

                  {!isNewMode && form.name && (
                    <p className="mt-1 truncate font-display text-base font-bold text-[#0B1F33] sm:text-lg">
                      {form.name}
                    </p>
                  )}
                  <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
                    Configure catalogue details, variants, images, technical specifications, and SEO metadata.
                  </p>
                </div>

                {/* Desktop & Tablet Header Action Buttons */}
                <div className="flex shrink-0 flex-wrap items-center gap-2.5">
                  {!isNewMode && form.slug && (
                    <Link
                      to={`/products/${form.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hidden items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 transition-colors hover:border-[#0878D1] hover:text-[#0878D1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0878D1] md:inline-flex"
                    >
                      <span>Storefront</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  )}

                  <button
                    type="button"
                    onClick={() => safeNavigate(cancelTarget)}
                    className="inline-flex min-h-[40px] items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-[#0B1F33] shadow-xs transition-colors hover:border-slate-300 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0878D1]"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-xl bg-[#0878D1] px-5 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#0663AE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0878D1] focus-visible:ring-offset-2 disabled:opacity-60"
                  >
                    {saving ? (
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <Save className="h-4 w-4" aria-hidden="true" />
                    )}
                    <span>{saving ? 'Saving...' : 'Save Changes'}</span>
                  </button>
                </div>
              </div>

              {/* Save Status Alert */}
              {saveFeedback && (
                <div
                  role={saveFeedback.type === 'err' ? 'alert' : 'status'}
                  className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-sm ${
                    saveFeedback.type === 'ok'
                      ? 'border-[#059669]/30 bg-[#ECFDF5] text-[#047857]'
                      : 'border-[#FF4208]/30 bg-orange-50 text-[#C93000]'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    {saveFeedback.type === 'ok' ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                    ) : (
                      <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    )}
                    <span className="font-medium">{saveFeedback.text}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSaveFeedback(null)}
                    className="text-xs font-semibold underline"
                  >
                    Dismiss
                  </button>
                </div>
              )}

              {/* Section Tabs */}
              <div
                role="tablist"
                aria-label="Product editor sections"
                className="no-scrollbar -mx-4 flex items-center gap-2 overflow-x-auto border-b border-slate-200/90 px-4 pb-3 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0"
              >
                {tabs.map((t) => {
                  const active = activeSection === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => handleSectionSwitch(t.id)}
                      className={`inline-flex shrink-0 items-center rounded-xl px-4 py-2 text-xs font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0878D1] sm:text-sm ${
                        active
                          ? 'bg-[#0878D1] text-white shadow-xs'
                          : 'border border-slate-200 bg-white text-slate-700 hover:border-[#0878D1]/40 hover:text-[#0878D1]'
                      }`}
                    >
                      {t.label}
                    </button>
                  );
                })}
              </div>

              {/* TAB 1: GENERAL DETAILS */}
              {activeSection === 'basic' && (
                <div className="space-y-6">
                  {/* Primary Product Information Panel */}
                  <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-7">
                    <div className="grid gap-5 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="pe-category"
                          className="block text-xs font-bold text-[#0B1F33] sm:text-sm"
                        >
                          Category <span className="text-[#FF4208]">*</span>
                        </label>
                        <select
                          id="pe-category"
                          value={form.categoryId}
                          onChange={(e) =>
                            setForm({ ...form, categoryId: Number(e.target.value) })
                          }
                          className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0B1F33] focus:border-[#0878D1] focus:outline-none focus:ring-2 focus:ring-[#0878D1]/20"
                        >
                          {categories.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.name}
                            </option>
                          ))}
                        </select>
                        <p className="mt-1 text-xs text-slate-500">
                          Product category for grouping and storefront navigation.
                        </p>
                      </div>

                      <div>
                        <label
                          htmlFor="pe-brand"
                          className="block text-xs font-bold text-[#0B1F33] sm:text-sm"
                        >
                          Brand <span className="text-[#FF4208]">*</span>
                        </label>
                        <select
                          id="pe-brand"
                          value={form.brandId}
                          onChange={(e) =>
                            setForm({ ...form, brandId: Number(e.target.value) })
                          }
                          className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0B1F33] focus:border-[#0878D1] focus:outline-none focus:ring-2 focus:ring-[#0878D1]/20"
                        >
                          {brands.map((b) => (
                            <option key={b.id} value={b.id}>
                              {b.name}
                            </option>
                          ))}
                        </select>
                        <p className="mt-1 text-xs text-slate-500">
                          Product brand or manufacturer.
                        </p>
                      </div>

                      <div>
                        <label
                          htmlFor="pe-name-select"
                          className="block text-xs font-bold text-[#0B1F33] sm:text-sm"
                        >
                          Product Name <span className="text-[#FF4208]">*</span>
                        </label>
                        <select
                          id="pe-name-select"
                          aria-label="Select existing product name from selected category"
                          value={
                            categoryProducts.some((p) => p.name === form.name) ? form.name : ''
                          }
                          disabled={loadingCategoryProducts || categoryProducts.length === 0}
                          onChange={(e) => {
                            const selectedName = e.target.value;
                            if (!selectedName) return;
                            setForm({ ...form, name: selectedName });
                            if (fieldErrors.name) {
                              setFieldErrors((prev) => ({ ...prev, name: '' }));
                            }
                          }}
                          className="mt-1.5 w-full rounded-xl border border-slate-300 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#0B1F33] focus:border-[#0878D1] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0878D1]/20 disabled:cursor-not-allowed disabled:text-slate-400"
                        >
                          <option value="">
                            {loadingCategoryProducts
                              ? 'Loading products for this category...'
                              : categoryProducts.length === 0
                                ? 'No existing products in this category'
                                : `Choose from ${categoryProducts.length} existing ${categoryProducts.length === 1 ? 'product' : 'products'} (optional)`}
                          </option>
                          {categoryProducts.map((p) => (
                            <option key={p.id} value={p.name}>
                              {p.name}
                            </option>
                          ))}
                        </select>
                        <input
                          id="pe-name"
                          type="text"
                          required
                          value={form.name}
                          placeholder="Or type a custom product name..."
                          onChange={(e) => {
                            setForm({ ...form, name: e.target.value });
                            if (fieldErrors.name) {
                              setFieldErrors((prev) => ({ ...prev, name: '' }));
                            }
                          }}
                          aria-invalid={Boolean(fieldErrors.name)}
                          className={`mt-2 w-full rounded-xl border px-3.5 py-2.5 text-sm text-[#0B1F33] transition-colors focus:outline-none focus:ring-2 ${
                            fieldErrors.name
                              ? 'border-[#FF4208] focus:border-[#FF4208] focus:ring-[#FF4208]/20'
                              : 'border-slate-300 focus:border-[#0878D1] focus:ring-[#0878D1]/20'
                          }`}
                        />
                        {fieldErrors.name ? (
                          <p role="alert" className="mt-1 text-xs font-medium text-[#C93000]">
                            {fieldErrors.name}
                          </p>
                        ) : (
                          <p className="mt-1 text-xs text-slate-500">
                            Pick an existing product from the selected category above, or enter a new name.
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="pe-slug"
                          className="block text-xs font-bold text-[#0B1F33] sm:text-sm"
                        >
                          URL Slug (auto if blank)
                        </label>
                        <input
                          id="pe-slug"
                          type="text"
                          value={form.slug}
                          onChange={(e) => setForm({ ...form, slug: e.target.value })}
                          placeholder="e.g. legend-ro-uv-purifier"
                          className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-mono text-sm text-[#0B1F33] focus:border-[#0878D1] focus:outline-none focus:ring-2 focus:ring-[#0878D1]/20"
                        />
                        <p className="mt-1 text-xs text-slate-500">
                          URL-friendly version of the product name (e.g., product-name).
                        </p>
                      </div>

                      <div>
                        <label
                          htmlFor="pe-sku"
                          className="block text-xs font-bold text-[#0B1F33] sm:text-sm"
                        >
                          Base SKU
                        </label>
                        <input
                          id="pe-sku"
                          type="text"
                          value={form.sku}
                          onChange={(e) => setForm({ ...form, sku: e.target.value })}
                          className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-mono text-sm text-[#0B1F33] focus:border-[#0878D1] focus:outline-none focus:ring-2 focus:ring-[#0878D1]/20"
                        />
                        <p className="mt-1 text-xs text-slate-500">
                          Primary SKU for this product (unique within your catalogue).
                        </p>
                      </div>

                      <div>
                        <label
                          htmlFor="pe-model"
                          className="block text-xs font-bold text-[#0B1F33] sm:text-sm"
                        >
                          Model Number
                        </label>
                        <input
                          id="pe-model"
                          type="text"
                          value={form.modelNumber}
                          onChange={(e) => setForm({ ...form, modelNumber: e.target.value })}
                          className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0B1F33] focus:border-[#0878D1] focus:outline-none focus:ring-2 focus:ring-[#0878D1]/20"
                        />
                        <p className="mt-1 text-xs text-slate-500">
                          Model number or product code (if applicable).
                        </p>
                      </div>

                      <div>
                        <label
                          htmlFor="pe-price"
                          className="block text-xs font-bold text-[#0B1F33] sm:text-sm"
                        >
                          Base Unit Price (₹)
                        </label>
                        <div className="relative mt-1.5">
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-500"
                          >
                            ₹
                          </span>
                          <input
                            id="pe-price"
                            type="number"
                            step="0.01"
                            min="0"
                            value={form.unitPrice}
                            onChange={(e) => {
                              setForm({ ...form, unitPrice: e.target.value });
                              if (fieldErrors.unitPrice) {
                                setFieldErrors((prev) => ({ ...prev, unitPrice: '' }));
                              }
                            }}
                            placeholder="Leave blank if priced on enquiry or by variant"
                            aria-invalid={Boolean(fieldErrors.unitPrice)}
                            className={`w-full rounded-xl border py-2.5 pl-8 pr-3.5 text-sm text-[#0B1F33] focus:outline-none focus:ring-2 ${
                              fieldErrors.unitPrice
                                ? 'border-[#FF4208] focus:border-[#FF4208] focus:ring-[#FF4208]/20'
                                : 'border-slate-300 focus:border-[#0878D1] focus:ring-[#0878D1]/20'
                            }`}
                          />
                        </div>
                        {fieldErrors.unitPrice ? (
                          <p role="alert" className="mt-1 text-xs font-medium text-[#C93000]">
                            {fieldErrors.unitPrice}
                          </p>
                        ) : (
                          <p className="mt-1 text-xs text-slate-500">
                            {parsedPricePreview != null
                              ? `Displays as ₹${parsedPricePreview.toLocaleString('en-IN')} on the storefront.`
                              : 'Base selling price for the product.'}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="pe-availability"
                          className="block text-xs font-bold text-[#0B1F33] sm:text-sm"
                        >
                          Availability Status
                        </label>
                        <select
                          id="pe-availability"
                          value={form.availabilityStatus}
                          onChange={(e) =>
                            setForm({
                              ...form,
                              availabilityStatus: e.target
                                .value as ProductFormState['availabilityStatus'],
                            })
                          }
                          className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0B1F33] focus:border-[#0878D1] focus:outline-none focus:ring-2 focus:ring-[#0878D1]/20"
                        >
                          <option value="in_stock">Available (In Stock)</option>
                          <option value="made_to_order">Made to Order</option>
                          <option value="enquire">Confirm on Enquiry</option>
                          <option value="out_of_stock">Currently Unavailable</option>
                        </select>
                        <p className="mt-1 text-xs text-slate-500">
                          Current availability shown to customers.
                        </p>
                      </div>
                    </div>

                    {/* Full-width Descriptions */}
                    <div className="mt-6 space-y-5 border-t border-slate-100 pt-6">
                      <div>
                        <label
                          htmlFor="pe-short-desc"
                          className="block text-xs font-bold text-[#0B1F33] sm:text-sm"
                        >
                          Short Description
                        </label>
                        <input
                          id="pe-short-desc"
                          type="text"
                          value={form.shortDescription}
                          onChange={(e) =>
                            setForm({ ...form, shortDescription: e.target.value })
                          }
                          className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0B1F33] focus:border-[#0878D1] focus:outline-none focus:ring-2 focus:ring-[#0878D1]/20"
                        />
                        <p className="mt-1 text-xs text-slate-500">
                          A brief summary shown in product listings and search previews.
                        </p>
                      </div>

                      <div>
                        <label
                          htmlFor="pe-full-desc"
                          className="block text-xs font-bold text-[#0B1F33] sm:text-sm"
                        >
                          Full Description
                        </label>
                        <textarea
                          id="pe-full-desc"
                          rows={4}
                          value={form.description}
                          onChange={(e) => setForm({ ...form, description: e.target.value })}
                          className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm leading-relaxed text-[#0B1F33] focus:border-[#0878D1] focus:outline-none focus:ring-2 focus:ring-[#0878D1]/20"
                        />
                        <p className="mt-1 text-xs text-slate-500">
                          Detailed product description shown on the product detail page.
                        </p>
                      </div>
                    </div>
                  </section>

                  {/* Additional Details & Visibility Panel */}
                  <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-7">
                    <h2 className="font-display text-base font-bold text-[#0B1F33]">
                      Applications, Warranty &amp; Visibility
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Configure use cases, support details, and storefront visibility toggles.
                    </p>

                    <div className="mt-5 space-y-5">
                      <div>
                        <label
                          htmlFor="pe-use-cases"
                          className="block text-xs font-bold text-[#0B1F33] sm:text-sm"
                        >
                          Use Cases (comma-separated)
                        </label>
                        <input
                          id="pe-use-cases"
                          type="text"
                          value={form.useCasesText}
                          onChange={(e) => setForm({ ...form, useCasesText: e.target.value })}
                          placeholder="Home Kitchens, Offices, Schools"
                          className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0B1F33] focus:border-[#0878D1] focus:outline-none focus:ring-2 focus:ring-[#0878D1]/20"
                        />
                      </div>

                      <div className="grid gap-5 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor="pe-warranty"
                            className="block text-xs font-bold text-[#0B1F33] sm:text-sm"
                          >
                            Warranty Details
                          </label>
                          <input
                            id="pe-warranty"
                            type="text"
                            value={form.warrantyDetails}
                            onChange={(e) =>
                              setForm({ ...form, warrantyDetails: e.target.value })
                            }
                            className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0B1F33] focus:border-[#0878D1] focus:outline-none focus:ring-2 focus:ring-[#0878D1]/20"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="pe-service"
                            className="block text-xs font-bold text-[#0B1F33] sm:text-sm"
                          >
                            Service &amp; Installation Details
                          </label>
                          <input
                            id="pe-service"
                            type="text"
                            value={form.serviceDetails}
                            onChange={(e) =>
                              setForm({ ...form, serviceDetails: e.target.value })
                            }
                            className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0B1F33] focus:border-[#0878D1] focus:outline-none focus:ring-2 focus:ring-[#0878D1]/20"
                          />
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-6 border-t border-slate-100 pt-4">
                        <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm font-semibold text-[#0B1F33]">
                          <input
                            type="checkbox"
                            checked={form.isActive}
                            onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                            className="h-4 w-4 rounded border-slate-300 text-[#0878D1] focus:ring-2 focus:ring-[#0878D1]/30"
                          />
                          <span>Active on Storefront</span>
                        </label>
                        <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm font-semibold text-[#0B1F33]">
                          <input
                            type="checkbox"
                            checked={form.isFeatured}
                            onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                            className="h-4 w-4 rounded border-slate-300 text-[#0878D1] focus:ring-2 focus:ring-[#0878D1]/30"
                          />
                          <span>Featured Product</span>
                        </label>
                      </div>
                    </div>
                  </section>
                </div>
              )}

              {/* TAB 2: VARIANTS */}
              {activeSection === 'variants' && (
                <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-7">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                    <div>
                      <h2 className="flex items-center gap-2 font-display text-base font-bold text-[#0B1F33]">
                        <Layers className="h-4 w-4 text-[#0878D1]" aria-hidden="true" />
                        <span>Product Variants ({form.variants.length})</span>
                      </h2>
                      <p className="mt-0.5 text-xs text-slate-500">
                        Add configurations (e.g. Tank Type: LLDPE vs SS 304, Capacity: 25 LPH vs 50 LPH) with individual SKUs and ₹ prices.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setForm({
                          ...form,
                          variants: [
                            ...form.variants,
                            {
                              sku: '',
                              variantName: '',
                              attrRows: [{ key: 'Variant', value: '' }],
                              unitPrice: form.unitPrice || '',
                              availabilityStatus: 'in_stock',
                              stockQuantity: '',
                              isDefault: form.variants.length === 0,
                              isActive: true,
                            },
                          ],
                        })
                      }
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#0878D1] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#0663AE]"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Add Variant</span>
                    </button>
                  </div>

                  <div className="mt-5 space-y-4">
                    {form.variants.length === 0 ? (
                      <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/50 p-10 text-center text-sm text-slate-500">
                        No variants configured. This product will use its base SKU and price.
                      </div>
                    ) : (
                      form.variants.map((v, vIdx) => (
                        <div
                          key={vIdx}
                          className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50/60 p-4 sm:p-5"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs font-bold uppercase tracking-wider text-[#0B1F33]">
                              Variant #{vIdx + 1}
                            </span>
                            <div className="flex items-center gap-4">
                              <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-slate-700">
                                <input
                                  type="radio"
                                  name="defaultVariant"
                                  checked={v.isDefault}
                                  onChange={() =>
                                    setForm({
                                      ...form,
                                      variants: form.variants.map((item, idx) => ({
                                        ...item,
                                        isDefault: idx === vIdx,
                                      })),
                                    })
                                  }
                                />
                                Default
                              </label>
                              <button
                                type="button"
                                onClick={() =>
                                  setForm({
                                    ...form,
                                    variants: form.variants.filter((_, idx) => idx !== vIdx),
                                  })
                                }
                                className="inline-flex items-center gap-1 text-xs font-semibold text-[#FF4208] hover:underline"
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Remove</span>
                              </button>
                            </div>
                          </div>

                          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                            <div>
                              <label className="block text-[11px] font-semibold text-slate-600">
                                Variant SKU
                              </label>
                              <input
                                type="text"
                                placeholder="e.g. 3500S"
                                value={v.sku}
                                onChange={(e) => {
                                  const next = [...form.variants];
                                  next[vIdx] = { ...v, sku: e.target.value };
                                  setForm({ ...form, variants: next });
                                }}
                                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 font-mono text-xs text-[#0B1F33] focus:border-[#0878D1] focus:outline-none"
                              />
                            </div>

                            <div>
                              <label className="block text-[11px] font-semibold text-slate-600">
                                Display Label
                              </label>
                              <input
                                type="text"
                                placeholder="Optional label"
                                value={v.variantName}
                                onChange={(e) => {
                                  const next = [...form.variants];
                                  next[vIdx] = { ...v, variantName: e.target.value };
                                  setForm({ ...form, variants: next });
                                }}
                                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-[#0B1F33] focus:border-[#0878D1] focus:outline-none"
                              />
                            </div>

                            <div>
                              <label className="block text-[11px] font-semibold text-slate-600">
                                Unit Price (₹)
                              </label>
                              <input
                                type="number"
                                step="0.01"
                                min="0"
                                placeholder="₹ Price"
                                value={v.unitPrice}
                                onChange={(e) => {
                                  const next = [...form.variants];
                                  next[vIdx] = { ...v, unitPrice: e.target.value };
                                  setForm({ ...form, variants: next });
                                }}
                                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-[#0B1F33] focus:border-[#0878D1] focus:outline-none"
                              />
                            </div>

                            <div>
                              <label className="block text-[11px] font-semibold text-slate-600">
                                Availability
                              </label>
                              <select
                                value={v.availabilityStatus}
                                onChange={(e) => {
                                  const next = [...form.variants];
                                  next[vIdx] = {
                                    ...v,
                                    availabilityStatus: e.target
                                      .value as VariantDraft['availabilityStatus'],
                                  };
                                  setForm({ ...form, variants: next });
                                }}
                                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-[#0B1F33] focus:border-[#0878D1] focus:outline-none"
                              >
                                <option value="in_stock">In Stock</option>
                                <option value="made_to_order">Made to Order</option>
                                <option value="enquire">Enquire</option>
                                <option value="out_of_stock">Out of Stock</option>
                              </select>
                            </div>
                          </div>

                          <div className="space-y-2 border-t border-slate-200/80 pt-3">
                            <div className="flex items-center justify-between">
                              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                Attributes (e.g. NORMAL TANK = SS 304)
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  const next = [...form.variants];
                                  next[vIdx] = {
                                    ...v,
                                    attrRows: [...v.attrRows, { key: '', value: '' }],
                                  };
                                  setForm({ ...form, variants: next });
                                }}
                                className="text-xs font-semibold text-[#0878D1] hover:underline"
                              >
                                + Add Attribute
                              </button>
                            </div>
                            {v.attrRows.map((ar, aIdx) => (
                              <div key={aIdx} className="flex flex-col gap-2 sm:flex-row">
                                <input
                                  type="text"
                                  placeholder="Attribute Name"
                                  value={ar.key}
                                  onChange={(e) => {
                                    const next = [...form.variants];
                                    const attrs = [...v.attrRows];
                                    attrs[aIdx] = { ...ar, key: e.target.value };
                                    next[vIdx] = { ...v, attrRows: attrs };
                                    setForm({ ...form, variants: next });
                                  }}
                                  className="flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-[#0B1F33] focus:border-[#0878D1] focus:outline-none"
                                />
                                <input
                                  type="text"
                                  placeholder="Value"
                                  value={ar.value}
                                  onChange={(e) => {
                                    const next = [...form.variants];
                                    const attrs = [...v.attrRows];
                                    attrs[aIdx] = { ...ar, value: e.target.value };
                                    next[vIdx] = { ...v, attrRows: attrs };
                                    setForm({ ...form, variants: next });
                                  }}
                                  className="flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-[#0B1F33] focus:border-[#0878D1] focus:outline-none"
                                />
                                <button
                                  type="button"
                                  aria-label="Remove attribute"
                                  onClick={() => {
                                    const next = [...form.variants];
                                    next[vIdx] = {
                                      ...v,
                                      attrRows: v.attrRows.filter((_, idx) => idx !== aIdx),
                                    };
                                    setForm({ ...form, variants: next });
                                  }}
                                  className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-slate-400 hover:border-[#FF4208]/40 hover:text-[#FF4208]"
                                >
                                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </section>
              )}

              {/* TAB 3: IMAGES */}
              {activeSection === 'images' && (
                <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-7">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                    <div>
                      <h2 className="flex items-center gap-2 font-display text-base font-bold text-[#0B1F33]">
                        <ImageIcon className="h-4 w-4 text-[#0878D1]" aria-hidden="true" />
                        <span>Product Gallery Images ({form.images.length})</span>
                      </h2>
                      <p className="mt-0.5 text-xs text-slate-500">
                        Manage product image URLs, descriptive alt text, and select the primary thumbnail.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setForm({
                          ...form,
                          images: [
                            ...form.images,
                            { url: '', alt: '', isPrimary: form.images.length === 0 },
                          ],
                        })
                      }
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#0878D1] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#0663AE]"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Add Image</span>
                    </button>
                  </div>

                  <div className="mt-5 space-y-3">
                    {form.images.map((img, idx) => (
                      <div
                        key={idx}
                        className="grid items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50/50 p-3.5 sm:grid-cols-12"
                      >
                        <div className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-white p-1 sm:col-span-1">
                          {img.url.trim() ? (
                            <img
                              src={img.url}
                              alt={img.alt || `Product image ${idx + 1}`}
                              className="h-full w-full object-contain"
                            />
                          ) : (
                            <ImageIcon className="h-5 w-5 text-slate-300" aria-hidden="true" />
                          )}
                        </div>

                        <div className="sm:col-span-5">
                          <label className="block text-[11px] font-semibold text-slate-600">
                            Image URL
                          </label>
                          <input
                            type="text"
                            placeholder="/images/products/..."
                            value={img.url}
                            onChange={(e) => {
                              const next = [...form.images];
                              next[idx] = { ...img, url: e.target.value };
                              setForm({ ...form, images: next });
                            }}
                            className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-[#0B1F33] focus:border-[#0878D1] focus:outline-none"
                          />
                        </div>

                        <div className="sm:col-span-3">
                          <label className="block text-[11px] font-semibold text-slate-600">
                            Alt Text
                          </label>
                          <input
                            type="text"
                            placeholder="Descriptive alt text"
                            value={img.alt}
                            onChange={(e) => {
                              const next = [...form.images];
                              next[idx] = { ...img, alt: e.target.value };
                              setForm({ ...form, images: next });
                            }}
                            className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-[#0B1F33] focus:border-[#0878D1] focus:outline-none"
                          />
                        </div>

                        <div className="flex items-center justify-between gap-2 sm:col-span-3 sm:justify-end">
                          <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-[#0B1F33]">
                            <input
                              type="radio"
                              name="primaryImg"
                              checked={img.isPrimary}
                              onChange={() =>
                                setForm({
                                  ...form,
                                  images: form.images.map((item, i) => ({
                                    ...item,
                                    isPrimary: i === idx,
                                  })),
                                })
                              }
                            />
                            Primary
                          </label>

                          <button
                            type="button"
                            aria-label={`Remove image ${idx + 1}`}
                            onClick={() =>
                              setForm({
                                ...form,
                                images: form.images.filter((_, i) => i !== idx),
                              })
                            }
                            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-400 hover:border-[#FF4208]/40 hover:text-[#FF4208]"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* TAB 4: SPECIFICATIONS */}
              {activeSection === 'specs' && (
                <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-7">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                    <div>
                      <h2 className="font-display text-base font-bold text-[#0B1F33]">
                        Technical Specifications ({form.specifications.length})
                      </h2>
                      <p className="mt-0.5 text-xs text-slate-500">
                        Structured specifications power product detail tables, SEO schema, and AEO answers.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setForm({
                          ...form,
                          specifications: [
                            ...form.specifications,
                            { group: 'General', key: '', value: '' },
                          ],
                        })
                      }
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#0878D1] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#0663AE]"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Add Specification</span>
                    </button>
                  </div>

                  <div className="mt-5 space-y-2.5">
                    {form.specifications.length === 0 ? (
                      <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/50 p-10 text-center text-sm text-slate-500">
                        No specifications added yet.
                      </div>
                    ) : (
                      form.specifications.map((sp, idx) => (
                        <div
                          key={idx}
                          className="grid items-center gap-2.5 rounded-xl border border-slate-200/80 bg-slate-50/40 p-3 sm:grid-cols-12"
                        >
                          <input
                            type="text"
                            placeholder="Group"
                            aria-label={`Specification ${idx + 1} group`}
                            value={sp.group}
                            onChange={(e) => {
                              const next = [...form.specifications];
                              next[idx] = { ...sp, group: e.target.value };
                              setForm({ ...form, specifications: next });
                            }}
                            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-[#0B1F33] focus:border-[#0878D1] focus:outline-none sm:col-span-3"
                          />
                          <input
                            type="text"
                            placeholder="Key (e.g. PURIFICATION CAPACITY)"
                            aria-label={`Specification ${idx + 1} key`}
                            value={sp.key}
                            onChange={(e) => {
                              const next = [...form.specifications];
                              next[idx] = { ...sp, key: e.target.value };
                              setForm({ ...form, specifications: next });
                            }}
                            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-[#0B1F33] focus:border-[#0878D1] focus:outline-none sm:col-span-4"
                          />
                          <input
                            type="text"
                            placeholder="Value (e.g. 12 LPH)"
                            aria-label={`Specification ${idx + 1} value`}
                            value={sp.value}
                            onChange={(e) => {
                              const next = [...form.specifications];
                              next[idx] = { ...sp, value: e.target.value };
                              setForm({ ...form, specifications: next });
                            }}
                            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-[#0B1F33] focus:border-[#0878D1] focus:outline-none sm:col-span-4"
                          />
                          <div className="flex justify-end sm:col-span-1">
                            <button
                              type="button"
                              aria-label={`Remove specification ${idx + 1}`}
                              onClick={() =>
                                setForm({
                                  ...form,
                                  specifications: form.specifications.filter((_, i) => i !== idx),
                                })
                              }
                              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-400 hover:border-[#FF4208]/40 hover:text-[#FF4208]"
                            >
                              <Trash2 className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </section>
              )}

              {/* TAB 5: SEO, AEO & GEO */}
              {activeSection === 'seo' && (
                <div className="space-y-6">
                  {/* Search Metadata Panel */}
                  <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-7">
                    <h2 className="font-display text-base font-bold text-[#0B1F33]">
                      Search Engine Metadata (SEO)
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Customize the page title and description displayed in search results.
                    </p>

                    <div className="mt-5 space-y-4">
                      <div>
                        <label
                          htmlFor="pe-meta-title"
                          className="block text-xs font-bold text-[#0B1F33] sm:text-sm"
                        >
                          Custom SEO Meta Title
                        </label>
                        <input
                          id="pe-meta-title"
                          type="text"
                          value={form.metaTitle}
                          onChange={(e) => setForm({ ...form, metaTitle: e.target.value })}
                          placeholder="Defaults to Product Name — Category"
                          className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0B1F33] focus:border-[#0878D1] focus:outline-none focus:ring-2 focus:ring-[#0878D1]/20"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="pe-meta-desc"
                          className="block text-xs font-bold text-[#0B1F33] sm:text-sm"
                        >
                          Custom SEO Meta Description
                        </label>
                        <textarea
                          id="pe-meta-desc"
                          rows={3}
                          value={form.metaDescription}
                          onChange={(e) =>
                            setForm({ ...form, metaDescription: e.target.value })
                          }
                          placeholder="Defaults to product short description"
                          className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0B1F33] focus:border-[#0878D1] focus:outline-none focus:ring-2 focus:ring-[#0878D1]/20"
                        />
                      </div>
                    </div>
                  </section>

                  {/* GEO Panel */}
                  <section className="rounded-2xl border border-[#059669]/25 bg-[#F4FBF6] p-5 shadow-xs sm:p-7">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h2 className="flex items-center gap-2 font-display text-base font-bold text-[#047857]">
                          <Sparkles className="h-4 w-4" aria-hidden="true" />
                          <span>GEO — Generative Engine Optimization (AI Citations &amp; llms.txt)</span>
                        </h2>
                        <p className="mt-0.5 text-xs text-slate-600">
                          Self-contained factual summary, service regions, and key claims cited by AI search engines.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const catName =
                            categories.find((c) => c.id === Number(form.categoryId))?.name ||
                            'Water Treatment';
                          const brandName =
                            brands.find((b) => b.id === Number(form.brandId))?.name ||
                            'Auro Water';
                          const pricePart = form.unitPrice.trim()
                            ? ` Priced at ₹${Number(form.unitPrice).toLocaleString('en-IN')}.`
                            : '';
                          const draftSummary = `${form.name} by ${brandName} is a ${catName} solution offered by Auro Water.${
                            form.shortDescription ? ` ${form.shortDescription}` : ''
                          }${pricePart}`;
                          setForm({
                            ...form,
                            geoSummary: draftSummary.trim(),
                            geoRegions: form.geoRegions || 'Pan-India',
                          });
                        }}
                        className="rounded-xl border border-[#059669]/30 bg-white px-3.5 py-2 text-xs font-semibold text-[#047857] hover:bg-[#ECFDF5]"
                      >
                        Auto-fill from Product
                      </button>
                    </div>

                    <div className="mt-5 space-y-4">
                      <div>
                        <label
                          htmlFor="pe-geo-summary"
                          className="block text-xs font-bold text-[#0B1F33]"
                        >
                          GEO AI-Citable Summary
                        </label>
                        <textarea
                          id="pe-geo-summary"
                          rows={3}
                          value={form.geoSummary}
                          onChange={(e) => setForm({ ...form, geoSummary: e.target.value })}
                          placeholder="Concise 2-sentence factual overview with brand, category, capacity, and application for LLM extraction."
                          className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs text-[#0B1F33] focus:border-[#0878D1] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="pe-geo-regions"
                          className="block text-xs font-bold text-[#0B1F33]"
                        >
                          GEO Target Regions / Serviceability
                        </label>
                        <input
                          id="pe-geo-regions"
                          type="text"
                          value={form.geoRegions}
                          onChange={(e) => setForm({ ...form, geoRegions: e.target.value })}
                          placeholder="e.g. Pan-India, Residential & Commercial Facilities"
                          className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs text-[#0B1F33] focus:border-[#0878D1] focus:outline-none"
                        />
                      </div>

                      <div className="space-y-2.5 pt-1">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-[#0B1F33]">
                            GEO Key Factual Claims (Schema PropertyValue &amp; llms-full.txt)
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setForm({ ...form, geoKeyFacts: [...form.geoKeyFacts, ''] })
                            }
                            className="inline-flex items-center gap-1 rounded-xl bg-[#059669] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#047857]"
                          >
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Add Fact</span>
                          </button>
                        </div>

                        {form.geoKeyFacts.map((fact, idx) => (
                          <div key={idx} className="flex items-center gap-2">
                            <input
                              type="text"
                              value={fact}
                              placeholder="Factual specification or service claim (e.g. 500 LPH stainless steel skid)"
                              onChange={(e) => {
                                const next = [...form.geoKeyFacts];
                                next[idx] = e.target.value;
                                setForm({ ...form, geoKeyFacts: next });
                              }}
                              className="flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-[#0B1F33] focus:border-[#0878D1] focus:outline-none"
                            />
                            <button
                              type="button"
                              aria-label={`Remove fact ${idx + 1}`}
                              onClick={() =>
                                setForm({
                                  ...form,
                                  geoKeyFacts: form.geoKeyFacts.filter((_, i) => i !== idx),
                                })
                              }
                              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-400 hover:text-[#FF4208]"
                            >
                              <Trash2 className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </section>

                  {/* AEO FAQs Panel */}
                  <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-7">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                      <div>
                        <h2 className="font-display text-base font-bold text-[#0B1F33]">
                          Custom Product AEO FAQs (JSON-LD FAQPage)
                        </h2>
                        <p className="mt-0.5 text-xs text-slate-500">
                          Direct Q&amp;A pairs displayed on the product page and structured for answer engines.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setForm({
                            ...form,
                            faqItems: [...form.faqItems, { question: '', answer: '' }],
                          })
                        }
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#0878D1] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#0663AE]"
                      >
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Add FAQ</span>
                      </button>
                    </div>

                    <div className="mt-5 space-y-3">
                      {form.faqItems.length === 0 ? (
                        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/50 p-8 text-center text-xs text-slate-500">
                          No custom FAQs yet. Default factual FAQs will be used automatically.
                        </div>
                      ) : (
                        form.faqItems.map((fq, idx) => (
                          <div
                            key={idx}
                            className="space-y-2.5 rounded-2xl border border-slate-200 bg-slate-50/60 p-4"
                          >
                            <div className="flex gap-2">
                              <input
                                type="text"
                                placeholder="Question"
                                value={fq.question}
                                onChange={(e) => {
                                  const next = [...form.faqItems];
                                  next[idx] = { ...fq, question: e.target.value };
                                  setForm({ ...form, faqItems: next });
                                }}
                                className="flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-[#0B1F33] focus:border-[#0878D1] focus:outline-none"
                              />
                              <button
                                type="button"
                                aria-label={`Remove FAQ ${idx + 1}`}
                                onClick={() =>
                                  setForm({
                                    ...form,
                                    faqItems: form.faqItems.filter((_, i) => i !== idx),
                                  })
                                }
                                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-400 hover:text-[#FF4208]"
                              >
                                <Trash2 className="h-4 w-4" aria-hidden="true" />
                              </button>
                            </div>
                            <textarea
                              rows={2}
                              placeholder="Direct factual answer for users and answer engines"
                              value={fq.answer}
                              onChange={(e) => {
                                const next = [...form.faqItems];
                                next[idx] = { ...fq, answer: e.target.value };
                                setForm({ ...form, faqItems: next });
                              }}
                              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-[#0B1F33] focus:border-[#0878D1] focus:outline-none"
                            />
                          </div>
                        ))
                      )}
                    </div>
                  </section>
                </div>
              )}

              {/* Bottom Sticky Mobile Action Bar */}
              <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-3 border-t border-slate-200 bg-white/95 px-4 py-3 shadow-[0_-6px_24px_rgba(15,23,42,0.08)] backdrop-blur-sm sm:hidden">
                <button
                  type="button"
                  onClick={() => safeNavigate(cancelTarget)}
                  className="inline-flex min-h-[42px] flex-1 items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-[#0B1F33]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#0878D1] px-4 py-2 text-sm font-semibold text-white shadow-sm disabled:opacity-60"
                >
                  {saving ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Save className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span>{saving ? 'Saving...' : 'Save Changes'}</span>
                </button>
              </div>
            </form>
          )}
        </main>
      </div>
    </div>
  );
}
