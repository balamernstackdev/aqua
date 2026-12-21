import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  AlertTriangle,
  Archive,
  BarChart3,
  Boxes,
  CheckCircle2,
  ExternalLink,
  FileText,
  Globe,
  Layers,
  Loader2,
  Package,
  Plus,
  RefreshCw,
  Search,
  Settings,
  ShoppingCart,
  Sparkles,
  Tag,
  X,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useCatalogue } from '@/context/CatalogueContext';
import { apiFetch, apiUrl } from '@/lib/api';
import {
  fetchAdminTaxonomyCached,
  getCachedAdminTaxonomy,
  invalidateAdminProductCache,
  prefetchAdminProductCached,
  setCachedAdminTopBarMeta,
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
  AdminAccessDenied,
  AdminBreadcrumb,
  AdminPagination,
  AdminSummaryCard,
  AdminTableLoadingRow,
} from '@/components/admin/AdminUi';
import {
  ADMIN_NAV_ITEMS,
  resolveAdminTabFromSection,
  type ActivityPoint,
  type AdminB2bRow,
  type AdminBrandRow,
  type AdminCategoryRow,
  type AdminEnquiryRow,
  type AdminOrderRow,
  type AdminTab,
  type AdminUserRow,
  type AdminVariantRow,
  type EditorSection,
  type OverviewStats,
  type RecentProductSummary,
} from '@/components/admin/types';

type AdminProductRowData = AdminProductRowItem;

