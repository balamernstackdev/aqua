import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  Archive,
  ArrowLeft,
  ArrowRight,
  Barcode,
  Boxes,
  CheckCircle2,
  ChevronDown,
  Edit3,
  ExternalLink,
  FileText,
  Info,
  Layers,
  Package,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  Star,
  Tag,
  Trash2,
  X,
  ZoomIn,
} from 'lucide-react';
import { BrandLoader } from '@/components/BrandLoader';
import { AdminSidebar } from '@/components/admin/AdminSidebar';
import { AdminTopBar } from '@/components/admin/AdminTopBar';
import {
  ADMIN_NAV_ITEMS,
  type AdminTab,
  type EditorSection,
} from '@/components/admin/types';
import { useAuth } from '@/context/AuthContext';
import { useCatalogue } from '@/context/CatalogueContext';
import { useToast } from '@/context/ToastContext';
import { apiFetch } from '@/lib/api';
import {
  fetchAdminProductCached,
  fetchAdminTopBarMetaCached,
  getCachedAdminProduct,
  getCachedAdminTopBarMeta,
  setCachedAdminProduct,
} from '@/lib/adminCache';
import { usePageMeta } from '@/lib/usePageMeta';

type DetailTab = 'overview' | 'specifications' | 'variants' | 'seo';

interface AdminProductImage {
  id: number;
  url: string;
  alt: string;
  isPrimary: boolean;
}

interface AdminProductSpecification {
  id: number;
  group: string;
  key: string;
  value: string;
}

interface AdminProductVariant {
  id: number;
  sku: string | null;
  variantName: string | null;
  attributes: Record<string, string>;
  unitPrice: number | null;
  availabilityStatus: string;
  stockQuantity: number | null;
  isDefault: boolean;
  isActive: boolean;
  displayOrder: number;
}

interface AdminProductFaqItem {
  question: string;
  answer: string;
}

