import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  AlertTriangle,
  ArrowDownCircle,
  ArrowUpCircle,
  ArrowUpDown,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  History,
  Loader2,
  Package,
  PackageCheck,
  PackageX,
  Plus,
  RefreshCw,
  Search,
  ShieldAlert,
  SlidersHorizontal,
  Warehouse,
  X,
} from 'lucide-react';
import { BrandLoader } from '@/components/BrandLoader';
import { AdminSidebar } from '@/components/admin/AdminSidebar';
import { AdminTopBar } from '@/components/admin/AdminTopBar';
import {
  ADMIN_NAV_ITEMS,
  type AdminCategoryRow,
  type AdminTab,
} from '@/components/admin/types';
import { useAuth } from '@/context/AuthContext';
import { useCatalogue } from '@/context/CatalogueContext';
import { useToast } from '@/context/ToastContext';
import { apiFetch } from '@/lib/api';
import {
  fetchAdminTaxonomyCached,
  fetchAdminTopBarMetaCached,
  getCachedAdminTaxonomy,
  getCachedAdminTopBarMeta,
  invalidateAdminProductCache,
  prefetchAdminProductCached,
} from '@/lib/adminCache';
import { getAvailabilityLabel } from '@/lib/config';
import { formatInr } from '@/lib/currency';
import { usePageMeta } from '@/lib/usePageMeta';

interface InventorySummary {
  totalTrackedItems: number;
  inStockItems: number;
  lowStockItems: number;
  outOfStockItems: number;
  totalUnits: number;
}

interface InventoryRow {
  itemKey: string;
  itemType: 'product' | 'variant';
  productId: number;
  variantId: number | null;
  productName: string;
  productSlug: string;
  variantName: string | null;
  sku: string | null;
  categoryId: number;
  categoryName: string;
  brandName: string;
  unitPrice: number | null;
  stockQuantity: number;
  lowStockThreshold: number;
  availabilityStatus: string;
  stockStatus: 'in_stock' | 'low_stock' | 'out_of_stock';
  productImageUrl: string | null;
  updatedAt: string;
}

interface InventoryMovementRow {
  id: number;
  productId: number;
  variantId: number | null;
  productName: string;
  productSlug: string;
  variantName: string | null;
  sku: string | null;
  movementType: 'receive' | 'reduce' | 'adjustment' | 'order_deduct' | 'order_restore';
  quantityChange: number;
  previousQuantity: number;
  newQuantity: number;
  reason: string;
  orderId: number | null;
  orderNumber: string | null;
  adminUserId: number | null;
  adminName: string | null;
  adminEmail: string | null;
  createdAt: string;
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

type StockFilter = 'all' | 'in_stock' | 'low_stock' | 'out_of_stock';
type SortBy = 'updated_at' | 'name' | 'quantity' | 'sku';
type AdjustOperation = 'receive' | 'reduce' | 'adjustment';

const REASON_PRESETS: Record<AdjustOperation, string[]> = {
  receive: ['Supplier restock', 'Purchase order received', 'Customer return restocked'],
  reduce: ['Damaged / defective units', 'Offline / walk-in sale', 'Internal display / demo unit'],
  adjustment: ['Physical count audit', 'Opening stock balance', 'Inventory reconciliation'],
};

const MOVEMENT_BADGE_MAP: Record<
  InventoryMovementRow['movementType'],
  { label: string; cls: string }
> = {
  receive: { label: 'Received', cls: 'bg-[#ECFDF5] text-[#047857]' },
  reduce: { label: 'Reduced', cls: 'bg-orange-50 text-[#C93000]' },
  adjustment: { label: 'Adjusted', cls: 'bg-[#EBF5FF] text-[#0878D1]' },
  order_deduct: { label: 'Order Deducted', cls: 'bg-amber-50 text-amber-800' },
  order_restore: { label: 'Order Restored', cls: 'bg-emerald-50 text-emerald-700' },
};

function makeIdempotencyKey(item: InventoryRow, op: AdjustOperation): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `inv:${item.productId}:${item.variantId ?? 'base'}:${op}:${Date.now()}:${rand}`;
}