const ADMIN_TAB_SUBTITLES: Record<AdminTab, string> = {
  overview: 'Manage your catalogue, sales performance, and store activity.',
  analytics: 'Revenue trends, product sales breakdown, and exportable sales reports.',
  products: 'Manage catalogue products, pricing, categories, brands, and availability.',
  variants: 'Manage sellable product variants, SKUs, and attribute combinations.',
  categories: 'Manage water treatment categories, slugs, and hierarchy.',
  brands: 'Manage manufacturer brands and storefront logos.',
  orders: 'Track customer orders, payment status, and dispatch fulfillment.',
  enquiries: 'Review customer product enquiries and B2B bulk quotation requests.',
  users: 'Manage customer accounts, business profiles, and admin roles.',
  seo: 'Optimize SEO meta tags, AEO FAQ answers, and GEO AI summaries.',
  banners: 'Manage homepage hero banner slides.',
  settings: 'Storefront configuration and security settings.',
};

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
  const [initialTaxonomy] = useState(() => getCachedAdminTaxonomy());
  const [categories, setCategories] = useState<AdminCategoryRow[]>(
    initialTaxonomy?.categories ?? []
  );
  const [brands, setBrands] = useState<AdminBrandRow[]>(initialTaxonomy?.brands ?? []);
  const [taxonomyLoading, setTaxonomyLoading] = useState(!initialTaxonomy);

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
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [enquiries, setEnquiries] = useState<AdminEnquiryRow[]>([]);
  const [b2bRequests, setB2bRequests] = useState<AdminB2bRow[]>([]);
  const [enquiriesLoading, setEnquiriesLoading] = useState(true);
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
        const nextRecentOrders = Array.isArray(data.recentOrders) ? data.recentOrders : [];
        const nextRecentEnquiries = Array.isArray(data.recentEnquiries) ? data.recentEnquiries : [];
        setStats(data.stats || null);
        setActivitySeries(Array.isArray(data.activitySeries) ? data.activitySeries : []);
        setRecentOrders(nextRecentOrders);
        setRecentEnquiries(nextRecentEnquiries);
        setRecentProducts(Array.isArray(data.recentProducts) ? data.recentProducts : []);
        setCachedAdminTopBarMeta({
          newEnquiriesCount: Number(data.stats?.newEnquiries || 0),
          pendingOrdersCount: Number(data.stats?.pendingOrders || 0),
          recentEnquiries: nextRecentEnquiries,
          recentOrders: nextRecentOrders,
        });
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

  const loadCategoriesAndBrands = useCallback(async (opts?: { force?: boolean }) => {
    setTaxonomyLoading(true);
    try {
      const data = await fetchAdminTaxonomyCached(opts);
      setCategories(data.categories);
      setBrands(data.brands);
    } finally {
      setTaxonomyLoading(false);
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
    setOrdersLoading(true);
    try {
      const params = new URLSearchParams();
      if (debouncedOrderSearch.trim()) params.set('q', debouncedOrderSearch.trim());
      if (orderStatusFilter) params.set('status', orderStatusFilter);
      if (orderPaymentFilter) params.set('paymentStatus', orderPaymentFilter);
      const res = await apiFetch(`/api/admin/orders?${params.toString()}`, { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        setOrders(data.items || []);
      }
    } finally {
      setOrdersLoading(false);
    }
  }, [debouncedOrderSearch, orderStatusFilter, orderPaymentFilter]);

  const loadEnquiries = useCallback(async () => {
    setEnquiriesLoading(true);
    try {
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
    } finally {
      setEnquiriesLoading(false);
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
  }, [isAdmin, loadOverview, chartDays]);

  useEffect(() => {
    if (!isAdmin) return;
    void loadCategoriesAndBrands();
  }, [isAdmin, loadCategoriesAndBrands]);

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
      void loadCategoriesAndBrands({ force: true });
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
      void loadCategoriesAndBrands({ force: true });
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
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, ...patch } : o)));
    try {
      const res = await apiFetch(`/api/admin/orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      });
      if (!res.ok) {
        const errJson = await res.json().catch(() => null);
        setOrders(prevOrders);
        notify('err', errJson?.error || 'Failed to update order status.');
        return false;
      }
      const data = await res.json().catch(() => null);
      const updatedFields = data?.order ?? patch;
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, ...updatedFields } : o)));
      notify('ok', 'Order dispatch & status updated.');
      markOverviewActivityChanged();
      return true;
    } catch {
      setOrders(prevOrders);
      notify('err', 'Network error while updating order status.');
      return false;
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

  if (!user || !isAdmin) {
    return (
      <AdminAccessDenied
        redirectPath="/admin"
        description={
          !user
            ? 'Sign in with an administrator account to manage products, variants, orders, enquiries, and user roles.'
            : `Your account (${user.email}) has the Customer role. Administrator privileges are required to access the Admin Console.`
        }
      />
    );
  }

  const activeNavLabel = ADMIN_NAV_ITEMS.find((i) => i.id === tab)?.label || 'Admin';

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
          <AdminBreadcrumb
            items={
              tab === 'overview'
                ? [{ label: 'Admin', to: '/admin' }, { label: 'Overview' }]
                : [{ label: 'Admin', to: '/admin' }, { label: activeNavLabel }]
            }
          />

          {/* Page Heading + Action Buttons */}
          {tab === 'overview' ? (
            <div className="mt-2 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="font-display text-2xl font-bold tracking-tight text-[#0B1F33] sm:text-3xl">
                  Overview
                </h1>
                <p className="mt-1 text-sm text-slate-600">
                  {ADMIN_TAB_SUBTITLES.overview}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <Link
                  to="/admin/analytics"
                  className="admin-btn-secondary"
                >
                  <BarChart3 className="h-3.5 w-3.5 text-[#0878D1]" aria-hidden="true" />
                  <span>Analytics &amp; Reports</span>
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    void loadOverview();
                    void loadCategoriesAndBrands({ force: true });
                    notify('ok', 'Overview refreshed from PostgreSQL.');
                  }}
                  className="admin-btn-secondary"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Refresh</span>
                </button>
                <button
                  type="button"
                  onClick={openCreateProduct}
                  className="admin-btn-primary"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Add Product</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="mt-2 flex flex-wrap items-center justify-between gap-4 border-b border-slate-200/80 pb-5">
              <div>
                <h1 className="font-display text-2xl font-bold tracking-tight text-[#0B1F33] sm:text-3xl">
                  {activeNavLabel}
                </h1>
                <p className="mt-1 text-sm text-slate-600">
                  {ADMIN_TAB_SUBTITLES[tab]}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    void loadOverview();
                    void loadCategoriesAndBrands({ force: true });
                    if (tab === 'products' || tab === 'seo') void loadProducts();
                    if (tab === 'variants') void loadVariants();
                    if (tab === 'orders') void loadOrders();
                    if (tab === 'enquiries') void loadEnquiries();
                    if (tab === 'users') void loadUsers();
                    notify('ok', 'Data refreshed.');
                  }}
                  className="admin-btn-secondary"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Refresh</span>
                </button>
                <button
                  type="button"
                  onClick={openCreateProduct}
                  className="admin-btn-primary"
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
                  value={stats ? stats.totalProducts : '—'}
                  subtitle={
                    stats
                      ? `${stats.activeProducts} active · ${stats.totalVariants} variants`
                      : undefined
                  }
                  icon={Boxes}
                  accent="blue"
                  loading={overviewLoading && !stats}
                  onClick={() => handleSelectTab('products')}
                />
                <AdminMetricCard
                  title="Categories"
                  value={stats ? stats.totalCategories : '—'}
                  icon={Layers}
                  accent="green"
                  loading={overviewLoading && !stats}
                  onClick={() => handleSelectTab('categories')}
                />
                <AdminMetricCard
                  title="Brands"
                  value={stats ? stats.totalBrands : '—'}
                  icon={Tag}
                  accent="amber"
                  loading={overviewLoading && !stats}
                  onClick={() => handleSelectTab('brands')}
                />
                <AdminMetricCard
                  title="Orders"
                  value={stats && stats.totalOrders > 0 ? stats.totalOrders : '—'}
                  subtitle={
                    stats && stats.totalOrders > 0
                      ? stats.totalRevenue != null && stats.totalRevenue > 0
                        ? `₹${stats.totalRevenue.toLocaleString('en-IN')} gross · ${stats.pendingOrders} pending`
                        : `${stats.pendingOrders} awaiting fulfillment`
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
            <div className="mt-5 space-y-5">
              {/* Compact Summary Cards */}
              <section aria-label="Products summary" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                <AdminSummaryCard
                  label="Total Products"
                  value={stats ? stats.totalProducts : prodTotal}
                  icon={Package}
                  accent="blue"
                  active={prodStatusFilter === 'all'}
                  onClick={() => {
                    setProdStatusFilter('all');
                    setProdPage(1);
                  }}
                />
                <AdminSummaryCard
                  label="Active"
                  value={stats ? stats.activeProducts : '—'}
                  icon={CheckCircle2}
                  accent="teal"
                  active={prodStatusFilter === 'active'}
                  onClick={() => {
                    setProdStatusFilter('active');
                    setProdPage(1);
                  }}
                />
                <AdminSummaryCard
                  label="Archived"
                  value={
                    stats ? Math.max(0, stats.totalProducts - stats.activeProducts) : '—'
                  }
                  icon={Archive}
                  accent="amber"
                  active={prodStatusFilter === 'inactive'}
                  onClick={() => {
                    setProdStatusFilter('inactive');
                    setProdPage(1);
                  }}
                />
                <AdminSummaryCard
                  label="Variants"
                  value={stats ? stats.totalVariants : '—'}
                  icon={Boxes}
                  accent="slate"
                  onClick={() => handleSelectTab('variants')}
                />
              </section>

              <div className="admin-card p-4">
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
                      placeholder="Search by ID (PRO-01), name, SKU, or model..."
                      className="admin-input w-full py-2 pl-9 pr-3 text-sm"
                    />
                  </div>

                  <select
                    aria-label="Filter products by category"
                    value={prodCatFilter}
                    onChange={(e) => {
                      setProdCatFilter(Number(e.target.value));
                      setProdPage(1);
                    }}
                    className="admin-input w-full px-3 py-2 text-sm text-[#0B1F33] sm:w-auto"
                  >
                    <option value={0}>All Categories</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>

                  <select
                    aria-label="Filter products by brand"
                    value={prodBrandFilter}
                    onChange={(e) => {
                      setProdBrandFilter(Number(e.target.value));
                      setProdPage(1);
                    }}
                    className="admin-input w-full px-3 py-2 text-sm text-[#0B1F33] sm:w-auto"
                  >
                    <option value={0}>All Brands</option>
                    {brands.map((b) => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </select>

                  <div className="inline-flex rounded-xl border border-slate-200 bg-[#F5F8FC] p-1">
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
                        className={`rounded-lg px-3 py-1 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0878D1] ${
                          prodStatusFilter === val
                            ? 'bg-[#0878D1] text-white shadow-sm'
                            : 'text-slate-600 hover:text-[#0B1F33]'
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
                      className="admin-btn-secondary py-2 text-xs"
                    >
                      Clear filters
                    </button>
                  )}

                  <span className="ml-auto rounded-full bg-[#F5F8FC] px-3 py-1 text-xs font-semibold text-[#0B1F33] ring-1 ring-slate-200">
                    {prodTotal} products
                  </span>
                </div>
              </div>

              <div className="admin-card overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200 text-sm">
                  <thead className="bg-[#F5F8FC] text-left text-xs font-bold uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="whitespace-nowrap px-4 py-3">ID</th>
                      <th className="px-4 py-3">Product</th>
                      <th className="px-4 py-3">Category / Brand</th>
                      <th className="px-4 py-3">Price</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {prodLoading && products.length === 0 ? (
                      <AdminTableLoadingRow colSpan={6} label="Loading products..." />
                    ) : products.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-4 py-12 text-center text-slate-500">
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
                          onDelete={deleteProduct}
                        />
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              <AdminPagination
                page={prodPage}
                totalPages={prodTotalPages}
                total={prodTotal}
                itemLabel="products"
                disabled={prodLoading}
                onPageChange={setProdPage}
              />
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
              onSaveVariant={saveVariantDirect}
              onDeleteVariant={deleteVariantRow}
            />
          )}

          {/* TAB 3: CATEGORIES */}
          {tab === 'categories' && (
            <AdminCategoriesPanel
              categories={categories}
              loading={taxonomyLoading}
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
              loading={taxonomyLoading}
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
              loading={ordersLoading}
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
              loading={enquiriesLoading}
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
            <div className="mt-5 space-y-5">
              <section aria-label="SEO summary" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                <AdminSummaryCard
                  label="Configured"
                  value={
                    stats ? `${stats.seoConfiguredProducts} / ${stats.totalProducts}` : '—'
                  }
                  icon={FileText}
                  accent="blue"
                />
                <AdminSummaryCard
                  label="Sample Records"
                  value={stats ? stats.sampleProductsCount : '—'}
                  icon={AlertTriangle}
                  accent="amber"
                />
                <AdminSummaryCard
                  label="XML Sitemap"
                  value="sitemap.xml"
                  icon={Globe}
                  accent="teal"
                  href={apiUrl('/sitemap.xml')}
                />
                <AdminSummaryCard
                  label="GEO AI Feed"
                  value="llms.txt"
                  icon={Sparkles}
                  accent="slate"
                  href={apiUrl('/llms.txt')}
                />
              </section>

              <div className="admin-card p-5">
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
                      className="admin-btn-primary py-1.5 text-xs"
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
                        className="admin-input w-full py-1.5 pl-8 pr-3 text-xs"
                      />
                    </div>
                    <a
                      href={apiUrl('/llms-full.txt')}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 whitespace-nowrap text-xs font-semibold text-[#0F766E] hover:underline"
                    >
                      <span>llms-full.txt</span>
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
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
                    <thead className="bg-[#F5F8FC] text-left text-xs font-bold uppercase tracking-wider text-slate-500">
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
                          <tr key={p.id} className="transition-colors hover:bg-[#F5F8FC]/60">
                            <td className="px-4 py-3 align-middle font-semibold text-[#0B1F33]">
                              <span className="line-clamp-2 max-w-[260px]">{p.name}</span>
                            </td>
                            <td className="px-4 py-3 align-middle text-xs text-slate-600">
                              <span className="whitespace-nowrap">
                                {[p.category?.name, p.brand?.name].filter(Boolean).join(' · ') || '—'}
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
                                  className="admin-btn-secondary px-2.5 py-1.5 text-xs"
                                >
                                  <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                  <span>View</span>
                                </Link>
                                <button
                                  type="button"
                                  onClick={() => void openEditProduct(p.id, 'seo')}
                                  className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#0878D1] transition-colors hover:border-[#0878D1] hover:bg-[#EBF5FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0878D1]"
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
              <section className="admin-card p-6">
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
                    <dd className="font-mono text-xs font-semibold text-[#0B1F33]">{siteConfig.siteUrl}</dd>
                  </div>
                  <div className="flex items-center justify-between py-2.5">
                    <dt className="text-slate-500">Support Phone (`VITE_CONTACT_PHONE`)</dt>
                    <dd className="text-xs font-semibold text-[#0B1F33]">{siteConfig.contactPhone || 'Not configured'}</dd>
                  </div>
                  <div className="flex items-center justify-between py-2.5">
                    <dt className="text-slate-500">Support Email (`VITE_CONTACT_EMAIL`)</dt>
                    <dd className="text-xs font-semibold text-[#0B1F33]">{siteConfig.contactEmail || 'Not configured'}</dd>
                  </div>
                  <div className="flex items-center justify-between py-2.5">
                    <dt className="text-slate-500">WhatsApp (`VITE_WHATSAPP_NUMBER`)</dt>
                    <dd className="text-xs font-semibold text-[#0B1F33]">{siteConfig.whatsappNumber || 'Not configured'}</dd>
                  </div>
                </dl>
              </section>

              <section className="admin-card p-6">
                <h2 className="font-display text-lg font-bold text-[#0B1F33]">
                  Admin Account &amp; Future Extensions
                </h2>
                <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                  Signed in as <strong>{user.fullName}</strong> ({user.email}). To update your password or mobile number, visit your Account page.
                </p>
                <div className="mt-4 flex flex-wrap gap-2.5">
                  <Link
                    to="/account"
                    className="admin-btn-primary py-2 text-xs"
                  >
                    Open Account &amp; Security
                  </Link>
                  <Link
                    to="/"
                    className="admin-btn-secondary py-2 text-xs"
                  >
                    Open Storefront
                  </Link>
                </div>
                <div className="mt-5 rounded-xl border border-slate-200 bg-[#F5F8FC] p-3.5 text-xs text-slate-600">
                  <p className="font-semibold text-[#0B1F33]">Note on Persistent Settings</p>
                  <p className="mt-1">
                    To edit contact details, homepage banners, or global FAQ entries directly from this Settings tab without redeploying environment variables, add a `site_settings` PostgreSQL table and `GET/PUT /api/admin/settings` endpoint.
                  </p>
                </div>
              </section>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