interface AdminProductDetailRecord {
  id: number;
  name: string;
  slug: string;
  sku: string | null;
  modelNumber: string | null;
  categoryId: number;
  categoryName?: string;
  categorySlug?: string;
  brandId: number;
  brandName?: string;
  brandSlug?: string;
  shortDescription: string | null;
  description: string | null;
  useCases: string[];
  availabilityStatus: string;
  unitPrice: number | null;
  warrantyDetails: string | null;
  serviceDetails: string | null;
  isFeatured: boolean;
  isActive: boolean;
  isSample: boolean;
  metaTitle: string | null;
  metaDescription: string | null;
  faqItems: AdminProductFaqItem[];
  geoSummary: string | null;
  geoRegions: string | null;
  geoKeyFacts: string[];
  createdAt: string;
  updatedAt: string;
  images: AdminProductImage[];
  specifications: AdminProductSpecification[];
  variants: AdminProductVariant[];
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

const AVAILABILITY_META: Record<string, { label: string; className: string }> = {
  in_stock: { label: 'In Stock', className: 'bg-[#ECFDF5] text-[#047857]' },
  made_to_order: { label: 'Made to Order', className: 'bg-[#EBF5FF] text-[#0878D1]' },
  enquire: { label: 'On Enquiry', className: 'bg-amber-50 text-amber-800' },
  out_of_stock: { label: 'Out of Stock', className: 'bg-slate-100 text-slate-600' },
};

function formatInrPrice(amount: number | null | undefined): string {
  if (amount == null || Number.isNaN(amount) || amount <= 0) {
    return 'On Enquiry';
  }
  return `₹${amount.toLocaleString('en-IN')}`;
}

function formatDate(iso: string | null | undefined): string {
  if (!iso) return '—';
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return '—';
  return dt.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function AdminProductDetailPage() {
  const { productId } = useParams<{ productId: string }>();
  const navigate = useNavigate();
  const { user, isAdmin, loading: authLoading, signOut } = useAuth();
  const {
    categories: catalogueCategories,
    brands: catalogueBrands,
    invalidateCache: invalidateStorefrontCache,
  } = useCatalogue();
  const { showToast } = useToast();

  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [activeTab, setActiveTab] = useState<DetailTab>('overview');
  const [actionsOpen, setActionsOpen] = useState(false);
  const [imagePreview, setImagePreview] = useState<AdminProductImage | null>(null);

  const numericProductId = Number(productId);
  const initialCachedProduct =
    Number.isInteger(numericProductId) && numericProductId > 0
      ? (getCachedAdminProduct(numericProductId) as AdminProductDetailRecord | null)
      : null;

  const [product, setProduct] = useState<AdminProductDetailRecord | null>(initialCachedProduct);
  const [loading, setLoading] = useState(!initialCachedProduct);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mutating, setMutating] = useState(false);

  const [topBarMeta, setTopBarMeta] = useState<TopBarOverviewMeta>(
    () =>
      getCachedAdminTopBarMeta() || {
        newEnquiriesCount: 0,
        pendingOrdersCount: 0,
        recentEnquiries: [],
        recentOrders: [],
      }
  );

  const actionsRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Record<DetailTab, HTMLButtonElement | null>>({
    overview: null,
    specifications: null,
    variants: null,
    seo: null,
  });

  usePageMeta(
    product ? `${product.name} — Product Details — Admin` : `Product Details — Admin`,
    'View and manage product information, specifications, variants, and SEO settings.',
    `/admin/products/${productId || ''}`,
    { noIndex: true }
  );

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (actionsRef.current && !actionsRef.current.contains(e.target as Node)) {
        setActionsOpen(false);
      }
    }
    function handleEscape(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setActionsOpen(false);
        setImagePreview(null);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const loadProduct = useCallback(
    async (opts?: { force?: boolean }) => {
      const numericId = Number(productId);
      if (!productId || !Number.isInteger(numericId) || numericId <= 0) {
        setNotFound(true);
        setError('Invalid product ID.');
        setProduct(null);
        setLoading(false);
        return;
      }

      const cached = getCachedAdminProduct(numericId) as AdminProductDetailRecord | null;
      if (cached && !opts?.force) {
        setProduct(cached);
        setLoading(false);
        setNotFound(false);
        setError(null);
      } else {
        setLoading(true);
        setNotFound(false);
        setError(null);
      }

      const { product: fresh, status, error: errMsg } = await fetchAdminProductCached(numericId, {
        force: opts?.force,
      });

      if (status === 404) {
        setNotFound(true);
        setError(errMsg || 'Product not found.');
        setProduct(null);
        setLoading(false);
        return;
      }
      if (!fresh) {
        if (!cached) {
          setError(errMsg || 'Could not load product details from the database.');
          setProduct(null);
        }
        setLoading(false);
        return;
      }
      setProduct(fresh as AdminProductDetailRecord);
      setCachedAdminProduct(numericId, fresh);
      setLoading(false);
    },
    [productId]
  );

  const loadTopBarMeta = useCallback(async () => {
    const meta = await fetchAdminTopBarMetaCached();
    if (meta) setTopBarMeta(meta);
  }, []);

  useEffect(() => {
    if (!authLoading && isAdmin) {
      setActiveTab('overview');
      void loadProduct();
      void loadTopBarMeta();
    } else if (!authLoading && !isAdmin) {
      setLoading(false);
    }
  }, [authLoading, isAdmin, loadProduct, loadTopBarMeta]);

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

  const openEditorForSection = useCallback(
    (section: EditorSection = 'basic') => {
      if (!product) return;
      setActionsOpen(false);
      const secQuery = section !== 'basic' ? `section=${encodeURIComponent(section)}&` : '';
      navigate(`/admin/products/${product.id}/edit?${secQuery}from=detail`);
    },
    [navigate, product]
  );

  async function handleQuickPatch(patch: { isActive?: boolean; isFeatured?: boolean }) {
    if (!product || mutating) return;
    setActionsOpen(false);
    const prev = product;
    setMutating(true);
    setProduct({ ...product, ...patch });
    try {
      const res = await apiFetch(`/api/admin/products/${product.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setProduct(prev);
        showToast({
          tone: 'error',
          title: 'Update failed',
          description: data?.error || 'Could not update product.',
        });
        return;
      }
      invalidateStorefrontCache();
      showToast({
        tone: 'success',
        title:
          typeof patch.isActive === 'boolean'
            ? patch.isActive
              ? 'Product activated'
              : 'Product archived'
            : patch.isFeatured
              ? 'Marked as featured'
              : 'Removed from featured',
        description: product.name,
      });
    } catch {
      setProduct(prev);
      showToast({
        tone: 'error',
        title: 'Network error',
        description: 'Could not reach the server.',
      });
    } finally {
      setMutating(false);
    }
  }

  async function handleDeleteProduct() {
    if (!product || mutating) return;
    setActionsOpen(false);
    const confirmed = window.confirm(
      `Permanently delete "${product.name}" and all its variants/specifications?`
    );
    if (!confirmed) return;

    setMutating(true);
    try {
      const res = await apiFetch(`/api/admin/products/${product.id}?hard=true`, {
        method: 'DELETE',
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        showToast({
          tone: 'error',
          title: 'Could not delete product',
          description: data?.error || 'Please try again.',
        });
        return;
      }
      invalidateStorefrontCache();
      showToast({
        tone: 'info',
        title: 'Product deleted',
        description: product.name,
      });
      navigate('/admin/products');
    } catch {
      showToast({
        tone: 'error',
        title: 'Network error',
        description: 'Could not delete product.',
      });
    } finally {
      setMutating(false);
    }
  }

  const categoryName = useMemo(() => {
    if (!product) return '';
    return (
      product.categoryName ||
      catalogueCategories.find((c) => c.id === product.categoryId)?.name ||
      `Category #${product.categoryId}`
    );
  }, [product, catalogueCategories]);

  const brandName = useMemo(() => {
    if (!product) return '';
    return (
      product.brandName ||
      catalogueBrands.find((b) => b.id === product.brandId)?.name ||
      `Brand #${product.brandId}`
    );
  }, [product, catalogueBrands]);

  const groupedSpecs = useMemo(() => {
    if (!product?.specifications?.length) return [];
    const map = new Map<string, AdminProductSpecification[]>();
    for (const spec of product.specifications) {
      const groupName = spec.group?.trim() || 'General';
      const list = map.get(groupName);
      if (list) {
        list.push(spec);
      } else {
        map.set(groupName, [spec]);
      }
    }
    return Array.from(map.entries());
  }, [product]);

  const topBarUser = useMemo(
    () => ({
      fullName: user?.fullName || 'Admin',
      email: user?.email || '',
    }),
    [user?.fullName, user?.email]
  );

  const tabs: Array<{ id: DetailTab; label: string }> = useMemo(
    () => [
      { id: 'overview', label: 'Overview' },
      {
        id: 'specifications',
        label: `Specifications (${product?.specifications.length ?? 0})`,
      },
      {
        id: 'variants',
        label: `Variants (${product?.variants.length ?? 0})`,
      },
      { id: 'seo', label: 'SEO' },
    ],
    [product?.specifications.length, product?.variants.length]
  );

  function handleTabKeyDown(e: React.KeyboardEvent<HTMLButtonElement>, currentIdx: number) {
    let nextIdx = currentIdx;
    if (e.key === 'ArrowRight') {
      nextIdx = (currentIdx + 1) % tabs.length;
    } else if (e.key === 'ArrowLeft') {
      nextIdx = (currentIdx - 1 + tabs.length) % tabs.length;
    } else if (e.key === 'Home') {
      nextIdx = 0;
    } else if (e.key === 'End') {
      nextIdx = tabs.length - 1;
    } else {
      return;
    }
    e.preventDefault();
    const nextTab = tabs[nextIdx].id;
    setActiveTab(nextTab);
    tabRefs.current[nextTab]?.focus();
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
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <ShieldAlert className="mx-auto h-10 w-10 text-[#FF4208]" aria-hidden="true" />
          <h1 className="mt-4 font-display text-xl font-bold text-[#0B1F33]">
            Admin access required
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Please sign in with an administrator account to view product details.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              to={`/auth/signin?redirect=${encodeURIComponent(`/admin/products/${productId || ''}`)}`}
              className="rounded-xl bg-[#0878D1] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0663AE]"
            >
              Sign In
            </Link>
            <Link
              to="/"
              className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:border-[#0878D1]"
            >
              Back Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const primaryImage =
    product?.images?.find((img) => img.isPrimary) ||
    product?.images?.[0] ||
    null;
  const primaryImgUrl = primaryImage?.url || '/images/cat-domestic.webp';
  const primaryImgAlt = primaryImage?.alt || product?.name || 'Product image';
  const availability = product
    ? AVAILABILITY_META[product.availabilityStatus] || {
        label: product.availabilityStatus.replace(/_/g, ' '),
        className: 'bg-slate-100 text-slate-600',
      }
    : null;

  return (
    <div className="admin-shell flex min-h-screen bg-[#F5F8FC] text-[#0B1F33]">
      <AdminSidebar
        activeTab="products"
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
          activeTab="products"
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
          className="mx-auto w-full max-w-[1400px] flex-1 px-4 py-6 sm:px-6 lg:px-8"
        >
          {/* Breadcrumb + Back Link */}
          <nav
            aria-label="Product breadcrumb"
            className="flex flex-wrap items-center gap-2 text-xs text-slate-500 sm:text-sm"
          >
            <Link
              to="/admin"
              className="font-medium text-slate-500 transition-colors hover:text-[#0878D1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0878D1]"
            >
              Admin
            </Link>
            <span className="text-slate-300" aria-hidden="true">
              /
            </span>
            <Link
              to="/admin/products"
              className="font-medium text-slate-500 transition-colors hover:text-[#0878D1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0878D1]"
            >
              Products
            </Link>
            <span className="text-slate-300" aria-hidden="true">
              /
            </span>
            <span className="truncate font-semibold text-[#0B1F33]">
              {product ? product.name : loading ? 'Loading...' : `Product #${productId || ''}`}
            </span>
          </nav>

          <div className="mt-2">
            <Link
              to="/admin/products"
              className="inline-flex items-center gap-1.5 rounded-lg py-1 text-xs font-semibold text-[#0878D1] transition-colors hover:text-[#0663AE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0878D1] sm:text-sm"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Products</span>
            </Link>
          </div>

          {loading ? (
            <div className="mt-6">
              <BrandLoader label="Loading product details..." />
            </div>
          ) : notFound || error || !product ? (
            <section className="mt-6 rounded-2xl border border-slate-200/90 bg-white p-8 text-center shadow-sm sm:p-12">
              {notFound ? (
                <Package className="mx-auto h-11 w-11 text-slate-300" aria-hidden="true" />
              ) : (
                <AlertCircle className="mx-auto h-11 w-11 text-[#FF4208]" aria-hidden="true" />
              )}
              <h1 className="mt-4 font-display text-xl font-bold text-[#0B1F33]">
                {notFound ? 'Product not found' : 'Unable to load product'}
              </h1>
              <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-600">
                {error || 'The requested product record does not exist or may have been removed.'}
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
                    onClick={() => void loadProduct()}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-[#0B1F33] hover:border-[#0878D1] hover:text-[#0878D1]"
                  >
                    <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Retry</span>
                  </button>
                )}
              </div>
            </section>
          ) : (
            <div className="mt-3 space-y-6">
              {/* Page Title & Primary Controls */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="font-display text-2xl font-bold tracking-tight text-[#0B1F33] sm:text-3xl">
                  Product Details
                </h1>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => openEditorForSection('basic')}
                    className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-[#0878D1] px-4 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#0663AE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0878D1] focus-visible:ring-offset-2 sm:text-sm"
                  >
                    <Edit3 className="h-4 w-4" aria-hidden="true" />
                    <span>Edit Product</span>
                  </button>

                  <div ref={actionsRef} className="relative">
                    <button
                      type="button"
                      disabled={mutating}
                      aria-haspopup="menu"
                      aria-expanded={actionsOpen}
                      onClick={() => setActionsOpen((prev) => !prev)}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#0B1F33] shadow-sm transition-colors hover:border-[#0878D1]/50 hover:text-[#0878D1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0878D1] disabled:opacity-60 sm:text-sm"
                    >
                      <span>Actions</span>
                      <ChevronDown className="h-4 w-4 text-slate-500" aria-hidden="true" />
                    </button>

                    {actionsOpen && (
                      <div
                        role="menu"
                        aria-label="Product actions"
                        className="absolute right-0 top-full z-40 mt-2 w-56 overflow-hidden rounded-2xl border border-slate-200 bg-white py-1.5 text-xs font-medium text-slate-700 shadow-xl"
                      >
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => openEditorForSection('specs')}
                          className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left hover:bg-slate-50 hover:text-[#0878D1]"
                        >
                          <FileText className="h-4 w-4 text-slate-400" aria-hidden="true" />
                          <span>Edit Specifications</span>
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => openEditorForSection('variants')}
                          className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left hover:bg-slate-50 hover:text-[#0878D1]"
                        >
                          <Boxes className="h-4 w-4 text-slate-400" aria-hidden="true" />
                          <span>Edit Variants</span>
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => openEditorForSection('seo')}
                          className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left hover:bg-slate-50 hover:text-[#0878D1]"
                        >
                          <Sparkles className="h-4 w-4 text-slate-400" aria-hidden="true" />
                          <span>Edit SEO &amp; Content</span>
                        </button>

                        <div className="my-1 border-t border-slate-100" role="separator" />

                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => void handleQuickPatch({ isActive: !product.isActive })}
                          className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left hover:bg-slate-50 hover:text-[#0878D1]"
                        >
                          <Archive className="h-4 w-4 text-slate-400" aria-hidden="true" />
                          <span>{product.isActive ? 'Archive Product' : 'Activate Product'}</span>
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => void handleQuickPatch({ isFeatured: !product.isFeatured })}
                          className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left hover:bg-slate-50 hover:text-[#0878D1]"
                        >
                          <Star
                            className={`h-4 w-4 ${
                              product.isFeatured ? 'fill-amber-500 text-amber-500' : 'text-slate-400'
                            }`}
                            aria-hidden="true"
                          />
                          <span>
                            {product.isFeatured ? 'Remove Featured' : 'Mark as Featured'}
                          </span>
                        </button>

                        <Link
                          to={`/products/${product.slug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          role="menuitem"
                          onClick={() => setActionsOpen(false)}
                          className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left hover:bg-slate-50 hover:text-[#0878D1]"
                        >
                          <ExternalLink className="h-4 w-4 text-slate-400" aria-hidden="true" />
                          <span>Open Public Page</span>
                        </Link>

                        <div className="my-1 border-t border-slate-100" role="separator" />

                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => void handleDeleteProduct()}
                          className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left font-semibold text-[#FF4208] hover:bg-orange-50"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                          <span>Delete Product</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Product Summary Card */}
              <section
                aria-label="Product summary"
                className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-[0_1px_3px_rgba(15,23,42,0.04)] sm:p-5"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
                  <button
                    type="button"
                    onClick={() =>
                      setImagePreview(
                        primaryImage || {
                          id: 0,
                          url: primaryImgUrl,
                          alt: primaryImgAlt,
                          isPrimary: true,
                        }
                      )
                    }
                    aria-label={`Preview image for ${product.name}`}
                    className="group relative flex h-28 w-full shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-2 transition-colors hover:border-[#0878D1] sm:h-28 sm:w-36"
                  >
                    <img
                      src={primaryImgUrl}
                      alt={primaryImgAlt}
                      className="h-full w-full object-contain"
                    />
                    <span className="absolute inset-0 flex items-center justify-center bg-[#0B1F33]/35 opacity-0 transition-opacity group-hover:opacity-100">
                      <ZoomIn className="h-5 w-5 text-white" aria-hidden="true" />
                    </span>
                  </button>

                  <div className="min-w-0 flex-1">
                    <h2 className="font-display text-xl font-bold tracking-tight text-[#0B1F33] sm:text-2xl">
                      {product.name}
                    </h2>

                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-600 sm:text-sm">
                      <span className="inline-flex items-center gap-1.5">
                        <Layers className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                        <span>
                          Category:{' '}
                          <strong className="font-semibold text-[#0B1F33]">{categoryName}</strong>
                        </span>
                      </span>

                      <span className="hidden text-slate-300 sm:inline" aria-hidden="true">
                        |
                      </span>

                      <span className="inline-flex items-center gap-1.5">
                        <Tag className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                        <span>
                          Brand:{' '}
                          <strong className="font-semibold text-[#0B1F33]">{brandName}</strong>
                        </span>
                      </span>

                      <span className="hidden text-slate-300 sm:inline" aria-hidden="true">
                        |
                      </span>

                      <span className="inline-flex items-center gap-1.5">
                        <Barcode className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                        <span>
                          SKU:{' '}
                          <strong className="font-mono font-semibold text-[#0B1F33]">
                            {product.sku || '—'}
                          </strong>
                        </span>
                      </span>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-2.5">
                      <span className="font-display text-xl font-bold text-[#0B1F33] sm:text-2xl">
                        {formatInrPrice(product.unitPrice)}
                      </span>

                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                          product.isActive
                            ? 'bg-[#ECFDF5] text-[#047857]'
                            : 'bg-slate-200 text-slate-700'
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            product.isActive ? 'bg-[#059669]' : 'bg-slate-500'
                          }`}
                          aria-hidden="true"
                        />
                        <span>{product.isActive ? 'Active' : 'Archived'}</span>
                      </span>

                      {availability && (
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${availability.className}`}
                        >
                          {availability.label}
                        </span>
                      )}

                      {product.isFeatured && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800">
                          <Star className="h-3 w-3 fill-amber-500 text-amber-500" aria-hidden="true" />
                          <span>Featured</span>
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </section>

              {/* Tabs */}
              <div className="border-b border-slate-200">
                <div
                  role="tablist"
                  aria-label="Product detail sections"
                  className="no-scrollbar -mb-px flex gap-1 overflow-x-auto sm:gap-2"
                >
                  {tabs.map((tabItem, idx) => {
                    const isSelected = activeTab === tabItem.id;
                    return (
                      <button
                        key={tabItem.id}
                        ref={(el) => {
                          tabRefs.current[tabItem.id] = el;
                        }}
                        id={`tab-${tabItem.id}`}
                        type="button"
                        role="tab"
                        aria-selected={isSelected}
                        aria-controls={`panel-${tabItem.id}`}
                        tabIndex={isSelected ? 0 : -1}
                        onClick={() => setActiveTab(tabItem.id)}
                        onKeyDown={(e) => handleTabKeyDown(e, idx)}
                        className={`min-h-[44px] shrink-0 whitespace-nowrap border-b-2 px-4 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0878D1] ${
                          isSelected
                            ? 'border-[#0878D1] text-[#0878D1]'
                            : 'border-transparent text-slate-600 hover:border-slate-300 hover:text-[#0B1F33]'
                        }`}
                      >
                        {tabItem.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* TAB 1: OVERVIEW */}
              {activeTab === 'overview' && (
                <div
                  id="panel-overview"
                  role="tabpanel"
                  aria-labelledby="tab-overview"
                  className="grid items-start gap-5 lg:grid-cols-12"
                >
                  {/* LEFT COLUMN */}
                  <div className="space-y-5 lg:col-span-6">
                    {/* Product Information Panel */}
                    <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
                      <h3 className="flex items-center gap-2 text-base font-bold text-[#0B1F33]">
                        <Info className="h-4 w-4 text-[#0878D1]" aria-hidden="true" />
                        <span>Product Information</span>
                      </h3>

                      <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center">
                        <button
                          type="button"
                          onClick={() =>
                            setImagePreview(
                              primaryImage || {
                                id: 0,
                                url: primaryImgUrl,
                                alt: primaryImgAlt,
                                isPrimary: true,
                              }
                            )
                          }
                          aria-label={`Zoom image of ${product.name}`}
                          className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-[#F8FAFC] p-2 hover:border-[#0878D1]"
                        >
                          <img
                            src={primaryImgUrl}
                            alt={primaryImgAlt}
                            className="h-full w-full object-contain"
                          />
                        </button>

                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-medium text-slate-500">Product Name</p>
                          <p className="mt-0.5 font-display text-base font-bold text-[#0B1F33] sm:text-lg">
                            {product.name}
                          </p>
                          {product.modelNumber && (
                            <p className="mt-1 text-xs text-slate-600">
                              Model: <strong className="text-[#0B1F33]">{product.modelNumber}</strong>
                            </p>
                          )}
                        </div>
                      </div>

                      {product.images.length > 1 && (
                        <div className="mt-4 border-t border-slate-100 pt-3.5">
                          <p className="text-xs font-semibold text-slate-500">
                            Gallery Images ({product.images.length})
                          </p>
                          <div className="mt-2 flex flex-wrap gap-2">
                            {product.images.map((img) => (
                              <button
                                key={img.id}
                                type="button"
                                onClick={() => setImagePreview(img)}
                                className="h-14 w-14 overflow-hidden rounded-lg border border-slate-200 bg-[#F8FAFC] p-1 hover:border-[#0878D1]"
                                aria-label={`Preview ${img.alt || product.name}`}
                              >
                                <img
                                  src={img.url}
                                  alt={img.alt || product.name}
                                  className="h-full w-full object-contain"
                                />
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {(product.shortDescription ||
                        product.description ||
                        product.useCases.length > 0 ||
                        product.warrantyDetails ||
                        product.serviceDetails) && (
                        <div className="mt-4 space-y-3 border-t border-slate-100 pt-4 text-xs leading-relaxed text-slate-700">
                          {product.shortDescription && (
                            <div>
                              <p className="font-semibold text-slate-500">Short Summary</p>
                              <p className="mt-0.5 text-sm text-[#0B1F33]">
                                {product.shortDescription}
                              </p>
                            </div>
                          )}

                          {product.description && (
                            <div>
                              <p className="font-semibold text-slate-500">Description</p>
                              <p className="mt-0.5 whitespace-pre-line text-slate-700">
                                {product.description}
                              </p>
                            </div>
                          )}

                          {product.useCases.length > 0 && (
                            <div>
                              <p className="font-semibold text-slate-500">Use Cases</p>
                              <div className="mt-1.5 flex flex-wrap gap-1.5">
                                {product.useCases.map((uc, i) => (
                                  <span
                                    key={`${uc}-${i}`}
                                    className="rounded-full bg-[#EBF5FF] px-2.5 py-0.5 text-[11px] font-semibold text-[#0878D1]"
                                  >
                                    {uc}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}

                          {(product.warrantyDetails || product.serviceDetails) && (
                            <div className="grid gap-3 sm:grid-cols-2">
                              {product.warrantyDetails && (
                                <div className="rounded-xl border border-slate-100 bg-[#F8FAFC] p-3">
                                  <p className="font-semibold text-slate-500">Warranty</p>
                                  <p className="mt-0.5 text-[#0B1F33]">{product.warrantyDetails}</p>
                                </div>
                              )}
                              {product.serviceDetails && (
                                <div className="rounded-xl border border-slate-100 bg-[#F8FAFC] p-3">
                                  <p className="font-semibold text-slate-500">Service</p>
                                  <p className="mt-0.5 text-[#0B1F33]">{product.serviceDetails}</p>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      )}
                    </section>

                    {/* Public Product Preview Panel */}
                    <section className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] sm:flex-row sm:items-center">
                      <div className="flex items-start gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-[#F8FAFC] text-[#0B1F33]">
                          <ExternalLink className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <div>
                          <h3 className="text-sm font-bold text-[#0B1F33]">
                            Public Product Preview
                          </h3>
                          <p className="mt-0.5 text-xs text-slate-600">
                            View how this product appears on the website.
                          </p>
                        </div>
                      </div>

                      <Link
                        to={`/products/${product.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-2 rounded-xl bg-[#0878D1] px-4 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#0663AE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0878D1] sm:text-sm"
                      >
                        <ExternalLink className="h-4 w-4" aria-hidden="true" />
                        <span>Open Product Page</span>
                      </Link>
                    </section>
                  </div>

                  {/* RIGHT COLUMN */}
                  <div className="space-y-5 lg:col-span-6">
                    {/* Catalogue Details Panel */}
                    <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
                      <h3 className="flex items-center gap-2 text-base font-bold text-[#0B1F33]">
                        <Layers className="h-4 w-4 text-[#0878D1]" aria-hidden="true" />
                        <span>Catalogue Details</span>
                      </h3>

                      <dl className="mt-3 divide-y divide-slate-100 text-sm">
                        <div className="flex items-center justify-between gap-4 py-2.5">
                          <dt className="text-xs font-medium text-slate-500 sm:text-sm">
                            Category
                          </dt>
                          <dd className="text-right font-semibold text-[#0B1F33]">
                            {categoryName}
                          </dd>
                        </div>

                        <div className="flex items-center justify-between gap-4 py-2.5">
                          <dt className="text-xs font-medium text-slate-500 sm:text-sm">Brand</dt>
                          <dd className="text-right font-semibold text-[#0B1F33]">{brandName}</dd>
                        </div>

                        <div className="flex items-center justify-between gap-4 py-2.5">
                          <dt className="text-xs font-medium text-slate-500 sm:text-sm">SKU</dt>
                          <dd className="text-right font-mono font-semibold text-[#0B1F33]">
                            {product.sku || '—'}
                          </dd>
                        </div>

                        {product.modelNumber && (
                          <div className="flex items-center justify-between gap-4 py-2.5">
                            <dt className="text-xs font-medium text-slate-500 sm:text-sm">
                              Model Number
                            </dt>
                            <dd className="text-right font-semibold text-[#0B1F33]">
                              {product.modelNumber}
                            </dd>
                          </div>
                        )}

                        <div className="flex items-center justify-between gap-4 py-2.5">
                          <dt className="text-xs font-medium text-slate-500 sm:text-sm">Status</dt>
                          <dd>
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-0.5 text-xs font-semibold ${
                                product.isActive
                                  ? 'bg-[#ECFDF5] text-[#047857]'
                                  : 'bg-slate-200 text-slate-700'
                              }`}
                            >
                              <span
                                className={`h-1.5 w-1.5 rounded-full ${
                                  product.isActive ? 'bg-[#059669]' : 'bg-slate-500'
                                }`}
                                aria-hidden="true"
                              />
                              <span>{product.isActive ? 'Active' : 'Archived'}</span>
                            </span>
                          </dd>
                        </div>

                        {availability && (
                          <div className="flex items-center justify-between gap-4 py-2.5">
                            <dt className="text-xs font-medium text-slate-500 sm:text-sm">
                              Availability
                            </dt>
                            <dd>
                              <span
                                className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${availability.className}`}
                              >
                                {availability.label}
                              </span>
                            </dd>
                          </div>
                        )}

                        <div className="flex items-center justify-between gap-4 py-2.5">
                          <dt className="text-xs font-medium text-slate-500 sm:text-sm">
                            Public Slug
                          </dt>
                          <dd className="max-w-[60%] truncate text-right font-mono text-xs text-slate-700">
                            /products/{product.slug}
                          </dd>
                        </div>

                        <div className="flex items-center justify-between gap-4 py-2.5">
                          <dt className="text-xs font-medium text-slate-500 sm:text-sm">
                            Last Updated
                          </dt>
                          <dd className="text-right text-xs font-medium text-slate-600">
                            {formatDate(product.updatedAt)}
                          </dd>
                        </div>
                      </dl>
                    </section>

                    {/* Specifications Summary Panel */}
                    <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
                      <h3 className="flex items-center gap-2 text-base font-bold text-[#0B1F33]">
                        <FileText className="h-4 w-4 text-[#0878D1]" aria-hidden="true" />
                        <span>Specifications</span>
                      </h3>

                      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-sm text-slate-600">
                          {product.specifications.length}{' '}
                          {product.specifications.length === 1
                            ? 'specification'
                            : 'specifications'}{' '}
                          configured
                        </p>

                        <button
                          type="button"
                          onClick={() => setActiveTab('specifications')}
                          className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-[#0878D1]/25 bg-[#F8FAFC] px-4 py-2 text-xs font-semibold text-[#0878D1] transition-colors hover:border-[#0878D1] hover:bg-[#EBF5FF]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0878D1] sm:text-sm"
                        >
                          <span>View all specifications</span>
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </section>
                  </div>
                </div>
              )}

              {/* TAB 2: SPECIFICATIONS */}
              {activeTab === 'specifications' && (
                <section
                  id="panel-specifications"
                  role="tabpanel"
                  aria-labelledby="tab-specifications"
                  className="space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
                    <div>
                      <h3 className="font-display text-lg font-bold text-[#0B1F33]">
                        Technical Specifications ({product.specifications.length})
                      </h3>
                      <p className="mt-0.5 text-xs text-slate-500">
                        Specifications stored in PostgreSQL for {product.name}.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => openEditorForSection('specs')}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#0878D1] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0663AE]"
                    >
                      <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Edit Specifications</span>
                    </button>
                  </div>

                  {groupedSpecs.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
                      <FileText className="mx-auto h-9 w-9 text-slate-300" aria-hidden="true" />
                      <p className="mt-3 text-sm font-semibold text-[#0B1F33]">
                        No specifications configured
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        Add technical specifications in the product editor to display them here.
                      </p>
                    </div>
                  ) : (
                    <div className="grid gap-4 lg:grid-cols-2">
                      {groupedSpecs.map(([groupName, rows]) => (
                        <div
                          key={groupName}
                          className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]"
                        >
                          <div className="border-b border-slate-100 bg-[#F8FAFC] px-5 py-3">
                            <h4 className="text-xs font-bold uppercase tracking-wider text-[#0878D1]">
                              {groupName} ({rows.length})
                            </h4>
                          </div>
                          <dl className="divide-y divide-slate-100 px-5 text-sm">
                            {rows.map((spec) => (
                              <div
                                key={spec.id}
                                className="flex flex-col gap-1 py-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4"
                              >
                                <dt className="text-xs font-medium text-slate-500 sm:w-2/5 sm:text-sm">
                                  {spec.key}
                                </dt>
                                <dd className="text-xs font-semibold text-[#0B1F33] sm:w-3/5 sm:text-right sm:text-sm">
                                  {spec.value}
                                </dd>
                              </div>
                            ))}
                          </dl>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              )}

              {/* TAB 3: VARIANTS */}
              {activeTab === 'variants' && (
                <section
                  id="panel-variants"
                  role="tabpanel"
                  aria-labelledby="tab-variants"
                  className="space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
                    <div>
                      <h3 className="font-display text-lg font-bold text-[#0B1F33]">
                        Product Variants ({product.variants.length})
                      </h3>
                      <p className="mt-0.5 text-xs text-slate-500">
                        Capacity, size, or configuration options linked to {product.name}.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        to="/admin/variants"
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#0B1F33] hover:border-[#0878D1] hover:text-[#0878D1]"
                      >
                        <Boxes className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>All Variants</span>
                      </Link>
                      <button
                        type="button"
                        onClick={() => openEditorForSection('variants')}
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#0878D1] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0663AE]"
                      >
                        <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Manage Variants</span>
                      </button>
                    </div>
                  </div>

                  {product.variants.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
                      <Boxes className="mx-auto h-9 w-9 text-slate-300" aria-hidden="true" />
                      <p className="mt-3 text-sm font-semibold text-[#0B1F33]">
                        0 variants configured
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        This product currently uses its base SKU ({product.sku || '—'}) and price (
                        {formatInrPrice(product.unitPrice)}).
                      </p>
                    </div>
                  ) : (
                    <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
                      <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-200 text-sm">
                          <thead className="bg-[#F8FAFC] text-left text-xs font-bold uppercase tracking-wider text-slate-500">
                            <tr>
                              <th className="px-4 py-3">Variant</th>
                              <th className="px-4 py-3">SKU</th>
                              <th className="px-4 py-3">Attributes</th>
                              <th className="px-4 py-3">Price</th>
                              <th className="px-4 py-3">Availability</th>
                              <th className="px-4 py-3">Status</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {product.variants.map((v) => {
                              const vAvail = AVAILABILITY_META[v.availabilityStatus] || {
                                label: v.availabilityStatus.replace(/_/g, ' '),
                                className: 'bg-slate-100 text-slate-600',
                              };
                              const attrEntries = Object.entries(v.attributes || {});
                              return (
                                <tr key={v.id} className="hover:bg-[#F5F8FC]/60">
                                  <td className="px-4 py-3 font-semibold text-[#0B1F33]">
                                    <div className="flex flex-wrap items-center gap-1.5">
                                      <span>{v.variantName || `Variant #${v.id}`}</span>
                                      {v.isDefault && (
                                        <span className="rounded bg-[#EBF5FF] px-1.5 py-0.5 text-[10px] font-bold text-[#0878D1]">
                                          Default
                                        </span>
                                      )}
                                    </div>
                                  </td>
                                  <td className="px-4 py-3 font-mono text-xs text-slate-700">
                                    {v.sku || '—'}
                                  </td>
                                  <td className="px-4 py-3 text-xs text-slate-600">
                                    {attrEntries.length > 0 ? (
                                      <div className="flex flex-wrap gap-1.5">
                                        {attrEntries.map(([k, val]) => (
                                          <span
                                            key={k}
                                            className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700"
                                          >
                                            {k}: {val}
                                          </span>
                                        ))}
                                      </div>
                                    ) : (
                                      '—'
                                    )}
                                  </td>
                                  <td className="px-4 py-3 font-bold text-[#0B1F33]">
                                    {formatInrPrice(v.unitPrice)}
                                  </td>
                                  <td className="px-4 py-3 text-xs">
                                    <span
                                      className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${vAvail.className}`}
                                    >
                                      {vAvail.label}
                                    </span>
                                    {v.stockQuantity != null && (
                                      <span className="ml-2 text-slate-500">
                                        ({v.stockQuantity} in stock)
                                      </span>
                                    )}
                                  </td>
                                  <td className="px-4 py-3">
                                    <span
                                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                                        v.isActive
                                          ? 'bg-[#ECFDF5] text-[#047857]'
                                          : 'bg-slate-200 text-slate-700'
                                      }`}
                                    >
                                      <span
                                        className={`h-1.5 w-1.5 rounded-full ${
                                          v.isActive ? 'bg-[#059669]' : 'bg-slate-500'
                                        }`}
                                        aria-hidden="true"
                                      />
                                      <span>{v.isActive ? 'Active' : 'Inactive'}</span>
                                    </span>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </section>
              )}

              {/* TAB 4: SEO */}
              {activeTab === 'seo' && (
                <section
                  id="panel-seo"
                  role="tabpanel"
                  aria-labelledby="tab-seo"
                  className="space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
                    <div>
                      <h3 className="font-display text-lg font-bold text-[#0B1F33]">
                        SEO, AEO &amp; GEO Metadata
                      </h3>
                      <p className="mt-0.5 text-xs text-slate-500">
                        Search engine tags, AI answer summary, and product FAQ schema fields.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        to={`/products/${product.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#0878D1] hover:border-[#0878D1]"
                      >
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Open Product Page</span>
                      </Link>
                      <button
                        type="button"
                        onClick={() => openEditorForSection('seo')}
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#0878D1] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0663AE]"
                      >
                        <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Edit SEO</span>
                      </button>
                    </div>
                  </div>

                  <div className="grid gap-5 lg:grid-cols-2">
                    <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
                      <h4 className="text-sm font-bold text-[#0B1F33]">Search Engine Meta</h4>
                      <dl className="mt-3 space-y-3 text-xs">
                        <div>
                          <dt className="font-semibold text-slate-500">Meta Title</dt>
                          <dd className="mt-1 rounded-xl border border-slate-100 bg-[#F8FAFC] p-3 text-sm text-[#0B1F33]">
                            {product.metaTitle || 'Not configured'}
                          </dd>
                        </div>
                        <div>
                          <dt className="font-semibold text-slate-500">Meta Description</dt>
                          <dd className="mt-1 rounded-xl border border-slate-100 bg-[#F8FAFC] p-3 text-sm leading-relaxed text-slate-700">
                            {product.metaDescription || 'Not configured'}
                          </dd>
                        </div>
                        <div>
                          <dt className="font-semibold text-slate-500">Public URL Path</dt>
                          <dd className="mt-1 font-mono text-xs text-[#0878D1]">
                            /products/{product.slug}
                          </dd>
                        </div>
                      </dl>
                    </div>

                    <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
                      <h4 className="text-sm font-bold text-[#0B1F33]">GEO &amp; AI Citation</h4>
                      <dl className="mt-3 space-y-3 text-xs">
                        <div>
                          <dt className="font-semibold text-slate-500">GEO Summary</dt>
                          <dd className="mt-1 rounded-xl border border-slate-100 bg-[#F8FAFC] p-3 text-sm leading-relaxed text-slate-700">
                            {product.geoSummary || 'Not configured'}
                          </dd>
                        </div>
                        <div>
                          <dt className="font-semibold text-slate-500">Service Regions</dt>
                          <dd className="mt-1 text-sm text-[#0B1F33]">
                            {product.geoRegions || 'Not configured'}
                          </dd>
                        </div>
                        {product.geoKeyFacts.length > 0 && (
                          <div>
                            <dt className="font-semibold text-slate-500">Key Facts</dt>
                            <dd className="mt-1.5 space-y-1.5">
                              {product.geoKeyFacts.map((fact, idx) => (
                                <div
                                  key={idx}
                                  className="flex items-start gap-2 text-xs text-slate-700"
                                >
                                  <CheckCircle2
                                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#059669]"
                                    aria-hidden="true"
                                  />
                                  <span>{fact}</span>
                                </div>
                              ))}
                            </dd>
                          </div>
                        )}
                      </dl>
                    </div>
                  </div>

                  {product.faqItems.length > 0 && (
                    <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
                      <h4 className="text-sm font-bold text-[#0B1F33]">
                        AEO FAQ Items ({product.faqItems.length})
                      </h4>
                      <dl className="mt-3 divide-y divide-slate-100">
                        {product.faqItems.map((faq, idx) => (
                          <div key={idx} className="py-3">
                            <dt className="text-sm font-semibold text-[#0B1F33]">
                              {faq.question}
                            </dt>
                            <dd className="mt-1 text-xs leading-relaxed text-slate-600 sm:text-sm">
                              {faq.answer}
                            </dd>
                          </div>
                        ))}
                      </dl>
                    </div>
                  )}
                </section>
              )}
            </div>
          )}
        </main>
      </div>

      {/* Product Image Lightbox */}
      {imagePreview && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={imagePreview.alt || product?.name || 'Product image'}
          onClick={() => setImagePreview(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl"
          >
            <div className="mb-3 flex items-center justify-between gap-3 border-b border-slate-100 pb-3">
              <p className="truncate font-display text-sm font-bold text-[#0B1F33]">
                {product?.name}
              </p>
              <button
                type="button"
                onClick={() => setImagePreview(null)}
                aria-label="Close image preview"
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
              >
                <X className="h-4 w-4" aria-hidden="true" />
                <span>Close</span>
              </button>
            </div>
            <div className="flex aspect-[4/3] items-center justify-center rounded-xl bg-[#F8FAFC] p-4">
              <img
                src={imagePreview.url}
                alt={imagePreview.alt || product?.name || 'Product'}
                className="max-h-full max-w-full object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
