import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Boxes,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Edit3,
  ExternalLink,
  FileText,
  Layers,
  Loader2,
  Plus,
  RefreshCw,
  Search,
  Settings,
  ShieldAlert,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  Tag,
  Trash2,
  Truck,
  X,
  ZoomIn,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useCatalogue } from '@/context/CatalogueContext';
import { apiFetch, apiUrl } from '@/lib/api';
import {
  invalidateAdminProductCache,
  prefetchAdminProductCached,
} from '@/lib/adminCache';
import { siteConfig } from '@/lib/config';
import { usePageMeta } from '@/lib/usePageMeta';
import { BrandLoader } from '@/components/BrandLoader';
import { AdminSidebar } from '@/components/admin/AdminSidebar';
import { AdminTopBar } from '@/components/admin/AdminTopBar';
import { AdminMetricCard } from '@/components/admin/AdminMetricCard';
import { AdminActivityChart } from '@/components/admin/AdminActivityChart';
import { AdminRecentEnquiries } from '@/components/admin/AdminRecentEnquiries';
import { AdminRecentProductsTable } from '@/components/admin/AdminRecentProductsTable';
import { AdminProductRow, type AdminProductRowItem } from '@/components/admin/AdminProductRow';
import { AdminVariantsPanel, type VariantSavePayload } from '@/components/admin/AdminVariantsPanel';
import { AdminOrdersPanel } from '@/components/admin/AdminOrdersPanel';
import { AdminEnquiriesPanel } from '@/components/admin/AdminEnquiriesPanel';
import { AdminCustomersPanel } from '@/components/admin/AdminCustomersPanel';
import type { CustomerUpdatePayload } from '@/components/admin/AdminCustomerEditModal';
import {
  AdminBrandsPanel,
  AdminCategoriesPanel,
  type BrandFormDraft,
  type CategoryFormDraft,
} from '@/components/admin/AdminTaxonomyPanel';
import {
  ADMIN_NAV_ITEMS,
  resolveAdminTabFromSection,
  type ActivityPoint,
  type AdminB2bRow,
  type AdminBrandRow,
  type AdminCategoryRow,
  type AdminEnquiryRow,
  type AdminOrderDetail,
  type AdminOrderRow,
  type AdminTab,
  type AdminUserRow,
  type AdminVariantRow,
  type EditorSection,
  type OverviewStats,
  type RecentProductSummary,
} from '@/components/admin/types';

type AdminProductRowData = AdminProductRowItem;

interface AdminProductViewDetail {
  id: number;
  name: string;
  slug: string;
  sku: string | null;
  modelNumber: string | null;
  categoryId: number;
  brandId: number;
  shortDescription: string | null;
  description: string | null;
  useCases?: string[];
  availabilityStatus: string;
  unitPrice: number | null;
  warrantyDetails: string | null;
  serviceDetails: string | null;
  isFeatured: boolean;
  isActive: boolean;
  images?: Array<{ url: string; alt: string; isPrimary: boolean }>;
  specifications?: Array<{ group: string; key: string; value: string }>;
  variants?: Array<{
    id: number;
    sku: string | null;
    variantName: string | null;
    attributes: Record<string, string>;
    unitPrice: number | null;
    availabilityStatus: string;
    stockQuantity: number | null;
    isDefault: boolean;
    isActive: boolean;
  }>;
}