export function AdminInventoryPage() {
  usePageMeta(
    'Inventory Management — Admin',
    'Track stock levels, low-stock thresholds, adjustments, and movement history across Auro Water products and variants.',
    '/admin/inventory',
    { noIndex: true }
  );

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
  const [topBarMeta, setTopBarMeta] = useState<TopBarOverviewMeta>(
    () =>
      getCachedAdminTopBarMeta() || {
        newEnquiriesCount: 0,
        pendingOrdersCount: 0,
        recentEnquiries: [],
        recentOrders: [],
      }
  );
  const [categories, setCategories] = useState<AdminCategoryRow[]>(
    () => getCachedAdminTaxonomy()?.categories || []
  );

  // Inventory list & summary state
  const [summary, setSummary] = useState<InventorySummary>({
    totalTrackedItems: 0,
    inStockItems: 0,
    lowStockItems: 0,
    outOfStockItems: 0,
    totalUnits: 0,
  });
  const [items, setItems] = useState<InventoryRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters, sorting, pagination
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [stockFilter, setStockFilter] = useState<StockFilter>('all');
  const [categoryFilter, setCategoryFilter] = useState<number>(0);
  const [sortBy, setSortBy] = useState<SortBy>('updated_at');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

  // Adjustment modal state
  const [adjustTarget, setAdjustTarget] = useState<InventoryRow | null>(null);
  const [adjustOp, setAdjustOp] = useState<AdjustOperation>('receive');
  const [adjustQty, setAdjustQty] = useState('1');
  const [adjustThreshold, setAdjustThreshold] = useState('5');
  const [adjustReason, setAdjustReason] = useState('');
  const [adjustKey, setAdjustKey] = useState('');
  const [adjustConfirmStep, setAdjustConfirmStep] = useState(false);
  const [adjustSubmitting, setAdjustSubmitting] = useState(false);
  const [adjustError, setAdjustError] = useState<string | null>(null);

  // Movement history modal state
  const [historyOpen, setHistoryOpen] = useState(false);
  const [historyTarget, setHistoryTarget] = useState<InventoryRow | null>(null);
  const [historyTypeFilter, setHistoryTypeFilter] = useState('');
  const [historyItems, setHistoryItems] = useState<InventoryMovementRow[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState<string | null>(null);
  const [historyPage, setHistoryPage] = useState(1);
  const [historyTotalPages, setHistoryTotalPages] = useState(1);

  useEffect(() => {
    const t = window.setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 220);
    return () => window.clearTimeout(t);
  }, [search]);

  const loadMeta = useCallback(async () => {
    const [taxonomy, topMeta] = await Promise.all([
      fetchAdminTaxonomyCached(),
      fetchAdminTopBarMetaCached(),
    ]);
    setCategories(taxonomy.categories);
    if (topMeta) setTopBarMeta(topMeta);
  }, []);

  const loadInventory = useCallback(
    async (opts?: { silent?: boolean }) => {
      if (!opts?.silent) setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams({
          page: String(page),
          limit: '25',
          sortBy,
          sortDir,
        });
        if (debouncedSearch.trim()) params.set('q', debouncedSearch.trim());
        if (stockFilter !== 'all') params.set('stockStatus', stockFilter);
        if (categoryFilter > 0) params.set('categoryId', String(categoryFilter));

        const [sumRes, listRes] = await Promise.all([
          apiFetch('/api/admin/inventory/summary', { cache: 'no-store' }),
          apiFetch(`/api/admin/inventory?${params.toString()}`, { cache: 'no-store' }),
        ]);

        if (!sumRes.ok || !listRes.ok) {
          const errJson = await listRes.json().catch(() => null);
          setError(errJson?.error || 'Could not load inventory records.');
          return;
        }

        const sumData = await sumRes.json();
        const listData = await listRes.json();

        if (sumData?.summary) {
          setSummary(sumData.summary);
        }
        setItems(Array.isArray(listData.items) ? listData.items : []);
        setTotalPages(Number(listData?.pagination?.totalPages || 1));
        setTotalItems(Number(listData?.pagination?.total || 0));
      } catch {
        setError('Network error while loading inventory.');
      } finally {
        setLoading(false);
      }
    },
    [page, sortBy, sortDir, debouncedSearch, stockFilter, categoryFilter]
  );

  const loadMovements = useCallback(
    async (target: InventoryRow | null, nextPage = 1, typeFilter = '') => {
      setHistoryLoading(true);
      setHistoryError(null);
      try {
        const params = new URLSearchParams({
          page: String(nextPage),
          limit: '20',
        });
        if (target) {
          params.set('productId', String(target.productId));
          params.set('variantId', target.variantId ? String(target.variantId) : 'null');
        }
        if (typeFilter) params.set('movementType', typeFilter);

        const res = await apiFetch(`/api/admin/inventory/movements?${params.toString()}`, {
          cache: 'no-store',
        });
        const data = await res.json();
        if (!res.ok) {
          setHistoryError(data.error || 'Could not load stock movement history.');
          return;
        }
        setHistoryItems(Array.isArray(data.items) ? data.items : []);
        setHistoryPage(Number(data?.pagination?.page || nextPage));
        setHistoryTotalPages(Number(data?.pagination?.totalPages || 1));
      } catch {
        setHistoryError('Network error while loading movement history.');
      } finally {
        setHistoryLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    if (!authLoading && isAdmin) {
      void loadMeta();
    }
  }, [authLoading, isAdmin, loadMeta]);

  useEffect(() => {
    if (!authLoading && isAdmin) {
      void loadInventory();
    } else if (!authLoading && !isAdmin) {
      setLoading(false);
    }
  }, [authLoading, isAdmin, loadInventory]);

  function openAdjustModal(item: InventoryRow, op: AdjustOperation) {
    setAdjustTarget(item);
    setAdjustOp(op);
    setAdjustQty(op === 'adjustment' ? String(item.stockQuantity) : '1');
    setAdjustThreshold(String(item.lowStockThreshold));
    setAdjustReason('');
    setAdjustKey(makeIdempotencyKey(item, op));
    setAdjustConfirmStep(false);
    setAdjustError(null);
  }

  function switchAdjustOperation(nextOp: AdjustOperation) {
    if (!adjustTarget) return;
    setAdjustOp(nextOp);
    setAdjustQty(nextOp === 'adjustment' ? String(adjustTarget.stockQuantity) : '1');
    setAdjustKey(makeIdempotencyKey(adjustTarget, nextOp));
    setAdjustConfirmStep(false);
    setAdjustError(null);
  }

  const adjustPreview = useMemo(() => {
    if (!adjustTarget) return null;
    const rawNum = Number(adjustQty);
    const validNum = adjustQty.trim() !== '' && Number.isInteger(rawNum);
    if (!validNum) {
      return { valid: false, error: 'Enter a whole number quantity.', newQty: adjustTarget.stockQuantity, delta: 0 };
    }
    if ((adjustOp === 'receive' || adjustOp === 'reduce') && rawNum <= 0) {
      return { valid: false, error: 'Quantity must be greater than zero.', newQty: adjustTarget.stockQuantity, delta: 0 };
    }
    if (adjustOp === 'adjustment' && rawNum < 0) {
      return { valid: false, error: 'Quantity cannot be negative.', newQty: adjustTarget.stockQuantity, delta: 0 };
    }

    const prev = adjustTarget.stockQuantity;
    const next =
      adjustOp === 'receive'
        ? prev + rawNum
        : adjustOp === 'reduce'
          ? prev - rawNum
          : rawNum;

    if (next < 0) {
      return {
        valid: false,
        error: `Cannot reduce by ${rawNum}. Only ${prev} unit(s) available.`,
        newQty: next,
        delta: next - prev,
      };
    }

    return { valid: true, error: null, newQty: next, delta: next - prev };
  }, [adjustTarget, adjustOp, adjustQty]);

  async function handleConfirmAdjustment() {
    if (!adjustTarget || !adjustPreview?.valid) return;
    const cleanReason = adjustReason.trim();
    if (cleanReason.length < 3) {
      setAdjustError('Please enter a reason (at least 3 characters).');
      return;
    }

    const parsedThreshold = Number(adjustThreshold);
    if (
      adjustThreshold.trim() !== '' &&
      (!Number.isInteger(parsedThreshold) || parsedThreshold < 0)
    ) {
      setAdjustError('Low-stock threshold must be a non-negative whole number.');
      return;
    }

    setAdjustSubmitting(true);
    setAdjustError(null);
    try {
      const res = await apiFetch('/api/admin/inventory/adjust', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: adjustTarget.productId,
          variantId: adjustTarget.variantId,
          operation: adjustOp,
          quantity: Number(adjustQty),
          reason: cleanReason,
          lowStockThreshold:
            adjustThreshold.trim() !== '' ? parsedThreshold : adjustTarget.lowStockThreshold,
          idempotencyKey: adjustKey,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAdjustError(data.error || 'Could not apply stock adjustment.');
        setAdjustConfirmStep(false);
        return;
      }

      invalidateStorefrontCache();
      invalidateAdminProductCache(adjustTarget.productId);
      showToast({
        tone: 'success',
        title: 'Inventory updated',
        description: `${adjustTarget.productName}${
          adjustTarget.variantName ? ` (${adjustTarget.variantName})` : ''
        }: ${data.movement.previousQuantity} → ${data.movement.newQuantity}`,
      });
      setAdjustTarget(null);
      await loadInventory({ silent: true });
    } catch {
      setAdjustError('Network error while saving inventory adjustment.');
      setAdjustConfirmStep(false);
    } finally {
      setAdjustSubmitting(false);
    }
  }

  function openHistoryModal(target: InventoryRow | null) {
    setHistoryTarget(target);
    setHistoryTypeFilter('');
    setHistoryOpen(true);
    void loadMovements(target, 1, '');
  }

  function handleSelectTab(tab: AdminTab) {
    const target = ADMIN_NAV_ITEMS.find((item) => item.id === tab);
    navigate(target ? target.path : '/admin');
  }

  function handleSearchProducts(q: string) {
    const trimmed = q.trim();
    navigate(trimmed ? `/admin/products?q=${encodeURIComponent(trimmed)}` : '/admin/products');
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
            Please sign in with an administrator account to manage inventory.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              to="/auth/signin?redirect=/admin/inventory"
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

  const renderStockPill = (row: InventoryRow) => {
    if (row.stockStatus === 'out_of_stock') {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-orange-50 px-2.5 py-0.5 text-xs font-bold text-[#C93000] ring-1 ring-[#FF4208]/20">
          <span>0</span>
          <span className="font-semibold">• Out</span>
        </span>
      );
    }
    if (row.stockStatus === 'low_stock') {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-800 ring-1 ring-amber-200">
          <span>{row.stockQuantity}</span>
          <span className="font-semibold">• Low</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-[#ECFDF5] px-2.5 py-0.5 text-xs font-bold text-[#047857] ring-1 ring-[#059669]/20">
        <span>{row.stockQuantity}</span>
        <span className="font-semibold">in stock</span>
      </span>
    );
  };

  return (
    <div className="admin-shell flex min-h-screen bg-[#F5F8FC] text-[#0B1F33]">
      <AdminSidebar
        activeTab="inventory"
        onSelectTab={handleSelectTab}
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
        badges={{
          inventory: summary.lowStockItems + summary.outOfStockItems,
        }}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <AdminTopBar
          activeTab="inventory"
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
          user={{ fullName: user.fullName, email: user.email }}
          onSignOut={() => void signOut().then(() => navigate('/'))}
        />

        <main
          id="admin-main-content"
          className="mx-auto w-full max-w-[1400px] flex-1 px-4 py-6 sm:px-6 lg:px-8"
        >
          {/* Page Header */}
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h1 className="flex items-center gap-2.5 font-display text-2xl font-bold tracking-tight text-[#0B1F33] sm:text-3xl">
                <Warehouse className="h-6 w-6 text-[#0878D1]" aria-hidden="true" />
                <span>Inventory Management</span>
              </h1>
              <p className="mt-1 text-xs text-slate-500 sm:text-sm">
                Monitor tracked stock levels, receive stock, adjust counts, and audit every movement across products and variants.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => openHistoryModal(null)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#0B1F33] shadow-xs transition-colors hover:border-[#0878D1] hover:text-[#0878D1] sm:text-sm"
              >
                <History className="h-4 w-4 text-[#0878D1]" aria-hidden="true" />
                <span>Movement History</span>
              </button>

              <button
                type="button"
                onClick={() => void loadInventory()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0878D1] px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#0663AE] sm:text-sm"
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                <span>Refresh</span>
              </button>
            </div>
          </div>

          {/* Compact Summary Cards */}
          <section
            aria-label="Inventory summary"
            className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4"
          >
            <button
              type="button"
              onClick={() => {
                setStockFilter('all');
                setPage(1);
              }}
              className={`admin-card flex items-center gap-3 overflow-hidden border-t-[3px] border-t-[#0878D1] px-3.5 py-2.5 text-left transition-all hover:shadow-[var(--admin-shadow-card-hover)] ${
                stockFilter === 'all' ? 'ring-2 ring-[#0878D1]/20' : ''
              }`}
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EBF5FF] text-[#0878D1]">
                <Package className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Tracked
                </p>
                <p className="font-display text-xl font-bold leading-tight text-[#0B1F33]">
                  {summary.totalTrackedItems.toLocaleString('en-IN')}
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                setStockFilter('in_stock');
                setPage(1);
              }}
              className={`admin-card flex items-center gap-3 overflow-hidden border-t-[3px] border-t-[#16B8A6] px-3.5 py-2.5 text-left transition-all hover:shadow-[var(--admin-shadow-card-hover)] ${
                stockFilter === 'in_stock' ? 'ring-2 ring-[#16B8A6]/25' : ''
              }`}
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#E6FAF7] text-[#0D9488]">
                <PackageCheck className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  In Stock
                </p>
                <p className="font-display text-xl font-bold leading-tight text-[#047857]">
                  {summary.inStockItems.toLocaleString('en-IN')}
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                setStockFilter('low_stock');
                setPage(1);
              }}
              className={`admin-card flex items-center gap-3 overflow-hidden border-t-[3px] border-t-[#F59E0B] px-3.5 py-2.5 text-left transition-all hover:shadow-[var(--admin-shadow-card-hover)] ${
                stockFilter === 'low_stock' ? 'ring-2 ring-amber-500/20' : ''
              }`}
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-700">
                <AlertTriangle className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Low Stock
                </p>
                <p className="font-display text-xl font-bold leading-tight text-amber-700">
                  {summary.lowStockItems.toLocaleString('en-IN')}
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                setStockFilter('out_of_stock');
                setPage(1);
              }}
              className={`admin-card flex items-center gap-3 overflow-hidden border-t-[3px] border-t-red-500 px-3.5 py-2.5 text-left transition-all hover:shadow-[var(--admin-shadow-card-hover)] ${
                stockFilter === 'out_of_stock' ? 'ring-2 ring-red-500/20' : ''
              }`}
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-red-50 text-red-600">
                <PackageX className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Out of Stock
                </p>
                <p className="font-display text-xl font-bold leading-tight text-[#C93000]">
                  {summary.outOfStockItems.toLocaleString('en-IN')}
                </p>
              </div>
            </button>
          </section>

          {/* Search & Filters Bar */}
          <section
            aria-label="Filter inventory"
            className="mt-4 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs"
          >
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
              <div className="relative flex-1">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  aria-label="Search inventory by product, variant, SKU, or brand"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search product name, SKU, variant, or brand..."
                  className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] py-2 pl-9 pr-3 text-sm text-[#0B1F33] focus:border-[#0878D1] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <select
                  aria-label="Filter by category"
                  value={categoryFilter}
                  onChange={(e) => {
                    setCategoryFilter(Number(e.target.value));
                    setPage(1);
                  }}
                  className="rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-xs font-semibold text-slate-700 focus:border-[#0878D1] focus:bg-white focus:outline-none sm:text-sm"
                >
                  <option value={0}>All Categories</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>

                <select
                  aria-label="Sort inventory"
                  value={sortBy}
                  onChange={(e) => {
                    setSortBy(e.target.value as SortBy);
                    setPage(1);
                  }}
                  className="rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-xs font-semibold text-slate-700 focus:border-[#0878D1] focus:bg-white focus:outline-none sm:text-sm"
                >
                  <option value="updated_at">Sort: Last Updated</option>
                  <option value="quantity">Sort: Available Qty</option>
                  <option value="name">Sort: Product Name</option>
                  <option value="sku">Sort: SKU</option>
                </select>

                <button
                  type="button"
                  onClick={() => {
                    setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
                    setPage(1);
                  }}
                  aria-label={`Sort direction: ${sortDir === 'asc' ? 'Ascending' : 'Descending'}`}
                  title={sortDir === 'asc' ? 'Ascending' : 'Descending'}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-xs font-semibold text-slate-700 hover:border-[#0878D1] hover:text-[#0878D1]"
                >
                  <ArrowUpDown className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{sortDir === 'asc' ? 'Asc' : 'Desc'}</span>
                </button>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    ['all', 'All Statuses'],
                    ['in_stock', 'In Stock'],
                    ['low_stock', 'Low Stock'],
                    ['out_of_stock', 'Out of Stock'],
                  ] as Array<[StockFilter, string]>
                ).map(([val, label]) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => {
                      setStockFilter(val);
                      setPage(1);
                    }}
                    className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                      stockFilter === val
                        ? 'bg-[#0878D1] text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <span className="text-xs font-semibold text-slate-500">
                {totalItems.toLocaleString('en-IN')} {totalItems === 1 ? 'item' : 'items'}
              </span>
            </div>
          </section>

          {/* Error Banner */}
          {error && (
            <div
              role="alert"
              className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-orange-200 bg-orange-50 px-4 py-3 text-sm text-[#C93000]"
            >
              <div className="flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{error}</span>
              </div>
              <button
                type="button"
                onClick={() => void loadInventory()}
                className="rounded-lg bg-white px-3 py-1 text-xs font-semibold text-[#0B1F33] ring-1 ring-orange-200 hover:bg-orange-100"
              >
                Retry
              </button>
            </div>
          )}

          {/* Inventory Listing */}
          <section className="mt-5 overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs">
            {loading ? (
              <div className="p-10">
                <BrandLoader label="Loading inventory..." compact />
              </div>
            ) : items.length === 0 ? (
              <div className="px-6 py-14 text-center">
                <Warehouse className="mx-auto h-10 w-10 text-slate-300" aria-hidden="true" />
                <p className="mt-3 text-sm font-bold text-[#0B1F33]">No matching inventory items</p>
                <p className="mt-1 text-xs text-slate-500">
                  Adjust your search or filters to view tracked products and variants.
                </p>
              </div>
            ) : (
              <>
                {/* Desktop Table */}
                <div className="hidden overflow-x-auto lg:block">
                  <table className="min-w-full divide-y divide-slate-200 text-sm">
                    <thead className="bg-[#F8FAFC] text-left text-xs font-bold uppercase tracking-wider text-slate-500">
                      <tr>
                        <th className="px-4 py-3.5">Product</th>
                        <th className="px-4 py-3.5">SKU / Variant</th>
                        <th className="px-4 py-3.5">Available Qty</th>
                        <th className="px-4 py-3.5">Low-Stock Alert</th>
                        <th className="px-4 py-3.5">Availability</th>
                        <th className="px-4 py-3.5">Last Updated</th>
                        <th className="px-4 py-3.5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {items.map((row) => {
                        const avail = getAvailabilityLabel(row.availabilityStatus);
                        return (
                          <tr
                            key={row.itemKey}
                            onMouseEnter={() => prefetchAdminProductCached(row.productId)}
                            className="transition-colors hover:bg-[#F5F8FC]/70"
                          >
                            <td className="px-4 py-3.5 align-middle">
                              <div className="flex items-center gap-3">
                                <Link
                                  to={`/admin/products/${row.productId}`}
                                  className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-white p-1"
                                >
                                  <img
                                    src={row.productImageUrl || '/images/cat-domestic.webp'}
                                    alt={row.productName}
                                    className="h-full w-full object-contain"
                                  />
                                </Link>
                                <div className="min-w-0">
                                  <Link
                                    to={`/admin/products/${row.productId}`}
                                    className="line-clamp-1 font-semibold text-[#0B1F33] hover:text-[#0878D1]"
                                  >
                                    {row.productName}
                                  </Link>
                                  <p className="mt-0.5 text-xs text-slate-500">
                                    {row.categoryName} • {row.brandName}
                                    {row.unitPrice != null ? ` • ${formatInr(row.unitPrice)}` : ''}
                                  </p>
                                </div>
                              </div>
                            </td>

                            <td className="px-4 py-3.5 align-middle text-xs">
                              <p className="font-mono font-semibold text-[#0B1F33]">
                                {row.sku || '—'}
                              </p>
                              <p className="mt-0.5 text-[11px] text-slate-500">
                                {row.variantName ? (
                                  <span className="inline-block rounded bg-[#EBF5FF] px-1.5 py-0.5 font-semibold text-[#0878D1]">
                                    {row.variantName}
                                  </span>
                                ) : (
                                  'Base Product'
                                )}
                              </p>
                            </td>

                            <td className="px-4 py-3.5 align-middle">{renderStockPill(row)}</td>

                            <td className="px-4 py-3.5 align-middle text-xs font-semibold text-slate-700">
                              ≤ {row.lowStockThreshold}
                            </td>

                            <td className="px-4 py-3.5 align-middle text-xs">
                              <span
                                className={`inline-flex rounded-full px-2.5 py-0.5 font-semibold ${
                                  avail.tone === 'green'
                                    ? 'bg-[#ECFDF5] text-[#047857]'
                                    : avail.tone === 'blue'
                                      ? 'bg-[#EBF5FF] text-[#0878D1]'
                                      : avail.tone === 'amber'
                                        ? 'bg-amber-50 text-amber-800'
                                        : 'bg-slate-100 text-slate-600'
                                }`}
                              >
                                {avail.label}
                              </span>
                            </td>

                            <td className="px-4 py-3.5 align-middle text-xs text-slate-500">
                              {new Date(row.updatedAt).toLocaleString('en-IN', {
                                day: '2-digit',
                                month: 'short',
                                year: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </td>

                            <td className="px-4 py-3.5 text-right align-middle">
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => openAdjustModal(row, 'receive')}
                                  className="inline-flex items-center gap-1 rounded-lg bg-[#ECFDF5] px-2.5 py-1.5 text-xs font-semibold text-[#047857] ring-1 ring-[#059669]/25 hover:bg-emerald-100"
                                >
                                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>Receive</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => openAdjustModal(row, 'adjustment')}
                                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#0B1F33] hover:border-[#0878D1] hover:text-[#0878D1]"
                                >
                                  <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>Adjust</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => openHistoryModal(row)}
                                  title="View movement history"
                                  aria-label={`Movement history for ${row.productName}`}
                                  className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:border-[#0878D1] hover:text-[#0878D1]"
                                >
                                  <History className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>
                                <Link
                                  to={`/admin/products/${row.productId}`}
                                  title="View product details"
                                  aria-label={`View details for ${row.productName}`}
                                  className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:border-[#0878D1] hover:text-[#0878D1]"
                                >
                                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                                </Link>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Mobile & Tablet Cards */}
                <div className="divide-y divide-slate-100 lg:hidden">
                  {items.map((row) => {
                    const avail = getAvailabilityLabel(row.availabilityStatus);
                    return (
                      <article key={row.itemKey} className="space-y-3 p-4">
                        <div className="flex items-start gap-3">
                          <Link
                            to={`/admin/products/${row.productId}`}
                            className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-white p-1"
                          >
                            <img
                              src={row.productImageUrl || '/images/cat-domestic.webp'}
                              alt={row.productName}
                              className="h-full w-full object-contain"
                            />
                          </Link>
                          <div className="min-w-0 flex-1">
                            <Link
                              to={`/admin/products/${row.productId}`}
                              className="line-clamp-2 text-sm font-bold text-[#0B1F33] hover:text-[#0878D1]"
                            >
                              {row.productName}
                            </Link>
                            <p className="mt-0.5 text-xs text-slate-500">
                              SKU: <span className="font-mono font-semibold">{row.sku || '—'}</span>
                              {row.variantName ? ` • ${row.variantName}` : ''}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          {renderStockPill(row)}
                          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-semibold text-slate-600">
                            Alert ≤ {row.lowStockThreshold}
                          </span>
                          <span className="rounded-full bg-[#EBF5FF]/70 px-2.5 py-0.5 font-semibold text-[#0878D1]">
                            {avail.label}
                          </span>
                          {row.unitPrice != null && (
                            <span className="font-bold text-[#0B1F33]">
                              {formatInr(row.unitPrice)}
                            </span>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => openAdjustModal(row, 'receive')}
                            className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl bg-[#ECFDF5] px-3 py-2 text-xs font-semibold text-[#047857] ring-1 ring-[#059669]/25"
                          >
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Receive</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => openAdjustModal(row, 'adjustment')}
                            className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-[#0B1F33]"
                          >
                            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Adjust</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => openHistoryModal(row)}
                            className="inline-flex items-center justify-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600"
                          >
                            <History className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>History</span>
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </>
            )}
          </section>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-600 shadow-xs">
              <span>
                Page <strong className="text-[#0B1F33]">{page}</strong> of{' '}
                <strong className="text-[#0B1F33]">{totalPages}</strong> ({totalItems} tracked items)
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-semibold text-slate-700 hover:border-[#0878D1] disabled:opacity-50"
                >
                  <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Previous</span>
                </button>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-semibold text-slate-700 hover:border-[#0878D1] disabled:opacity-50"
                >
                  <span>Next</span>
                  <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* STOCK RECEIVE / REDUCE / ADJUSTMENT MODAL */}
      {adjustTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="inv-adjust-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-sm"
          onClick={() => !adjustSubmitting && setAdjustTarget(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-4">
              <div className="min-w-0">
                <h2 id="inv-adjust-title" className="font-display text-lg font-bold text-[#0B1F33]">
                  Update Stock Level
                </h2>
                <p className="mt-0.5 truncate text-xs text-slate-500">
                  {adjustTarget.productName}
                  {adjustTarget.variantName ? ` — ${adjustTarget.variantName}` : ''}
                  {adjustTarget.sku ? ` (SKU: ${adjustTarget.sku})` : ''}
                </p>
              </div>
              <button
                type="button"
                disabled={adjustSubmitting}
                onClick={() => setAdjustTarget(null)}
                aria-label="Close stock adjustment modal"
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {/* Operation Picker */}
            <div className="mt-4 grid grid-cols-3 gap-2">
              {(
                [
                  ['receive', 'Receive Stock', ArrowUpCircle],
                  ['reduce', 'Reduce Stock', ArrowDownCircle],
                  ['adjustment', 'Set Exact Qty', SlidersHorizontal],
                ] as Array<[AdjustOperation, string, React.ComponentType<{ className?: string }>]>
              ).map(([op, label, Icon]) => (
                <button
                  key={op}
                  type="button"
                  onClick={() => switchAdjustOperation(op)}
                  className={`flex flex-col items-center gap-1 rounded-xl border px-2 py-2.5 text-xs font-semibold transition-colors ${
                    adjustOp === op
                      ? 'border-[#0878D1] bg-[#EBF5FF]/70 text-[#0878D1]'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  <span>{label}</span>
                </button>
              ))}
            </div>

            {adjustError && (
              <div
                role="alert"
                className="mt-4 flex items-center gap-2 rounded-xl border border-orange-200 bg-orange-50 px-3 py-2.5 text-xs font-medium text-[#C93000]"
              >
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{adjustError}</span>
              </div>
            )}

            <div className="mt-4 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="inv-qty-input" className="block text-xs font-bold text-[#0B1F33]">
                    {adjustOp === 'receive'
                      ? 'Quantity to Receive *'
                      : adjustOp === 'reduce'
                        ? 'Quantity to Reduce *'
                        : 'New Exact Stock Quantity *'}
                  </label>
                  <input
                    id="inv-qty-input"
                    type="number"
                    min={adjustOp === 'adjustment' ? 0 : 1}
                    step={1}
                    value={adjustQty}
                    onChange={(e) => {
                      setAdjustQty(e.target.value);
                      setAdjustConfirmStep(false);
                      setAdjustError(null);
                    }}
                    className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-semibold text-[#0B1F33] focus:border-[#0878D1] focus:outline-none focus:ring-2 focus:ring-[#0878D1]/20"
                  />
                </div>

                <div>
                  <label
                    htmlFor="inv-threshold-input"
                    className="block text-xs font-bold text-[#0B1F33]"
                  >
                    Low-Stock Threshold
                  </label>
                  <input
                    id="inv-threshold-input"
                    type="number"
                    min={0}
                    step={1}
                    value={adjustThreshold}
                    onChange={(e) => {
                      setAdjustThreshold(e.target.value);
                      setAdjustConfirmStep(false);
                    }}
                    className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-[#0B1F33] focus:border-[#0878D1] focus:outline-none focus:ring-2 focus:ring-[#0878D1]/20"
                  />
                </div>
              </div>

              {/* Live Impact Preview */}
              {adjustPreview && (
                <div
                  className={`rounded-xl border p-3.5 text-xs ${
                    adjustPreview.valid
                      ? 'border-slate-200 bg-slate-50/80'
                      : 'border-orange-200 bg-orange-50'
                  }`}
                >
                  {adjustPreview.valid ? (
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold text-slate-600">Projected Stock Change</span>
                      <div className="flex items-center gap-2 font-mono text-sm font-bold">
                        <span className="text-slate-600">{adjustTarget.stockQuantity}</span>
                        <span className="text-slate-400">→</span>
                        <span
                          className={
                            adjustPreview.newQty <= 0
                              ? 'text-[#C93000]'
                              : adjustPreview.delta >= 0
                                ? 'text-[#047857]'
                                : 'text-amber-700'
                          }
                        >
                          {adjustPreview.newQty}
                        </span>
                        <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-bold text-slate-700 ring-1 ring-slate-200">
                          {adjustPreview.delta >= 0 ? `+${adjustPreview.delta}` : adjustPreview.delta}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <p className="font-medium text-[#C93000]">{adjustPreview.error}</p>
                  )}
                </div>
              )}

              {/* Required Reason */}
              <div>
                <label htmlFor="inv-reason-input" className="block text-xs font-bold text-[#0B1F33]">
                  Reason for Stock Change <span className="text-[#FF4208]">*</span>
                </label>
                <input
                  id="inv-reason-input"
                  type="text"
                  required
                  value={adjustReason}
                  onChange={(e) => {
                    setAdjustReason(e.target.value);
                    setAdjustConfirmStep(false);
                    setAdjustError(null);
                  }}
                  placeholder="Enter reason recorded in movement history..."
                  className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-[#0B1F33] focus:border-[#0878D1] focus:outline-none focus:ring-2 focus:ring-[#0878D1]/20"
                />
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {REASON_PRESETS[adjustOp].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => {
                        setAdjustReason(preset);
                        setAdjustError(null);
                      }}
                      className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-600 hover:border-[#0878D1] hover:text-[#0878D1]"
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>

              {adjustConfirmStep && adjustPreview?.valid && (
                <div
                  role="status"
                  className="rounded-xl border border-[#0878D1]/25 bg-[#EBF5FF] p-3.5 text-xs text-[#0663AE]"
                >
                  <p className="font-bold">Confirm stock update</p>
                  <p className="mt-1">
                    Update <strong>{adjustTarget.productName}</strong> from{' '}
                    <strong>{adjustTarget.stockQuantity}</strong> to{' '}
                    <strong>{adjustPreview.newQty}</strong> units? This action will be permanently logged in movement history.
                  </p>
                </div>
              )}
            </div>

            <div className="mt-6 flex items-center justify-end gap-2.5 border-t border-slate-200 pt-4">
              <button
                type="button"
                disabled={adjustSubmitting}
                onClick={() => setAdjustTarget(null)}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 sm:text-sm"
              >
                Cancel
              </button>

              {!adjustConfirmStep ? (
                <button
                  type="button"
                  disabled={!adjustPreview?.valid || adjustReason.trim().length < 3}
                  onClick={() => setAdjustConfirmStep(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#0878D1] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0663AE] disabled:opacity-50 sm:text-sm"
                >
                  <span>Review &amp; Confirm</span>
                </button>
              ) : (
                <button
                  type="button"
                  disabled={adjustSubmitting}
                  onClick={() => void handleConfirmAdjustment()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#059669] px-4 py-2 text-xs font-semibold text-white hover:bg-[#047857] disabled:opacity-60 sm:text-sm"
                >
                  {adjustSubmitting ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span>{adjustSubmitting ? 'Updating...' : 'Apply Stock Update'}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MOVEMENT HISTORY MODAL */}
      {historyOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="inv-history-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-sm"
          onClick={() => setHistoryOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-6 py-4">
              <div className="min-w-0">
                <h2 id="inv-history-title" className="font-display text-lg font-bold text-[#0B1F33]">
                  Stock Movement History
                </h2>
                <p className="mt-0.5 truncate text-xs text-slate-500">
                  {historyTarget
                    ? `${historyTarget.productName}${
                        historyTarget.variantName ? ` — ${historyTarget.variantName}` : ''
                      }`
                    : 'All tracked products and variants'}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <select
                  aria-label="Filter movement type"
                  value={historyTypeFilter}
                  onChange={(e) => {
                    const nextType = e.target.value;
                    setHistoryTypeFilter(nextType);
                    void loadMovements(historyTarget, 1, nextType);
                  }}
                  className="rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 py-1.5 text-xs font-semibold text-slate-700 focus:border-[#0878D1] focus:outline-none"
                >
                  <option value="">All Types</option>
                  <option value="receive">Received</option>
                  <option value="reduce">Reduced</option>
                  <option value="adjustment">Manual Adjustment</option>
                  <option value="order_deduct">Order Deducted</option>
                  <option value="order_restore">Order Restored</option>
                </select>
                <button
                  type="button"
                  onClick={() => setHistoryOpen(false)}
                  aria-label="Close movement history"
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              {historyLoading ? (
                <BrandLoader label="Loading stock movements..." compact />
              ) : historyError ? (
                <div role="alert" className="rounded-xl border border-orange-200 bg-orange-50 p-4 text-xs text-[#C93000]">
                  {historyError}
                </div>
              ) : historyItems.length === 0 ? (
                <div className="py-12 text-center text-sm text-slate-500">
                  No stock movements recorded yet.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {historyItems.map((m) => {
                    const badge = MOVEMENT_BADGE_MAP[m.movementType] || {
                      label: m.movementType,
                      cls: 'bg-slate-100 text-slate-700',
                    };
                    return (
                      <div
                        key={m.id}
                        className="flex flex-col justify-between gap-2 rounded-xl border border-slate-200/80 bg-slate-50/50 p-3.5 sm:flex-row sm:items-center"
                      >
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${badge.cls}`}
                            >
                              {badge.label}
                            </span>
                            <span className="truncate text-sm font-bold text-[#0B1F33]">
                              {m.productName}
                            </span>
                            {m.variantName && (
                              <span className="rounded bg-[#EBF5FF] px-1.5 py-0.5 text-[10px] font-semibold text-[#0878D1]">
                                {m.variantName}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-600">{m.reason}</p>
                          <p className="text-[11px] text-slate-400">
                            {new Date(m.createdAt).toLocaleString('en-IN')}
                            {m.adminName ? ` • By ${m.adminName}` : ' • Automated (Order)'}
                            {m.orderId && m.orderNumber && (
                              <>
                                {' • '}
                                <Link
                                  to={`/admin/orders/${m.orderId}`}
                                  onClick={() => setHistoryOpen(false)}
                                  className="font-mono font-semibold text-[#0878D1] hover:underline"
                                >
                                  {m.orderNumber}
                                </Link>
                              </>
                            )}
                          </p>
                        </div>

                        <div className="flex shrink-0 items-center gap-2.5 self-end sm:self-center">
                          <span
                            className={`font-mono text-sm font-extrabold ${
                              m.quantityChange > 0
                                ? 'text-[#047857]'
                                : m.quantityChange < 0
                                  ? 'text-[#C93000]'
                                  : 'text-slate-600'
                            }`}
                          >
                            {m.quantityChange > 0 ? `+${m.quantityChange}` : m.quantityChange}
                          </span>
                          <span className="rounded-lg bg-white px-2.5 py-1 font-mono text-xs font-semibold text-slate-700 ring-1 ring-slate-200">
                            {m.previousQuantity} → {m.newQuantity}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {historyTotalPages > 1 && (
              <div className="flex items-center justify-between border-t border-slate-200 px-6 py-3 text-xs text-slate-600">
                <span>
                  Page <strong>{historyPage}</strong> of <strong>{historyTotalPages}</strong>
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={historyPage <= 1 || historyLoading}
                    onClick={() => void loadMovements(historyTarget, historyPage - 1, historyTypeFilter)}
                    className="rounded-lg border border-slate-200 px-3 py-1 font-semibold hover:border-[#0878D1] disabled:opacity-50"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    disabled={historyPage >= historyTotalPages || historyLoading}
                    onClick={() => void loadMovements(historyTarget, historyPage + 1, historyTypeFilter)}
                    className="rounded-lg border border-slate-200 px-3 py-1 font-semibold hover:border-[#0878D1] disabled:opacity-50"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