export function AdminPage() {
  usePageMeta('Admin Dashboard', 'Manage Auro Water products, categories, brands, orders, and enquiries.', '/admin', {
    noIndex: true,
  });

  const navigate = useNavigate();
  const { section } = useParams<{ section?: string }>();
  const [searchParams] = useSearchParams();
  const { user, isAdmin, loading: authLoading, signOut } = useAuth();
  const { invalidateCache: invalidateStorefrontCache } = useCatalogue();

  const tab = resolveAdminTabFromSection(section);
  const tabRef = useRef<AdminTab>(tab);
  tabRef.current = tab;

  const toastTimerRef = useRef<number | null>(null);
  const overviewDirtyRef = useRef(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Overview state
  const [overviewLoading, setOverviewLoading] = useState(true);
  const [overviewError, setOverviewError] = useState<string | null>(null);
  const [chartDays, setChartDays] = useState<7 | 30 | 90>(30);
  const [stats, setStats] = useState<OverviewStats | null>(null);
  const [activitySeries, setActivitySeries] = useState<ActivityPoint[]>([]);
  const [recentOrders, setRecentOrders] = useState<AdminOrderRow[]>([]);
  const [recentEnquiries, setRecentEnquiries] = useState<AdminEnquiryRow[]>([]);
  const [recentProducts, setRecentProducts] = useState<RecentProductSummary[]>([]);

  // Categories & Brands (shared across tabs + product modal)
  const [categories, setCategories] = useState<AdminCategoryRow[]>([]);
  const [brands, setBrands] = useState<AdminBrandRow[]>([]);

  // Products state
  const [products, setProducts] = useState<AdminProductRowData[]>([]);
  const [prodSearch, setProdSearch] = useState('');
  const [debouncedProdSearch, setDebouncedProdSearch] = useState('');
  const [prodCatFilter, setProdCatFilter] = useState(0);
  const [prodBrandFilter, setProdBrandFilter] = useState(0);
  const [prodStatusFilter, setProdStatusFilter] = useState('all');
  const [prodPage, setProdPage] = useState(1);
  const [prodTotalPages, setProdTotalPages] = useState(1);
  const [prodTotal, setProdTotal] = useState(0);
  const [prodLoading, setProdLoading] = useState(false);

  // Variants state
  const [variantsList, setVariantsList] = useState<AdminVariantRow[]>([]);
  const [variantSearch, setVariantSearch] = useState('');
  const [debouncedVariantSearch, setDebouncedVariantSearch] = useState('');
  const [variantStatusFilter, setVariantStatusFilter] = useState('all');
  const [variantProductFilter, setVariantProductFilter] = useState(0);
  const [variantPage, setVariantPage] = useState(1);
  const [variantTotalPages, setVariantTotalPages] = useState(1);
  const [variantTotal, setVariantTotal] = useState(0);
  const [variantLoading, setVariantLoading] = useState(false);

  // Category & Brand modals
  const [catForm, setCatForm] = useState<CategoryFormDraft | null>(null);
  const [brandForm, setBrandForm] = useState<BrandFormDraft | null>(null);

  // Orders, Enquiries, Users
  const [orders, setOrders] = useState<AdminOrderRow[]>([]);
  const [orderSearch, setOrderSearch] = useState('');
  const [debouncedOrderSearch, setDebouncedOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState('');
  const [orderPaymentFilter, setOrderPaymentFilter] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<AdminOrderDetail | null>(null);
  const [dispatchForm, setDispatchForm] = useState({
    orderStatus: 'placed',
    paymentStatus: 'pending',
    courierName: '',
    trackingNumber: '',
    dispatchNotes: '',
  });
  const [dispatchSaving, setDispatchSaving] = useState(false);
  const [previewOrderImage, setPreviewOrderImage] = useState<{
    url: string;
    alt: string;
    name: string;
    slug?: string;
    unitPrice?: number | null;
  } | null>(null);
  const [enquiries, setEnquiries] = useState<AdminEnquiryRow[]>([]);
  const [b2bRequests, setB2bRequests] = useState<AdminB2bRow[]>([]);
  const [usersList, setUsersList] = useState<AdminUserRow[]>([]);
  const [userSearch, setUserSearch] = useState('');
  const [debouncedUserSearch, setDebouncedUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState('');
  const [userAccountTypeFilter, setUserAccountTypeFilter] = useState('');
  const [userPage, setUserPage] = useState(1);
  const [userTotalPages, setUserTotalPages] = useState(1);
  const [userTotal, setUserTotal] = useState(0);
  const [userLoading, setUserLoading] = useState(false);
  const [seoSearch, setSeoSearch] = useState('');
  const [seoGenerating, setSeoGenerating] = useState(false);

  useEffect(() => {
    const t = window.setTimeout(() => setDebouncedProdSearch(prodSearch), 180);
    return () => window.clearTimeout(t);
  }, [prodSearch]);

  useEffect(() => {
    const t = window.setTimeout(() => setDebouncedVariantSearch(variantSearch), 180);
    return () => window.clearTimeout(t);
  }, [variantSearch]);

  useEffect(() => {
    const t = window.setTimeout(() => setDebouncedOrderSearch(orderSearch), 180);
    return () => window.clearTimeout(t);
  }, [orderSearch]);

  useEffect(() => {
    const t = window.setTimeout(() => setDebouncedUserSearch(userSearch), 180);
    return () => window.clearTimeout(t);
  }, [userSearch]);

  const notify = useCallback((type: 'ok' | 'err', text: string) => {
    setToast({ type, text });
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3500);
  }, []);

  const handleSelectTab = useCallback(
    (nextTab: AdminTab) => {
      const target = ADMIN_NAV_ITEMS.find((item) => item.id === nextTab);
      navigate(target ? target.path : '/admin');
    },
    [navigate]
  );

  const handleGlobalProductSearch = useCallback(
    (q: string) => {
      setProdSearch(q);
      setDebouncedProdSearch(q);
      setProdPage(1);
      handleSelectTab('products');
    },
    [handleSelectTab]
  );

  const loadOverview = useCallback(
    async (daysParam: 7 | 30 | 90 = chartDays, opts?: { silent?: boolean }) => {
      if (!opts?.silent) setOverviewLoading(true);
      setOverviewError(null);
      try {
        const res = await apiFetch(`/api/admin/overview?days=${daysParam}`, { cache: 'no-store' });
        if (!res.ok) {
          const errBody = await res.json().catch(() => null);
          throw new Error(errBody?.error || 'Could not load dashboard overview from the API server.');
        }
        const data = await res.json();
        setStats(data.stats || null);
        setActivitySeries(Array.isArray(data.activitySeries) ? data.activitySeries : []);
        setRecentOrders(Array.isArray(data.recentOrders) ? data.recentOrders : []);
        setRecentEnquiries(Array.isArray(data.recentEnquiries) ? data.recentEnquiries : []);
        setRecentProducts(Array.isArray(data.recentProducts) ? data.recentProducts : []);
        overviewDirtyRef.current = false;
      } catch (err) {
        setOverviewError(
          err instanceof Error ? err.message : 'Unable to reach admin overview API.'
        );
      } finally {
        if (!opts?.silent) setOverviewLoading(false);
      }
    },
    [chartDays]
  );

  const markCatalogueChanged = useCallback(
    (productId?: number) => {
      invalidateStorefrontCache();
      if (productId) invalidateAdminProductCache(productId);
      if (tabRef.current === 'overview') {
        void loadOverview(chartDays, { silent: true });
      } else {
        overviewDirtyRef.current = true;
      }
    },
    [invalidateStorefrontCache, loadOverview, chartDays]
  );

  const markOverviewActivityChanged = useCallback(() => {
    if (tabRef.current === 'overview') {
      void loadOverview(chartDays, { silent: true });
    } else {
      overviewDirtyRef.current = true;
    }
  }, [loadOverview, chartDays]);

  const loadCategoriesAndBrands = useCallback(async () => {
    const [cRes, bRes] = await Promise.all([
      apiFetch('/api/admin/categories', { cache: 'no-store' }),
      apiFetch('/api/admin/brands', { cache: 'no-store' }),
    ]);
    if (cRes.ok) {
      const cData = await cRes.json();
      setCategories(cData.items || []);
    }
    if (bRes.ok) {
      const bData = await bRes.json();
      setBrands(bData.items || []);
    }
  }, []);

  const loadProducts = useCallback(
    async (opts?: { silent?: boolean }) => {
      if (!opts?.silent) setProdLoading(true);
      try {
        const params = new URLSearchParams({
          page: String(prodPage),
          limit: '20',
          status: prodStatusFilter,
        });
        if (debouncedProdSearch.trim()) params.set('q', debouncedProdSearch.trim());
        if (prodCatFilter > 0) params.set('categoryId', String(prodCatFilter));
        if (prodBrandFilter > 0) params.set('brandId', String(prodBrandFilter));

        const res = await apiFetch(`/api/admin/products?${params.toString()}`, { cache: 'no-store' });
        if (res.ok) {
          const data = await res.json();
          setProducts(data.items || []);
          setProdTotalPages(data.pagination?.totalPages || 1);
          setProdTotal(data.pagination?.total || 0);
        }
      } finally {
        if (!opts?.silent) setProdLoading(false);
      }
    },
    [prodPage, debouncedProdSearch, prodCatFilter, prodBrandFilter, prodStatusFilter]
  );

  const handleGenerateSeoMetadata = useCallback(
    async (overwrite = false) => {
      if (seoGenerating) return;
      setSeoGenerating(true);
      try {
        const res = await apiFetch('/api/admin/products/generate-seo', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ overwrite }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          notify('err', data.error || 'Failed to generate SEO, AEO & GEO metadata.');
          return;
        }
        invalidateAdminProductCache();
        invalidateStorefrontCache();
        await Promise.all([loadOverview(chartDays, { silent: true }), loadProducts({ silent: true })]);
        notify(
          'ok',
          `Generated SEO/AEO/GEO metadata for ${data.updated ?? 0} product(s) (${data.skipped ?? 0} unchanged).`
        );
      } catch {
        notify('err', 'Network error while generating SEO/AEO/GEO metadata.');
      } finally {
        setSeoGenerating(false);
      }
    },
    [seoGenerating, notify, invalidateStorefrontCache, loadOverview, chartDays, loadProducts]
  );

  const loadVariants = useCallback(
    async (opts?: { silent?: boolean }) => {
      if (!opts?.silent) setVariantLoading(true);
      try {
        const params = new URLSearchParams({
          page: String(variantPage),
          limit: '25',
          status: variantStatusFilter,
        });
        if (debouncedVariantSearch.trim()) params.set('q', debouncedVariantSearch.trim());
        if (variantProductFilter > 0) params.set('productId', String(variantProductFilter));

        const res = await apiFetch(`/api/admin/variants?${params.toString()}`, { cache: 'no-store' });
        if (res.ok) {
          const data = await res.json();
          setVariantsList(data.items || []);
          setVariantTotalPages(data.pagination?.totalPages || 1);
          setVariantTotal(data.pagination?.total || 0);
        }
      } finally {
        if (!opts?.silent) setVariantLoading(false);
      }
    },
    [variantPage, debouncedVariantSearch, variantStatusFilter, variantProductFilter]
  );

  const loadOrders = useCallback(async () => {
    const params = new URLSearchParams();
    if (debouncedOrderSearch.trim()) params.set('q', debouncedOrderSearch.trim());
    if (orderStatusFilter) params.set('status', orderStatusFilter);
    if (orderPaymentFilter) params.set('paymentStatus', orderPaymentFilter);
    const res = await apiFetch(`/api/admin/orders?${params.toString()}`, { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      setOrders(data.items || []);
    }
  }, [debouncedOrderSearch, orderStatusFilter, orderPaymentFilter]);

  const loadEnquiries = useCallback(async () => {
    const [eRes, bRes] = await Promise.all([
      apiFetch('/api/admin/enquiries', { cache: 'no-store' }),
      apiFetch('/api/admin/b2b-requests', { cache: 'no-store' }),
    ]);
    if (eRes.ok) {
      const eData = await eRes.json();
      setEnquiries(eData.items || []);
    }
    if (bRes.ok) {
      const bData = await bRes.json();
      setB2bRequests(bData.items || []);
    }
  }, []);

  const loadUsers = useCallback(async () => {
    setUserLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(userPage),
        limit: '20',
      });
      if (debouncedUserSearch.trim()) params.set('q', debouncedUserSearch.trim());
      if (userRoleFilter) params.set('role', userRoleFilter);
      if (userAccountTypeFilter) params.set('accountType', userAccountTypeFilter);
      const res = await apiFetch(`/api/admin/users?${params.toString()}`, { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        setUsersList(data.items || []);
        setUserTotalPages(data.pagination?.totalPages || 1);
        setUserTotal(data.pagination?.total ?? (data.items?.length || 0));
      }
    } finally {
      setUserLoading(false);
    }
  }, [userPage, debouncedUserSearch, userRoleFilter, userAccountTypeFilter]);

  useEffect(() => {
    if (!isAdmin) return;
    void loadOverview(chartDays);
    void loadCategoriesAndBrands();
  }, [isAdmin, loadOverview, loadCategoriesAndBrands, chartDays]);

  useEffect(() => {
    if (!isAdmin) return;
    if (tab === 'overview' && overviewDirtyRef.current) {
      void loadOverview(chartDays, { silent: true });
    }
    if (tab === 'products' || tab === 'seo') {
      void loadProducts({ silent: products.length > 0 });
    }
    if (tab === 'variants') {
      void loadVariants({ silent: variantsList.length > 0 });
      if (products.length === 0) {
        void loadProducts({ silent: true });
      }
    }
    if (tab === 'orders') void loadOrders();
    if (tab === 'enquiries') void loadEnquiries();
    if (tab === 'users') void loadUsers();
  }, [isAdmin, tab, chartDays, loadOverview, loadProducts, loadVariants, loadOrders, loadEnquiries, loadUsers]);

  // Navigate to dedicated Create Product page
  const openCreateProduct = useCallback(() => {
    navigate('/admin/products/new');
  }, [navigate]);

  const prefetchAdminProduct = useCallback((productId: number) => {
    prefetchAdminProductCached(productId);
  }, []);

  // Navigate to dedicated Edit Product page
  const openEditProduct = useCallback(
    (productId: number, initialSection: EditorSection = 'basic') => {
      const qs =
        initialSection && initialSection !== 'basic'
          ? `?section=${encodeURIComponent(initialSection)}`
          : '';
      navigate(`/admin/products/${productId}/edit${qs}`);
    },
    [navigate]
  );

  // Sync URL query params (?q=... and legacy ?edit=<id>&section=...)
  useEffect(() => {
    if (!isAdmin) return;
    const qParam = searchParams.get('q');
    const editParam = searchParams.get('edit');
    const secParam = searchParams.get('section');

    if (qParam !== null && qParam.trim() !== '') {
      setProdSearch(qParam);
      setDebouncedProdSearch(qParam);
      setProdPage(1);
    }

    if (editParam) {
      const editId = Number(editParam);
      const validSections: ReadonlySet<string> = new Set(['basic', 'variants', 'images', 'specs', 'seo']);
      const targetSection: EditorSection =
        secParam && validSections.has(secParam) ? (secParam as EditorSection) : 'basic';

      if (Number.isInteger(editId) && editId > 0) {
        const qs = targetSection !== 'basic' ? `?section=${encodeURIComponent(targetSection)}` : '';
        navigate(`/admin/products/${editId}/edit${qs}`, { replace: true });
      }
    }
  }, [isAdmin, searchParams, navigate]);

  const quickPatchProduct = useCallback(
    async (id: number, patch: Record<string, unknown>) => {
      let prevSnapshot: AdminProductRowData | undefined;
      setProducts((prev) =>
        prev.map((row) => {
          if (row.id !== id) return row;
          prevSnapshot = row;
          return { ...row, ...patch };
        })
      );
      if (typeof patch.isActive === 'boolean') {
        setRecentProducts((prev) =>
          prev.map((r) => (r.id === id ? { ...r, isActive: Boolean(patch.isActive) } : r))
        );
      }

      try {
        const res = await apiFetch(`/api/admin/products/${id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(patch),
        });
        if (res.ok) {
          markCatalogueChanged(id);
        } else {
          if (prevSnapshot) {
            setProducts((prev) => prev.map((row) => (row.id === id ? prevSnapshot! : row)));
          }
          const d = await res.json().catch(() => null);
          notify('err', d?.error || 'Update failed.');
        }
      } catch {
        if (prevSnapshot) {
          setProducts((prev) => prev.map((row) => (row.id === id ? prevSnapshot! : row)));
        }
        notify('err', 'Network error while updating product.');
      }
    },
    [markCatalogueChanged, notify]
  );

  const deleteProduct = useCallback(
    async (id: number, name: string, hard = false) => {
      const msg = hard
        ? `Permanently delete "${name}" and all its variants/specs?`
        : `Archive "${name}" so it is hidden from the storefront?`;
      if (!window.confirm(msg)) return;

      const prevProducts = products;
      const prevTotal = prodTotal;
      if (hard) {
        setProducts((prev) => prev.filter((p) => p.id !== id));
        setProdTotal((t) => Math.max(0, t - 1));
      } else {
        setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, isActive: false } : p)));
      }

      try {
        const res = await apiFetch(`/api/admin/products/${id}${hard ? '?hard=true' : ''}`, {
          method: 'DELETE',
        });
        const data = await res.json().catch(() => null);
        if (!res.ok) {
          setProducts(prevProducts);
          setProdTotal(prevTotal);
          notify('err', data?.error || 'Could not remove product.');
          return;
        }
        notify('ok', data?.message || 'Product removed.');
        markCatalogueChanged(id);
      } catch {
        setProducts(prevProducts);
        setProdTotal(prevTotal);
        notify('err', 'Network error while removing product.');
      }
    },
    [products, prodTotal, markCatalogueChanged, notify]
  );

  async function saveCategory(e: React.FormEvent) {
    e.preventDefault();
    if (!catForm) return;
    const url = catForm.id ? `/api/admin/categories/${catForm.id}` : '/api/admin/categories';
    const method = catForm.id ? 'PATCH' : 'POST';
    const res = await apiFetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(catForm),
    });
    const data = await res.json();
    if (!res.ok) {
      notify('err', data.error || 'Could not save category.');
      return;
    }
    const saved = catForm;
    setCatForm(null);
    notify('ok', 'Category saved.');
    if (saved.id) {
      setCategories((prev) =>
        prev.map((c) =>
          c.id === saved.id
            ? {
              ...c,
              name: saved.name,
              slug: data.slug || saved.slug || c.slug,
              shortDescription: saved.shortDescription || null,
              description: saved.description || null,
              imageUrl: saved.imageUrl || null,
              displayOrder: saved.displayOrder,
            }
            : c
        )
      );
    } else {
      void loadCategoriesAndBrands();
    }
    markCatalogueChanged();
  }

  async function deleteCategory(id: number, name: string) {
    if (!window.confirm(`Delete category "${name}"?`)) return;
    const prevCategories = categories;
    setCategories((prev) => prev.filter((c) => c.id !== id));
    const res = await apiFetch(`/api/admin/categories/${id}`, { method: 'DELETE' });
    const data = await res.json().catch(() => null);
    if (!res.ok) {
      setCategories(prevCategories);
      notify('err', data?.error || 'Failed to delete category.');
      return;
    }
    notify('ok', 'Category deleted.');
    markCatalogueChanged();
  }

  async function saveBrand(e: React.FormEvent) {
    e.preventDefault();
    if (!brandForm) return;
    const url = brandForm.id ? `/api/admin/brands/${brandForm.id}` : '/api/admin/brands';
    const method = brandForm.id ? 'PATCH' : 'POST';
    const res = await apiFetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(brandForm),
    });
    const data = await res.json();
    if (!res.ok) {
      notify('err', data.error || 'Could not save brand.');
      return;
    }
    const saved = brandForm;
    setBrandForm(null);
    notify('ok', 'Brand saved.');
    if (saved.id) {
      setBrands((prev) =>
        prev.map((b) =>
          b.id === saved.id
            ? {
              ...b,
              name: saved.name,
              slug: data.slug || saved.slug || b.slug,
              description: saved.description || null,
              logoUrl: saved.logoUrl || null,
              websiteUrl: saved.websiteUrl || null,
            }
            : b
        )
      );
    } else {
      void loadCategoriesAndBrands();
    }
    markCatalogueChanged();
  }

  async function deleteBrand(id: number, name: string) {
    if (!window.confirm(`Delete brand "${name}"?`)) return;
    const prevBrands = brands;
    setBrands((prev) => prev.filter((b) => b.id !== id));
    const res = await apiFetch(`/api/admin/brands/${id}`, { method: 'DELETE' });
    const data = await res.json().catch(() => null);
    if (!res.ok) {
      setBrands(prevBrands);
      notify('err', data?.error || 'Failed to delete brand.');
      return;
    }
    notify('ok', 'Brand deleted.');
    markCatalogueChanged();
  }

  async function toggleVariantActive(variant: AdminVariantRow) {
    const nextActive = !variant.isActive;
    setVariantsList((prev) =>
      prev.map((v) => (v.id === variant.id ? { ...v, isActive: nextActive } : v))
    );
    const res = await apiFetch(`/api/admin/variants/${variant.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isActive: nextActive }),
    });
    if (!res.ok) {
      setVariantsList((prev) =>
        prev.map((v) => (v.id === variant.id ? { ...v, isActive: variant.isActive } : v))
      );
      notify('err', 'Failed to update variant status.');
      return;
    }
    notify('ok', 'Variant status updated.');
    markCatalogueChanged(variant.productId);
  }

  async function deleteVariantRow(variant: AdminVariantRow) {
    const label = variant.variantName || variant.sku || `#${variant.id}`;
    if (!window.confirm(`Delete variant "${label}" from "${variant.productName}"?`)) return;
    const prevVariants = variantsList;
    setVariantsList((prev) => prev.filter((v) => v.id !== variant.id));
    setVariantTotal((t) => Math.max(0, t - 1));
    setProducts((prev) =>
      prev.map((p) =>
        p.id === variant.productId
          ? { ...p, variantCount: Math.max(0, p.variantCount - 1) }
          : p
      )
    );
    const res = await apiFetch(`/api/admin/variants/${variant.id}`, { method: 'DELETE' });
    if (!res.ok) {
      setVariantsList(prevVariants);
      notify('err', 'Failed to delete variant.');
      return;
    }
    notify('ok', 'Variant deleted.');
    markCatalogueChanged(variant.productId);
  }

  async function saveVariantDirect(payload: VariantSavePayload): Promise<boolean> {
    const url = payload.id
      ? `/api/admin/variants/${payload.id}`
      : `/api/admin/products/${payload.productId}/variants`;
    const method = payload.id ? 'PATCH' : 'POST';
    const res = await apiFetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) {
      notify('err', data?.error || 'Could not save variant.');
      return false;
    }
    notify('ok', data?.message || (payload.id ? 'Variant updated.' : 'Variant created.'));
    markCatalogueChanged(payload.productId);
    await loadVariants({ silent: true });
    return true;
  }

  async function deleteEnquiryRecord(id: number) {
    if (!window.confirm(`Delete enquiry #${id}?`)) return;
    const prev = enquiries;
    setEnquiries((list) => list.filter((x) => x.id !== id));
    const res = await apiFetch(`/api/admin/enquiries/${id}`, { method: 'DELETE' });
    if (!res.ok) {
      setEnquiries(prev);
      notify('err', 'Failed to delete enquiry.');
      return;
    }
    notify('ok', 'Enquiry deleted.');
    markOverviewActivityChanged();
  }

  async function deleteB2bRecord(id: number) {
    if (!window.confirm(`Delete B2B request #${id}?`)) return;
    const prev = b2bRequests;
    setB2bRequests((list) => list.filter((x) => x.id !== id));
    const res = await apiFetch(`/api/admin/b2b-requests/${id}`, { method: 'DELETE' });
    if (!res.ok) {
      setB2bRequests(prev);
      notify('err', 'Failed to delete B2B request.');
      return;
    }
    notify('ok', 'B2B request deleted.');
    markOverviewActivityChanged();
  }

  useEffect(() => {
    if (!selectedOrder) return;
    setDispatchForm({
      orderStatus: selectedOrder.orderStatus || 'placed',
      paymentStatus: selectedOrder.paymentStatus || 'pending',
      courierName: selectedOrder.courierName || '',
      trackingNumber: selectedOrder.trackingNumber || '',
      dispatchNotes: selectedOrder.dispatchNotes || '',
    });
  }, [selectedOrder]);

  async function openOrderModal(orderId: number) {
    const res = await apiFetch(`/api/admin/orders/${orderId}`, { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      setSelectedOrder(data.order);
    }
  }

  async function updateOrderStatus(
    orderId: number,
    patch: {
      orderStatus?: string;
      paymentStatus?: string;
      courierName?: string | null;
      trackingNumber?: string | null;
      dispatchNotes?: string | null;
    }
  ): Promise<boolean> {
    const prevOrders = orders;
    const prevSelected = selectedOrder;
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, ...patch } : o)));
    if (selectedOrder && selectedOrder.id === orderId) {
      setSelectedOrder({ ...selectedOrder, ...patch });
    }
    try {
      const res = await apiFetch(`/api/admin/orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      });
      if (!res.ok) {
        const errJson = await res.json().catch(() => null);
        setOrders(prevOrders);
        if (prevSelected) setSelectedOrder(prevSelected);
        notify('err', errJson?.error || 'Failed to update order status.');
        return false;
      }
      const data = await res.json().catch(() => null);
      const updatedFields = data?.order ?? patch;
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, ...updatedFields } : o)));
      if (selectedOrder && selectedOrder.id === orderId) {
        setSelectedOrder({ ...selectedOrder, ...updatedFields });
      }
      notify('ok', 'Order dispatch & status updated.');
      markOverviewActivityChanged();
      return true;
    } catch {
      setOrders(prevOrders);
      if (prevSelected) setSelectedOrder(prevSelected);
      notify('err', 'Network error while updating order status.');
      return false;
    }
  }

  async function saveOrderDispatchModal(overrideStatus?: string, overridePaymentStatus?: string) {
    if (!selectedOrder) return;
    setDispatchSaving(true);
    const nextOrderStatus = overrideStatus ?? dispatchForm.orderStatus;
    const nextPaymentStatus = overridePaymentStatus ?? dispatchForm.paymentStatus;
    await updateOrderStatus(selectedOrder.id, {
      orderStatus: nextOrderStatus,
      paymentStatus: nextPaymentStatus,
      courierName: dispatchForm.courierName.trim() || null,
      trackingNumber: dispatchForm.trackingNumber.trim() || null,
      dispatchNotes: dispatchForm.dispatchNotes.trim() || null,
    });
    setDispatchSaving(false);
  }

  async function updateEnquiryStatus(id: number, status: string) {
    const prevEnquiries = enquiries;
    setEnquiries((prev) => prev.map((en) => (en.id === id ? { ...en, status } : en)));
    const res = await apiFetch(`/api/admin/enquiries/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      notify('ok', 'Enquiry status updated.');
      markOverviewActivityChanged();
    } else {
      setEnquiries(prevEnquiries);
      notify('err', 'Failed to update enquiry status.');
    }
  }

  async function updateB2bStatus(id: number, status: string) {
    const prevB2b = b2bRequests;
    setB2bRequests((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
    const res = await apiFetch(`/api/admin/b2b-requests/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      notify('ok', 'B2B request updated.');
      markOverviewActivityChanged();
    } else {
      setB2bRequests(prevB2b);
      notify('err', 'Failed to update B2B request.');
    }
  }

  function handleUserUpdated(id: number, updated: CustomerUpdatePayload) {
    setUsersList((prev) =>
      prev.map((u) =>
        u.id === id
          ? {
              ...u,
              fullName: updated.fullName,
              cityArea: updated.cityArea,
              companyName: updated.companyName,
              role: updated.role,
              accountType: updated.accountType,
              isActive: updated.isActive,
            }
          : u
      )
    );
    notify('ok', 'Customer account updated.');
    markOverviewActivityChanged();
  }

  const handleOpenMobileSidebar = useCallback(() => setMobileSidebarOpen(true), []);
  const handleCloseMobileSidebar = useCallback(() => setMobileSidebarOpen(false), []);
  const handleChartDaysChange = useCallback((nextDays: 7 | 30 | 90) => setChartDays(nextDays), []);
  const handleViewAllProducts = useCallback(() => handleSelectTab('products'), [handleSelectTab]);
  const handleViewAllEnquiries = useCallback(() => handleSelectTab('enquiries'), [handleSelectTab]);
  const handleEditRecentProduct = useCallback(
    (productId: number) => void openEditProduct(productId, 'basic'),
    [openEditProduct]
  );
  const handleSignOut = useCallback(async () => {
    await signOut();
    navigate('/auth/signin');
  }, [signOut, navigate]);

  const sidebarBadges = useMemo(
    () => ({
      orders: stats?.pendingOrders ?? 0,
      enquiries: stats?.newEnquiries ?? 0,
    }),
    [stats?.pendingOrders, stats?.newEnquiries]
  );

  const topBarUser = useMemo(
    () => ({ fullName: user?.fullName || '', email: user?.email || '' }),
    [user?.fullName, user?.email]
  );

  if (authLoading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
        <BrandLoader label="Checking administrator session..." />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-card">
          <ShieldCheck className="mx-auto h-10 w-10 text-[#0878D1]" />
          <h1 className="mt-4 font-display text-2xl font-bold text-slate-950">Admin Sign In Required</h1>
          <p className="mt-2 text-sm text-slate-600">
            Sign in with an administrator account to manage products, variants, orders, enquiries, and user roles.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              to="/auth/signin?redirect=/admin"
              className="rounded-lg bg-[#0878D1] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0663AE]"
            >
              Sign In to Continue
            </Link>
            <Link
              to="/"
              className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:border-[#0878D1]"
            >
              Back to Storefront
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <div className="rounded-2xl border border-orange-200 bg-white p-8 shadow-card">
          <ShieldAlert className="mx-auto h-10 w-10 text-[#FF4208]" />
          <h1 className="mt-4 font-display text-2xl font-bold text-slate-950">Access Denied</h1>
          <p className="mt-2 text-sm text-slate-600">
            Your account (<strong>{user.email}</strong>) has the <strong>Customer</strong> role. Administrator privileges are required to access the Admin Console.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              to="/account"
              className="rounded-lg bg-[#0878D1] px-4 py-2 text-sm font-semibold text-white"
            >
              Go to My Account
            </Link>
            <Link
              to="/products"
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700"
            >
              Browse Catalogue
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-shell flex min-h-screen bg-[#F5F8FC] text-[#0B1F33]">
      <AdminSidebar
        activeTab={tab}
        onSelectTab={handleSelectTab}
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={handleCloseMobileSidebar}
        badges={sidebarBadges}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <AdminTopBar
          activeTab={tab}
          onSelectTab={handleSelectTab}
          onOpenMobileSidebar={handleOpenMobileSidebar}
          globalSearch={globalSearch}
          onGlobalSearchChange={setGlobalSearch}
          onSearchProducts={handleGlobalProductSearch}
          categories={categories}
          brands={brands}
          newEnquiriesCount={stats?.newEnquiries ?? 0}
          pendingOrdersCount={stats?.pendingOrders ?? 0}
          recentEnquiries={recentEnquiries}
          recentOrders={recentOrders}
          user={topBarUser}
          onSignOut={handleSignOut}
        />

        <main id="admin-main-content" className="mx-auto w-full max-w-[1400px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {/* Page Heading + Action Buttons */}
          {tab === 'overview' ? (
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="font-display text-2xl font-bold tracking-tight text-[#0B1F33] sm:text-3xl">
                  Overview
                </h1>
                <p className="mt-1 text-sm text-slate-600">
                  Manage your catalogue and store activity.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    void loadOverview();
                    void loadCategoriesAndBrands();
                    notify('ok', 'Overview refreshed from PostgreSQL.');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-sm hover:border-[#0878D1]/50 hover:text-[#0878D1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0878D1]"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Refresh</span>
                </button>
                <button
                  type="button"
                  onClick={openCreateProduct}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#0878D1] px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#0663AE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0878D1]"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Add Product</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200/80 pb-5">
              <div>
                <h1 className="font-display text-2xl font-bold tracking-tight text-[#0B1F33] sm:text-3xl">
                  {ADMIN_NAV_ITEMS.find((i) => i.id === tab)?.label || 'Admin'}
                </h1>
                <p className="mt-1 text-sm text-slate-600">
                  Manage Auro Water catalogue records and customer workflows stored in PostgreSQL.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    void loadOverview();
                    void loadCategoriesAndBrands();
                    if (tab === 'products' || tab === 'seo') void loadProducts();
                    if (tab === 'variants') void loadVariants();
                    if (tab === 'orders') void loadOrders();
                    if (tab === 'enquiries') void loadEnquiries();
                    if (tab === 'users') void loadUsers();
                    notify('ok', 'Data refreshed.');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:border-[#0878D1]"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Refresh</span>
                </button>
                <button
                  type="button"
                  onClick={openCreateProduct}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#0878D1] px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-[#0663AE]"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Add Product</span>
                </button>
              </div>
            </div>
          )}

          {/* Toast */}
          {toast && (
            <div
              role="status"
              className={`mt-4 flex items-center justify-between rounded-xl border px-4 py-3 text-sm ${toast.type === 'ok'
                  ? 'border-[#059669]/30 bg-[#ECFDF5] text-[#047857]'
                  : 'border-[#FF4208]/30 bg-orange-50 text-[#C93000]'
                }`}
            >
              <div className="flex items-center gap-2">
                {toast.type === 'ok' ? <CheckCircle2 className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
                <span>{toast.text}</span>
              </div>
              <button type="button" onClick={() => setToast(null)} aria-label="Dismiss notification">
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* TAB 1: OVERVIEW */}
          {tab === 'overview' && (
            <div className="mt-6 space-y-6">
              {overviewError && (
                <div
                  role="alert"
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-orange-200 bg-orange-50 px-5 py-4 text-sm text-slate-800"
                >
                  <div className="flex items-center gap-2.5">
                    <AlertCircle className="h-5 w-5 shrink-0 text-[#FF4208]" aria-hidden="true" />
                    <span>{overviewError}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => void loadOverview()}
                    className="rounded-lg bg-[#0878D1] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#0663AE]"
                  >
                    Retry
                  </button>
                </div>
              )}

              {/* 4 Summary Metric Cards */}
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <AdminMetricCard
                  title="Products"
                  value={stats ? stats.totalProducts : 'â€”'}
                  subtitle={
                    stats
                      ? `${stats.activeProducts} active Â· ${stats.totalVariants} variants`
                      : undefined
                  }
                  icon={Boxes}
                  accent="blue"
                  loading={overviewLoading && !stats}
                  onClick={() => handleSelectTab('products')}
                />
                <AdminMetricCard
                  title="Categories"
                  value={stats ? stats.totalCategories : 'â€”'}
                  icon={Layers}
                  accent="green"
                  loading={overviewLoading && !stats}
                  onClick={() => handleSelectTab('categories')}
                />
                <AdminMetricCard
                  title="Brands"
                  value={stats ? stats.totalBrands : 'â€”'}
                  icon={Tag}
                  accent="amber"
                  loading={overviewLoading && !stats}
                  onClick={() => handleSelectTab('brands')}
                />
                <AdminMetricCard
                  title="Orders"
                  value={stats && stats.totalOrders > 0 ? stats.totalOrders : 'â€”'}
                  subtitle={
                    stats && stats.totalOrders > 0
                      ? `${stats.pendingOrders} awaiting fulfillment`
                      : 'No orders yet'
                  }
                  icon={ShoppingCart}
                  accent="blue"
                  loading={overviewLoading && !stats}
                  onClick={() => handleSelectTab('orders')}
                />
              </div>

              {/* Enquiries & Orders Chart + Recent Enquiries Panel */}
              <div className="grid gap-6 lg:grid-cols-12">
                <div className="min-w-0 lg:col-span-8">
                  <AdminActivityChart
                    series={activitySeries}
                    days={chartDays}
                    onDaysChange={handleChartDaysChange}
                    loading={overviewLoading}
                    error={overviewError}
                  />
                </div>

                <div className="min-w-0 lg:col-span-4">
                  <AdminRecentEnquiries
                    enquiries={recentEnquiries}
                    loading={overviewLoading && recentEnquiries.length === 0}
                    onViewAll={handleViewAllEnquiries}
                  />
                </div>
              </div>

              {/* Recently Updated Products Table */}
              <AdminRecentProductsTable
                products={recentProducts}
                loading={overviewLoading && recentProducts.length === 0}
                onViewAllProducts={handleViewAllProducts}
                onEditProduct={handleEditRecentProduct}
              />
            </div>
          )}

          {/* TAB 2: PRODUCTS */}
          {tab === 'products' && (
            <div className="mt-6 space-y-5">
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="flex flex-wrap items-center gap-3">
                  <div className="relative w-full min-w-0 flex-1 sm:min-w-[240px]">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="search"
                      value={prodSearch}
                      onChange={(e) => {
                        setProdSearch(e.target.value);
                        setProdPage(1);
                      }}
                      placeholder="Search by product name, slug, SKU, or model..."
                      className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm focus:border-[#0878D1] focus:outline-none"
                    />
                  </div>

                  <select
                    value={prodCatFilter}
                    onChange={(e) => {
                      setProdCatFilter(Number(e.target.value));
                      setProdPage(1);
                    }}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 sm:w-auto"
                  >
                    <option value={0}>All Categories</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>

                  <select
                    value={prodBrandFilter}
                    onChange={(e) => {
                      setProdBrandFilter(Number(e.target.value));
                      setProdPage(1);
                    }}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 sm:w-auto"
                  >
                    <option value={0}>All Brands</option>
                    {brands.map((b) => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </select>

                  <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1">
                    {(
                      [
                        ['all', 'All'],
                        ['active', 'Active'],
                        ['inactive', 'Archived'],
                      ] as const
                    ).map(([val, label]) => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => {
                          setProdStatusFilter(val);
                          setProdPage(1);
                        }}
                        className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                          prodStatusFilter === val
                            ? 'bg-[#0B1F33] text-white shadow-sm'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>

                  {(prodSearch || prodCatFilter > 0 || prodBrandFilter > 0 || prodStatusFilter !== 'all') && (
                    <button
                      type="button"
                      onClick={() => {
                        setProdSearch('');
                        setProdCatFilter(0);
                        setProdBrandFilter(0);
                        setProdStatusFilter('all');
                        setProdPage(1);
                      }}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-600 hover:border-slate-300 hover:text-slate-900"
                    >
                      Clear filters
                    </button>
                  )}

                  <span className="ml-auto rounded-full bg-[#F1F5F9] px-3 py-1 text-xs font-semibold text-slate-700">
                    {prodTotal} products
                  </span>
                </div>
              </div>

              <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
                <table className="min-w-full divide-y divide-slate-200 text-sm">
                  <thead className="bg-slate-50 text-left text-xs font-bold uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="px-4 py-3">Product</th>
                      <th className="px-4 py-3">Category / Brand</th>
                      <th className="px-4 py-3">Price</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {prodLoading && products.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="px-4 py-12 text-center text-slate-500">
                          Loading products...
                        </td>
                      </tr>
                    ) : products.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="px-4 py-12 text-center text-slate-500">
                          No matching products found.
                        </td>
                      </tr>
                    ) : (
                      products.map((p) => (
                        <AdminProductRow
                          key={p.id}
                          product={p}
                          onEdit={openEditProduct}
                          onPrefetch={prefetchAdminProduct}
                          onQuickPatch={quickPatchProduct}
                          onDelete={deleteProduct}
                        />
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {prodTotalPages > 1 && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-600 shadow-sm">
                  <span>
                    Page <strong className="text-slate-900">{prodPage}</strong> of{' '}
                    <strong className="text-slate-900">{prodTotalPages}</strong> ({prodTotal} total)
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={prodPage <= 1}
                      onClick={() => setProdPage((p) => p - 1)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-semibold text-slate-700 hover:border-[#0878D1] hover:text-[#0878D1] disabled:opacity-40"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Previous</span>
                    </button>
                    <button
                      type="button"
                      disabled={prodPage >= prodTotalPages}
                      onClick={() => setProdPage((p) => p + 1)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-semibold text-slate-700 hover:border-[#0878D1] hover:text-[#0878D1] disabled:opacity-40"
                    >
                      <span>Next</span>
                      <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2B: VARIANTS */}
          {tab === 'variants' && (
            <AdminVariantsPanel
              variants={variantsList}
              loading={variantLoading}
              search={variantSearch}
              onSearchChange={(q) => {
                setVariantSearch(q);
                setVariantPage(1);
              }}
              statusFilter={variantStatusFilter}
              onStatusFilterChange={(st) => {
                setVariantStatusFilter(st);
                setVariantPage(1);
              }}
              productFilter={variantProductFilter}
              onProductFilterChange={(pid) => {
                setVariantProductFilter(pid);
                setVariantPage(1);
              }}
              productOptions={products.map((p) => ({ id: p.id, name: p.name }))}
              page={variantPage}
              totalPages={variantTotalPages}
              total={variantTotal}
              onPageChange={setVariantPage}
              onToggleActive={toggleVariantActive}
              onSaveVariant={saveVariantDirect}
              onDeleteVariant={deleteVariantRow}
              onOpenProductEditor={(pid) => void openEditProduct(pid, 'variants')}
            />
          )}

          {/* TAB 3: CATEGORIES */}
          {tab === 'categories' && (
            <AdminCategoriesPanel
              categories={categories}
              catForm={catForm}
              setCatForm={setCatForm}
              onSaveCategory={saveCategory}
              onDeleteCategory={deleteCategory}
            />
          )}

          {/* TAB 4: BRANDS */}
          {tab === 'brands' && (
            <AdminBrandsPanel
              brands={brands}
              brandForm={brandForm}
              setBrandForm={setBrandForm}
              onSaveBrand={saveBrand}
              onDeleteBrand={deleteBrand}
            />
          )}

          {/* TAB 5: ORDERS */}
          {tab === 'orders' && (
            <AdminOrdersPanel
              orders={orders}
              search={orderSearch}
              onSearchChange={setOrderSearch}
              statusFilter={orderStatusFilter}
              onStatusFilterChange={setOrderStatusFilter}
              paymentFilter={orderPaymentFilter}
              onPaymentFilterChange={setOrderPaymentFilter}
              onUpdateStatus={updateOrderStatus}
            />
          )}

          {/* TAB 6: ENQUIRIES & B2B */}
          {tab === 'enquiries' && (
            <AdminEnquiriesPanel
              enquiries={enquiries}
              b2bRequests={b2bRequests}
              onUpdateEnquiryStatus={updateEnquiryStatus}
              onDeleteEnquiry={deleteEnquiryRecord}
              onUpdateB2bStatus={updateB2bStatus}
              onDeleteB2b={deleteB2bRecord}
            />
          )}

          {/* TAB 7: CUSTOMERS & ADMINS */}
          {tab === 'users' && (
            <AdminCustomersPanel
              users={usersList}
              loading={userLoading}
              search={userSearch}
              onSearchChange={(q) => {
                setUserSearch(q);
                setUserPage(1);
              }}
              roleFilter={userRoleFilter}
              onRoleFilterChange={(role) => {
                setUserRoleFilter(role);
                setUserPage(1);
              }}
              accountTypeFilter={userAccountTypeFilter}
              onAccountTypeFilterChange={(accountType) => {
                setUserAccountTypeFilter(accountType);
                setUserPage(1);
              }}
              page={userPage}
              totalPages={userTotalPages}
              total={userTotal}
              onPageChange={setUserPage}
              onUserUpdated={handleUserUpdated}
            />
          )}

          {/* TAB 8: SEO, AEO & GEO */}
          {tab === 'seo' && (
            <div className="mt-6 space-y-6">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-2xl border border-slate-200 bg-white p-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    SEO / AEO / GEO Configured
                  </p>
                  <p className="mt-2 font-display text-2xl font-bold text-[#0B1F33]">
                    {stats ? `${stats.seoConfiguredProducts} / ${stats.totalProducts}` : '—'}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Products with custom meta tags, FAQs, or GEO summaries.
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Sample Catalogue Records
                  </p>
                  <p className="mt-2 font-display text-2xl font-bold text-amber-600">
                    {stats ? stats.sampleProductsCount : '—'}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Flagged with `is_sample = TRUE` in PostgreSQL.
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Dynamic XML Sitemap
                  </p>
                  <a
                    href={apiUrl('/sitemap.xml')}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-flex items-center gap-1.5 font-display text-lg font-bold text-[#0878D1] hover:underline"
                  >
                    <span>Open sitemap.xml</span>
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  </a>
                  <p className="mt-1 text-xs text-slate-500">
                    Live XML index of active products, categories, and brands.
                  </p>
                </div>
                <div className="rounded-2xl border border-[#059669]/25 bg-[#F4FBF6] p-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#047857]">
                    GEO AI Discovery (LLMs)
                  </p>
                  <div className="mt-2 flex flex-wrap gap-3">
                    <a
                      href={apiUrl('/llms.txt')}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-display text-base font-bold text-[#047857] hover:underline"
                    >
                      <span>llms.txt</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                    <a
                      href={apiUrl('/llms-full.txt')}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-display text-base font-bold text-[#0878D1] hover:underline"
                    >
                      <span>llms-full.txt</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </div>
                  <p className="mt-1 text-xs text-slate-600">
                    Markdown feeds for ChatGPT, Perplexity, Gemini &amp; Claude citations.
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 lg:flex-row lg:items-center lg:justify-between">
                  <div>
                    <h2 className="font-display text-lg font-bold text-[#0B1F33]">
                      Product SEO, AEO &amp; GEO Manager
                    </h2>
                    <p className="text-xs text-slate-500">
                      Select any product below to edit its SEO meta tags, AEO FAQ answers, and GEO AI citation summary.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      disabled={seoGenerating}
                      onClick={() => void handleGenerateSeoMetadata(false)}
                      className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#0878D1] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#025684] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {seoGenerating ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                      ) : (
                        <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      <span>{seoGenerating ? 'Generating...' : 'Generate Missing SEO / AEO / GEO'}</span>
                    </button>
                    <div className="relative w-56 max-w-full sm:w-64">
                      <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                      <input
                        type="search"
                        value={seoSearch}
                        onChange={(e) => setSeoSearch(e.target.value)}
                        placeholder="Filter products..."
                        className="w-full rounded-lg border border-slate-300 bg-white py-1.5 pl-8 pr-3 text-xs focus:border-[#0878D1] focus:outline-none"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => handleSelectTab('products')}
                      className="whitespace-nowrap text-xs font-semibold text-[#0878D1] hover:underline"
                    >
                      Go to All Products &rarr;
                    </button>
                  </div>
                </div>

                <div className="mt-4 overflow-x-auto">
                  <table className="min-w-full divide-y divide-slate-100 text-sm">
                    <thead className="bg-slate-50 text-left text-xs font-bold uppercase tracking-wider text-slate-500">
                      <tr>
                        <th scope="col" className="px-4 py-3">Product</th>
                        <th scope="col" className="px-4 py-3">Category / Brand</th>
                        <th scope="col" className="px-4 py-3">Public URL</th>
                        <th scope="col" className="w-px whitespace-nowrap px-4 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {products
                        .filter((p) => {
                          if (!seoSearch.trim()) return true;
                          const q = seoSearch.trim().toLowerCase();
                          return (
                            p.name.toLowerCase().includes(q) ||
                            p.slug.toLowerCase().includes(q) ||
                            (p.sku || '').toLowerCase().includes(q)
                          );
                        })
                        .slice(0, 15)
                        .map((p) => (
                          <tr key={p.id} className="transition-colors hover:bg-slate-50/70">
                            <td className="px-4 py-3 align-middle font-semibold text-slate-900">
                              <span className="line-clamp-2 max-w-[260px]">{p.name}</span>
                            </td>
                            <td className="px-4 py-3 align-middle text-xs text-slate-600">
                              <span className="whitespace-nowrap">
                                {[p.category?.name, p.brand?.name].filter(Boolean).join(' • ') || '—'}
                              </span>
                            </td>
                            <td
                              title={`/products/${p.slug}`}
                              className="max-w-[240px] truncate px-4 py-3 align-middle font-mono text-xs text-slate-500"
                            >
                              /products/{p.slug}
                            </td>
                            <td className="w-px whitespace-nowrap px-4 py-3 text-right align-middle">
                              <div className="inline-flex items-center justify-end gap-2">
                                <Link
                                  to={`/products/${p.slug}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-[#0878D1] hover:text-[#0878D1]"
                                >
                                  <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                  <span>View</span>
                                </Link>
                                <button
                                  type="button"
                                  onClick={() => void openEditProduct(p.id, 'seo')}
                                  className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#0878D1] transition-colors hover:border-[#0878D1] hover:bg-[#EBF5FF]"
                                >
                                  <FileText className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                  <span>Edit SEO / AEO / GEO</span>
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 9: SETTINGS */}
          {tab === 'settings' && (
            <div className="mt-6 grid gap-6 lg:grid-cols-2">
              <section className="rounded-2xl border border-slate-200 bg-white p-6">
                <h2 className="flex items-center gap-2 font-display text-lg font-bold text-[#0B1F33]">
                  <Settings className="h-5 w-5 text-[#0878D1]" aria-hidden="true" />
                  <span>Storefront &amp; Contact Configuration</span>
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Read-only runtime environment configuration currently loaded by the frontend bundle.
                </p>
                <dl className="mt-4 divide-y divide-slate-100 text-sm">
                  <div className="flex items-center justify-between py-2.5">
                    <dt className="text-slate-500">Public Site URL</dt>
                    <dd className="font-mono text-xs font-semibold text-slate-900">{siteConfig.siteUrl}</dd>
                  </div>
                  <div className="flex items-center justify-between py-2.5">
                    <dt className="text-slate-500">Support Phone (`VITE_CONTACT_PHONE`)</dt>
                    <dd className="text-xs font-semibold text-slate-900">{siteConfig.contactPhone || 'Not configured'}</dd>
                  </div>
                  <div className="flex items-center justify-between py-2.5">
                    <dt className="text-slate-500">Support Email (`VITE_CONTACT_EMAIL`)</dt>
                    <dd className="text-xs font-semibold text-slate-900">{siteConfig.contactEmail || 'Not configured'}</dd>
                  </div>
                  <div className="flex items-center justify-between py-2.5">
                    <dt className="text-slate-500">WhatsApp (`VITE_WHATSAPP_NUMBER`)</dt>
                    <dd className="text-xs font-semibold text-slate-900">{siteConfig.whatsappNumber || 'Not configured'}</dd>
                  </div>
                </dl>
              </section>

              <section className="rounded-2xl border border-slate-200 bg-white p-6">
                <h2 className="font-display text-lg font-bold text-[#0B1F33]">
                  Admin Account &amp; Future Extensions
                </h2>
                <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                  Signed in as <strong>{user.fullName}</strong> ({user.email}). To update your password or mobile number, visit your Account page.
                </p>
                <div className="mt-4 flex flex-wrap gap-2.5">
                  <Link
                    to="/account"
                    className="inline-flex items-center rounded-xl bg-[#0878D1] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0663AE]"
                  >
                    Open Account &amp; Security
                  </Link>
                  <Link
                    to="/"
                    className="inline-flex items-center rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:border-[#0878D1]"
                  >
                    Open Storefront
                  </Link>
                </div>
                <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-600">
                  <p className="font-semibold text-slate-800">Note on Persistent Settings</p>
                  <p className="mt-1">
                    To edit contact details, homepage banners, or global FAQ entries directly from this Settings tab without redeploying environment variables, add a `site_settings` PostgreSQL table and `GET/PUT /api/admin/settings` endpoint.
                  </p>
                </div>
              </section>
            </div>
          )}

          {/* ORDER DETAIL MODAL */}
          {selectedOrder && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
              <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
                <div className="flex items-start justify-between border-b border-slate-200 pb-4">
                  <div>
                    <p className="font-mono text-lg font-bold text-slate-950">{selectedOrder.orderNumber}</p>
                    <p className="text-xs text-slate-500">
                      {selectedOrder.customerName} â€¢ {selectedOrder.mobileNumber}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedOrder(null)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-[#0B1F33] hover:border-[#0878D1] hover:text-[#0878D1]"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Back to Orders</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedOrder(null)}
                      aria-label="Close order details"
                      className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  </div>
                </div>
                <div className="mt-4 space-y-3 text-sm">
                  <p className="text-xs text-slate-600">
                    <strong>Shipping Address:</strong> {selectedOrder.shippingAddress}, {selectedOrder.cityArea} ({selectedOrder.pincode})
                  </p>
                  {selectedOrder.notes && (
                    <p className="text-xs text-slate-600">
                      <strong>Notes:</strong> {selectedOrder.notes}
                    </p>
                  )}
                  {(selectedOrder.razorpayOrderId || selectedOrder.razorpayPaymentId) && (
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700">
                      {selectedOrder.razorpayOrderId && (
                        <p>
                          <strong>Razorpay Order ID:</strong>{' '}
                          <span className="font-mono">{selectedOrder.razorpayOrderId}</span>
                        </p>
                      )}
                      {selectedOrder.razorpayPaymentId && (
                        <p className="mt-1">
                          <strong>Razorpay Payment ID:</strong>{' '}
                          <span className="font-mono text-[#047857]">{selectedOrder.razorpayPaymentId}</span>
                        </p>
                      )}
                      {selectedOrder.paidAt && (
                        <p className="mt-1 text-slate-500">
                          Paid on {new Date(selectedOrder.paidAt).toLocaleString('en-IN')}
                        </p>
                      )}
                    </div>
                  )}
                  <div className="border-t border-slate-200 pt-2">
                    <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                      Ordered Products ({selectedOrder.items.reduce((sum, x) => sum + x.quantity, 0)})
                    </p>
                    <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white">
                      {selectedOrder.items.map((it) => {
                        const imgSrc = it.productImageUrl || '/images/cat-domestic.webp';
                        const imgAlt = it.productImageAlt || it.productName;
                        return (
                          <li key={it.id} className="flex items-center justify-between gap-3 p-3 text-xs">
                            <div className="flex min-w-0 items-center gap-3">
                              <button
                                type="button"
                                onClick={() =>
                                  setPreviewOrderImage({
                                    url: imgSrc,
                                    alt: imgAlt,
                                    name: it.productName,
                                    slug: it.productSlug,
                                    unitPrice: it.unitPrice,
                                  })
                                }
                                aria-label={`View image of ${it.productName}`}
                                title="Click to view product image"
                                className="group relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-50 p-1 transition hover:border-[#0878D1]"
                              >
                                <img src={imgSrc} alt={imgAlt} className="h-full w-full object-contain" />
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
                                      className="inline-flex items-center gap-1 font-semibold text-[#0878D1] hover:underline"
                                    >
                                      <span className="truncate">{it.productName}</span>
                                      <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                                    </Link>
                                  ) : (
                                    <p className="font-semibold text-slate-900">{it.productName}</p>
                                  )}
                                  {it.variantLabel && (
                                    <span className="inline-block rounded bg-[#EBF5FF] px-1.5 py-0.5 text-[10px] font-semibold text-[#0878D1]">
                                      {it.variantLabel}
                                    </span>
                                  )}
                                </div>

                                <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-slate-500">
                                  <span>
                                    Qty: <strong className="text-slate-800">{it.quantity}</strong>
                                  </span>
                                  <span>â€¢</span>
                                  <span>
                                    Price:{' '}
                                    <strong className="text-slate-800">
                                      {it.unitPrice != null
                                        ? `â‚¹${it.unitPrice.toLocaleString('en-IN')}`
                                        : 'On Enquiry'}
                                    </strong>
                                  </span>
                                  {it.sku && (
                                    <>
                                      <span>â€¢</span>
                                      <span>SKU: {it.sku}</span>
                                    </>
                                  )}
                                </div>

                                <div className="mt-1.5 flex flex-wrap items-center gap-3">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setPreviewOrderImage({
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
                                    View Image
                                  </button>
                                  {it.productSlug && (
                                    <Link
                                      to={`/products/${it.productSlug}`}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0878D1] hover:underline"
                                    >
                                      <span>Open Product</span>
                                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                                    </Link>
                                  )}
                                </div>
                              </div>
                            </div>

                            <div className="shrink-0 text-right">
                              <p className="text-sm font-bold text-[#0B1F33]">
                                {it.lineTotal != null
                                  ? `â‚¹${it.lineTotal.toLocaleString('en-IN')}`
                                  : it.unitPrice != null
                                    ? `â‚¹${(it.unitPrice * it.quantity).toLocaleString('en-IN')}`
                                    : 'Confirm'}
                              </p>
                              {it.unitPrice != null && (
                                <p className="text-[11px] text-slate-400">
                                  â‚¹{it.unitPrice.toLocaleString('en-IN')} Ã— {it.quantity}
                                </p>
                              )}
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 pb-3">
                      <div className="flex items-center gap-2">
                        <Truck className="h-4 w-4 text-[#0878D1]" aria-hidden="true" />
                        <p className="text-xs font-bold uppercase tracking-wider text-[#0B1F33]">
                          Dispatch &amp; Status Management
                        </p>
                      </div>

                      {/* Quick workflow stage actions */}
                      <div className="flex flex-wrap items-center gap-1.5">
                        {selectedOrder.orderStatus !== 'confirmed' &&
                          selectedOrder.orderStatus !== 'dispatched' &&
                          selectedOrder.orderStatus !== 'delivered' &&
                          selectedOrder.orderStatus !== 'cancelled' && (
                            <button
                              type="button"
                              disabled={dispatchSaving}
                              onClick={() => void saveOrderDispatchModal('confirmed')}
                              className="rounded-lg bg-[#EBF5FF] px-2.5 py-1 text-[11px] font-semibold text-[#0878D1] hover:bg-[#BAE6FD] disabled:opacity-60"
                            >
                              Confirm Order
                            </button>
                          )}
                        {selectedOrder.orderStatus !== 'dispatched' &&
                          selectedOrder.orderStatus !== 'delivered' &&
                          selectedOrder.orderStatus !== 'cancelled' && (
                            <button
                              type="button"
                              disabled={dispatchSaving}
                              onClick={() => void saveOrderDispatchModal('dispatched')}
                              className="rounded-lg bg-amber-100 px-2.5 py-1 text-[11px] font-semibold text-amber-900 hover:bg-amber-200 disabled:opacity-60"
                            >
                              Mark Dispatched
                            </button>
                          )}
                        {selectedOrder.orderStatus !== 'delivered' &&
                          selectedOrder.orderStatus !== 'cancelled' && (
                            <button
                              type="button"
                              disabled={dispatchSaving}
                              onClick={() => void saveOrderDispatchModal('delivered')}
                              className="rounded-lg bg-[#ECFDF5] px-2.5 py-1 text-[11px] font-semibold text-[#047857] ring-1 ring-[#059669]/30 hover:bg-emerald-100 disabled:opacity-60"
                            >
                              Mark Delivered
                            </button>
                          )}
                        {selectedOrder.paymentStatus !== 'paid' &&
                          selectedOrder.orderStatus !== 'cancelled' && (
                            <button
                              type="button"
                              disabled={dispatchSaving}
                              onClick={() => void saveOrderDispatchModal(undefined, 'paid')}
                              className="rounded-lg bg-white px-2.5 py-1 text-[11px] font-semibold text-[#0B1F33] ring-1 ring-slate-200 hover:border-[#059669] hover:text-[#047857] disabled:opacity-60"
                            >
                              Mark Paid
                            </button>
                          )}
                      </div>
                    </div>

                    <div className="mt-3 grid gap-3 sm:grid-cols-2">
                      <div>
                        <label htmlFor="admin-disp-status" className="block text-[11px] font-semibold text-slate-700">
                          Order Status
                        </label>
                        <select
                          id="admin-disp-status"
                          value={dispatchForm.orderStatus}
                          onChange={(e) =>
                            setDispatchForm((prev) => ({ ...prev, orderStatus: e.target.value }))
                          }
                          className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#0B1F33] focus:border-[#0878D1] focus:outline-none"
                        >
                          <option value="placed">Placed</option>
                          <option value="confirmed">Confirmed</option>
                          <option value="dispatched">Dispatched</option>
                          <option value="delivered">Delivered</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </div>

                      <div>
                        <label htmlFor="admin-disp-pay-status" className="block text-[11px] font-semibold text-slate-700">
                          Payment Status
                        </label>
                        <select
                          id="admin-disp-pay-status"
                          value={dispatchForm.paymentStatus}
                          onChange={(e) =>
                            setDispatchForm((prev) => ({ ...prev, paymentStatus: e.target.value }))
                          }
                          className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#0B1F33] focus:border-[#0878D1] focus:outline-none"
                        >
                          <option value="pending">Pending</option>
                          <option value="cod_due">COD</option>
                          <option value="paid">Paid</option>
                          <option value="failed">Failed</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </div>

                      <div>
                        <label htmlFor="admin-disp-courier" className="block text-[11px] font-semibold text-slate-700">
                          Courier / Carrier Name
                        </label>
                        <input
                          id="admin-disp-courier"
                          type="text"
                          value={dispatchForm.courierName}
                          onChange={(e) =>
                            setDispatchForm((prev) => ({ ...prev, courierName: e.target.value }))
                          }
                          placeholder="e.g., BlueDart, DTDC, Self Delivery"
                          className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-[#0B1F33] focus:border-[#0878D1] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label htmlFor="admin-disp-tracking" className="block text-[11px] font-semibold text-slate-700">
                          Tracking / AWB Number
                        </label>
                        <input
                          id="admin-disp-tracking"
                          type="text"
                          value={dispatchForm.trackingNumber}
                          onChange={(e) =>
                            setDispatchForm((prev) => ({ ...prev, trackingNumber: e.target.value }))
                          }
                          placeholder="e.g., AWB123456789"
                          className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-xs text-[#0B1F33] focus:border-[#0878D1] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="mt-3">
                      <label htmlFor="admin-disp-notes" className="block text-[11px] font-semibold text-slate-700">
                        Dispatch / Delivery Notes (shown on customer Order Details when set)
                      </label>
                      <textarea
                        id="admin-disp-notes"
                        rows={2}
                        value={dispatchForm.dispatchNotes}
                        onChange={(e) =>
                          setDispatchForm((prev) => ({ ...prev, dispatchNotes: e.target.value }))
                        }
                        placeholder="Optional courier branch, vehicle contact, or delivery instructions..."
                        className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-[#0B1F33] focus:border-[#0878D1] focus:outline-none"
                      />
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap gap-2 text-[11px] text-slate-500">
                        <span>Placed: {new Date(selectedOrder.createdAt).toLocaleDateString('en-IN')}</span>
                        {selectedOrder.confirmedAt && (
                          <span>â€¢ Confirmed: {new Date(selectedOrder.confirmedAt).toLocaleDateString('en-IN')}</span>
                        )}
                        {selectedOrder.dispatchedAt && (
                          <span>â€¢ Dispatched: {new Date(selectedOrder.dispatchedAt).toLocaleDateString('en-IN')}</span>
                        )}
                        {selectedOrder.deliveredAt && (
                          <span>â€¢ Delivered: {new Date(selectedOrder.deliveredAt).toLocaleDateString('en-IN')}</span>
                        )}
                        {selectedOrder.cancelledAt && (
                          <span className="text-rose-600">
                            â€¢ Cancelled: {new Date(selectedOrder.cancelledAt).toLocaleDateString('en-IN')}
                          </span>
                        )}
                      </div>

                      <button
                        type="button"
                        disabled={dispatchSaving}
                        onClick={() => void saveOrderDispatchModal()}
                        className="rounded-lg bg-[#0878D1] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#0663AE] disabled:opacity-60"
                      >
                        {dispatchSaving ? 'Saving...' : 'Save Dispatch & Status'}
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
                      <span className="rounded-md bg-white px-2 py-0.5 font-semibold uppercase text-slate-700 ring-1 ring-slate-200">
                        {selectedOrder.paymentMethod}
                      </span>
                      <span className="rounded-md bg-white px-2 py-0.5 font-semibold capitalize text-slate-700 ring-1 ring-slate-200">
                        Payment: {selectedOrder.paymentStatus.replace('_', ' ')}
                      </span>
                      <span className="rounded-md bg-white px-2 py-0.5 font-semibold capitalize text-slate-700 ring-1 ring-slate-200">
                        Order: {selectedOrder.orderStatus}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-medium text-slate-500">Order Total: </span>
                      <span className="font-display text-base font-bold text-[#0B1F33]">
                        {(() => {
                          const computed = selectedOrder.items.reduce(
                            (sum, x) =>
                              sum + (x.lineTotal != null ? x.lineTotal : x.unitPrice != null ? x.unitPrice * x.quantity : 0),
                            0
                          );
                          const total = selectedOrder.subtotalAmount ?? (computed > 0 ? computed : null);
                          return total != null ? `â‚¹${total.toLocaleString('en-IN')}` : 'Confirm';
                        })()}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ORDER ITEM IMAGE PREVIEW LIGHTBOX */}
          {previewOrderImage && (
            <div
              role="dialog"
              aria-modal="true"
              aria-label={previewOrderImage.name}
              onClick={() => setPreviewOrderImage(null)}
              className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl"
              >
                <div className="mb-3 flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
                  <div className="min-w-0">
                    <p className="truncate font-display text-sm font-bold text-[#0B1F33]">
                      {previewOrderImage.name}
                    </p>
                    {previewOrderImage.unitPrice != null && (
                      <p className="mt-0.5 text-xs font-semibold text-[#0878D1]">
                        Unit Price: â‚¹{previewOrderImage.unitPrice.toLocaleString('en-IN')}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => setPreviewOrderImage(null)}
                    aria-label="Close product image preview"
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                    Close
                  </button>
                </div>
                <div className="flex aspect-[4/3] items-center justify-center rounded-xl bg-slate-50 p-4">
                  <img
                    src={previewOrderImage.url}
                    alt={previewOrderImage.alt}
                    className="max-h-full max-w-full object-contain"
                  />
                </div>
                {previewOrderImage.slug && (
                  <div className="mt-3 flex justify-end">
                    <Link
                      to={`/products/${previewOrderImage.slug}`}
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
        </main>
      </div>
    </div>
  );
}
