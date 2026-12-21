import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowDown,
  ArrowRight,
  ArrowUp,
  ArrowUpDown,
  BarChart3,
  Building2,
  Calendar,
  ChevronDown,
  Clock,
  CreditCard,
  Download,
  ExternalLink,
  FileSpreadsheet,
  IndianRupee,
  Layers,
  Loader2,
  MapPin,
  Package,
  Printer,
  RefreshCw,
  Search,
  ShoppingBag,
  ShoppingCart,
  Tag,
  TrendingDown,
  TrendingUp,
  Users,
  Wallet,
} from 'lucide-react';
import { BrandLoader } from '@/components/BrandLoader';
import { AdminSidebar } from '@/components/admin/AdminSidebar';
import { AdminTopBar } from '@/components/admin/AdminTopBar';
import {
  AdminAccessDenied,
  AdminBreadcrumb,
  AdminPagination,
  AdminStatusBadge,
  AdminSummaryCard,
  getOrderStatusBadge,
  getPaymentStatusBadge,
} from '@/components/admin/AdminUi';
import { ADMIN_NAV_ITEMS, type AdminTab } from '@/components/admin/types';
import { useAuth } from '@/context/AuthContext';
import { useCatalogue } from '@/context/CatalogueContext';
import { useToast } from '@/context/ToastContext';
import { apiFetch } from '@/lib/api';
import {
  fetchAdminTopBarMetaCached,
  getCachedAdminTopBarMeta,
  type CachedTopBarMeta,
} from '@/lib/adminCache';
import { formatInr } from '@/lib/currency';
import { formatPaymentMethodLabel } from '@/lib/orderFormat';
import { usePageMeta } from '@/lib/usePageMeta';

type DateRangeKey = '7d' | '30d' | '90d' | '12m' | 'custom' | 'all';
type GroupByKey = 'day' | 'week' | 'month';
type AnalyticsSubTab = 'overview' | 'breakdown' | 'ledger';
type ChartMetric = 'revenue' | 'orders' | 'units';
type ExportType = 'orders' | 'products' | 'categories' | 'brands' | 'daily';
type ReportSortBy = 'created_at' | 'amount' | 'units' | 'order_number';

interface SalesSummary {
  totalOrders: number;
  validOrders: number;
  cancelledOrders: number;
  deliveredOrders: number;
  totalRevenue: number;
  paidRevenue: number;
  codDueRevenue: number;
  pendingRevenue: number;
  cancelledValue: number;
  averageOrderValue: number;
  totalUnitsSold: number;
  uniqueCustomers: number;
  totalEnquiries: number;
  newEnquiries: number;
}

interface PreviousSummary {
  validOrders: number;
  totalRevenue: number;
  averageOrderValue: number;
  totalUnitsSold: number;
}

interface TimeSeriesPoint {
  bucket: string;
  label: string;
  orders: number;
  revenue: number;
  paidRevenue: number;
  unitsSold: number;
  enquiries: number;
}

interface StatusBreakdownRow {
  status: string;
  count: number;
  revenue: number;
}

interface PaymentMethodRow {
  method: string;
  count: number;
  revenue: number;
}

interface TopProductRow {
  productId: number | null;
  productName: string;
  productSlug: string;
  sku: string | null;
  categoryName: string | null;
  brandName: string | null;
  imageUrl: string | null;
  unitsSold: number;
  orderCount: number;
  revenue: number;
}

interface CategoryBreakdownRow {
  categoryId: number | null;
  categoryName: string;
  categorySlug: string | null;
  orders: number;
  unitsSold: number;
  revenue: number;
}

interface BrandBreakdownRow {
  brandId: number | null;
  brandName: string;
  brandSlug: string | null;
  orders: number;
  unitsSold: number;
  revenue: number;
}

interface TopCityRow {
  cityArea: string;
  orders: number;
  revenue: number;
}

interface TopCustomerRow {
  userId: number | null;
  customerName: string;
  mobileNumber: string;
  cityArea: string;
  orderCount: number;
  totalSpent: number;
  lastOrderAt: string;
}

interface SalesAnalyticsPayload {
  filters: {
    range: DateRangeKey;
    from: string | null;
    to: string | null;
    groupBy: GroupByKey;
    orderStatus: string | null;
    paymentMethod: string | null;
    paymentStatus: string | null;
  };
  summary: SalesSummary;
  previousSummary: PreviousSummary | null;
  timeSeries: TimeSeriesPoint[];
  statusBreakdown: StatusBreakdownRow[];
  paymentMethodBreakdown: PaymentMethodRow[];
  paymentStatusBreakdown: StatusBreakdownRow[];
  topProducts: TopProductRow[];
  categoryBreakdown: CategoryBreakdownRow[];
  brandBreakdown: BrandBreakdownRow[];
  topCities: TopCityRow[];
  topCustomers: TopCustomerRow[];
}

interface ReportLedgerRow {
  id: number;
  orderNumber: string;
  customerName: string;
  customerEmail: string | null;
  mobileNumber: string;
  cityArea: string;
  paymentMethod: string;
  paymentStatus: string;
  orderStatus: string;
  amount: number;
  unitsCount: number;
  itemsSummary: string;
  createdAt: string;
}

interface ReportLedgerTotals {
  totalOrders: number;
  validOrders: number;
  totalRevenue: number;
  totalUnits: number;
}

const RANGE_PRESETS: Array<{ key: DateRangeKey; label: string }> = [
  { key: '7d', label: '7D' },
  { key: '30d', label: '30D' },
  { key: '90d', label: '90D' },
  { key: '12m', label: '12M' },
  { key: 'all', label: 'All Time' },
  { key: 'custom', label: 'Custom' },
];

const EXPORT_OPTIONS: Array<{ type: ExportType; label: string; desc: string }> = [
  { type: 'orders', label: 'Sales Ledger (CSV)', desc: 'Filtered order-by-order report' },
  { type: 'products', label: 'Product Sales (CSV)', desc: 'Units sold & revenue per product' },
  { type: 'categories', label: 'Category Revenue (CSV)', desc: 'Breakdown by product category' },
  { type: 'brands', label: 'Brand Revenue (CSV)', desc: 'Breakdown by brand' },
  { type: 'daily', label: 'Daily Summary (CSV)', desc: 'Day-by-day orders & revenue' },
];

function computeDelta(current: number, previous: number | null | undefined): {
  label: string;
  positive: boolean;
  neutral: boolean;
} | null {
  if (previous == null) return null;
  if (previous === 0) {
    if (current === 0) return { label: '0%', positive: true, neutral: true };
    return { label: 'New', positive: true, neutral: false };
  }
  const pct = ((current - previous) / previous) * 100;
  const rounded = Math.abs(pct) >= 10 ? Math.round(pct) : Math.round(pct * 10) / 10;
  return {
    label: `${pct > 0 ? '+' : ''}${rounded}%`,
    positive: pct >= 0,
    neutral: pct === 0,
  };
}

function formatCompactInr(amount: number): string {
  if (!Number.isFinite(amount)) return '₹0';
  if (amount >= 10_000_000) return `₹${(amount / 10_000_000).toFixed(2)}Cr`;
  if (amount >= 100_000) return `₹${(amount / 100_000).toFixed(1)}L`;
  if (amount >= 1_000) return `₹${(amount / 1_000).toFixed(amount >= 10_000 ? 0 : 1)}k`;
  return `₹${Math.round(amount)}`;
}

function formatDateShort(iso: string): string {
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return '—';
  return dt.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function getTodayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function getDaysAgoIso(days: number): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - days);
  return d.toISOString().slice(0, 10);
}

function SalesTrendChart({
  series,
  metric,
  onMetricChange,
}: {
  series: TimeSeriesPoint[];
  metric: ChartMetric;
  onMetricChange: (m: ChartMetric) => void;
}) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const width = 760;
  const height = 260;
  const padLeft = 56;
  const padRight = 18;
  const padTop = 22;
  const padBottom = 38;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const config =
    metric === 'revenue'
      ? { color: '#0878D1', gradId: 'salesRevGrad', label: 'Revenue (₹)', format: (v: number) => formatCompactInr(v) }
      : metric === 'orders'
        ? { color: '#16B8A6', gradId: 'salesOrdGrad', label: 'Orders', format: (v: number) => String(Math.round(v)) }
        : { color: '#F59E0B', gradId: 'salesUnitGrad', label: 'Units Sold', format: (v: number) => String(Math.round(v)) };

  const getVal = useCallback(
    (p: TimeSeriesPoint) => (metric === 'revenue' ? p.revenue : metric === 'orders' ? p.orders : p.unitsSold),
    [metric]
  );

  const chart = useMemo(() => {
    if (series.length === 0) {
      return { maxVal: 4, linePath: '', areaPath: '', points: [], tickIndices: [] as number[], hasData: false };
    }
    const peak = Math.max(0, ...series.map(getVal));
    const hasData = peak > 0;
    const rawMax = hasData ? peak * 1.18 : metric === 'revenue' ? 1000 : 4;
    const maxVal = metric === 'revenue' ? Math.max(100, Math.ceil(rawMax / 100) * 100) : Math.max(4, Math.ceil(rawMax));

    const coords = series.map((item, idx) => {
      const val = getVal(item);
      const x = series.length === 1 ? padLeft + plotW / 2 : padLeft + (idx / (series.length - 1)) * plotW;
      const y = padTop + plotH - (val / maxVal) * plotH;
      return { x, y, val, item };
    });

    const linePath = coords.map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x} ${c.y}`).join(' ');
    const baselineY = padTop + plotH;
    const areaPath = `${linePath} L ${coords[coords.length - 1].x} ${baselineY} L ${coords[0].x} ${baselineY} Z`;

    const maxTicks = Math.min(8, series.length);
    const tickIndices: number[] = [];
    for (let t = 0; t < maxTicks; t++) {
      const idx = maxTicks === 1 ? 0 : Math.round((t / (maxTicks - 1)) * (series.length - 1));
      if (!tickIndices.includes(idx)) tickIndices.push(idx);
    }

    return { maxVal, linePath, areaPath, points: coords, tickIndices, hasData };
  }, [series, getVal, metric, plotW, plotH]);

  const active = hoveredIdx != null ? chart.points[hoveredIdx] : null;
  const gridRatios = [0, 0.25, 0.5, 0.75, 1];
  const barMode = series.length > 0 && series.length <= 20;

  return (
    <section className="admin-card p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-base font-bold text-[#0B1F33] sm:text-lg">
            Sales Trend
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            {chart.hasData
              ? `Showing ${config.label.toLowerCase()} across ${series.length} period${series.length === 1 ? '' : 's'} (excluding cancelled orders).`
              : 'No sales recorded for the selected filters and date range.'}
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-slate-200 bg-[#F5F8FC] p-1" role="group" aria-label="Chart metric">
          {(
            [
              ['revenue', 'Revenue'],
              ['orders', 'Orders'],
              ['units', 'Units'],
            ] as Array<[ChartMetric, string]>
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => onMetricChange(key)}
              className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                metric === key
                  ? 'bg-white text-[#0878D1] shadow-xs ring-1 ring-slate-200/80'
                  : 'text-slate-600 hover:text-[#0B1F33]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="relative mt-4">
        {active && (
          <div className="pointer-events-none absolute right-2 top-1 z-10 rounded-xl border border-slate-200 bg-white/95 px-3 py-2 text-[11px] shadow-lg backdrop-blur-sm">
            <p className="font-bold text-[#0B1F33]">{active.item.label}</p>
            <p className="mt-0.5 text-[#0878D1]">
              Revenue: <strong>{formatInr(active.item.revenue) || '₹0'}</strong>
            </p>
            <p className="text-[#0D9488]">
              Orders: <strong>{active.item.orders}</strong> · Units: <strong>{active.item.unitsSold}</strong>
            </p>
            {active.item.enquiries > 0 && (
              <p className="text-slate-500">
                Enquiries: <strong>{active.item.enquiries}</strong>
              </p>
            )}
          </div>
        )}

        <svg
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label={`Sales ${config.label} trend chart`}
          className="h-60 w-full overflow-visible sm:h-64"
          onMouseLeave={() => setHoveredIdx(null)}
        >
          <defs>
            <linearGradient id={config.gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={config.color} stopOpacity="0.24" />
              <stop offset="100%" stopColor={config.color} stopOpacity="0.02" />
            </linearGradient>
          </defs>

          {gridRatios.map((r) => {
            const y = padTop + plotH - r * plotH;
            return (
              <g key={r}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={width - padRight}
                  y2={y}
                  stroke="#E2E8F0"
                  strokeWidth="1"
                  strokeDasharray={r === 0 ? undefined : '3 3'}
                />
                <text
                  x={padLeft - 8}
                  y={y + 3}
                  textAnchor="end"
                  className="fill-slate-400 text-[10px] font-medium"
                >
                  {config.format(r * chart.maxVal)}
                </text>
              </g>
            );
          })}

          {chart.points.length > 0 && !barMode && (
            <>
              <path d={chart.areaPath} fill={`url(#${config.gradId})`} />
              <path
                d={chart.linePath}
                fill="none"
                stroke={config.color}
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </>
          )}

          {barMode &&
            chart.points.map((pt, idx) => {
              const slotW = plotW / Math.max(1, chart.points.length);
              const bw = Math.min(36, Math.max(8, slotW * 0.56));
              const bh = Math.max(0, padTop + plotH - pt.y);
              return (
                <rect
                  key={`bar-${pt.item.bucket}`}
                  x={pt.x - bw / 2}
                  y={pt.y}
                  width={bw}
                  height={bh}
                  rx={Math.min(6, bw / 3)}
                  fill={config.color}
                  fillOpacity={hoveredIdx === idx ? 1 : 0.82}
                />
              );
            })}

          {chart.tickIndices.map((idx) => {
            const pt = chart.points[idx];
            if (!pt) return null;
            return (
              <text
                key={`lbl-${pt.item.bucket}`}
                x={pt.x}
                y={height - 12}
                textAnchor="middle"
                className="fill-slate-500 text-[10px] font-medium"
              >
                {pt.item.label}
              </text>
            );
          })}

          {chart.points.map((pt, idx) => {
            const colW = Math.max(16, plotW / Math.max(1, chart.points.length));
            return (
              <g key={`hit-${pt.item.bucket}`} onMouseEnter={() => setHoveredIdx(idx)}>
                {hoveredIdx === idx && !barMode && (
                  <line
                    x1={pt.x}
                    y1={padTop}
                    x2={pt.x}
                    y2={padTop + plotH}
                    stroke="#94A3B8"
                    strokeDasharray="3 3"
                    strokeWidth="1"
                  />
                )}
                {!barMode && (chart.points.length <= 35 || pt.val > 0 || hoveredIdx === idx) && (
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={hoveredIdx === idx ? 5 : 2.8}
                    fill={config.color}
                    stroke="#FFFFFF"
                    strokeWidth="1.5"
                  />
                )}
                <rect
                  x={pt.x - colW / 2}
                  y={padTop}
                  width={colW}
                  height={plotH}
                  fill="transparent"
                />
              </g>
            );
          })}
        </svg>
      </div>
    </section>
  );
}

function HorizontalShareBar({
  label,
  sublabel,
  amount,
  countText,
  sharePct,
  colorClass,
}: {
  label: string;
  sublabel?: string;
  amount: number;
  countText: string;
  sharePct: number;
  colorClass: string;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between gap-2 text-xs">
        <div className="min-w-0">
          <span className="font-semibold text-[#0B1F33]">{label}</span>
          {sublabel && <span className="ml-1.5 text-slate-400">{sublabel}</span>}
        </div>
        <div className="shrink-0 text-right">
          <span className="font-bold text-[#0B1F33]">{formatInr(amount) || '₹0'}</span>
          <span className="ml-1.5 text-slate-500">({countText})</span>
        </div>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className={`h-full rounded-full transition-all duration-300 ${colorClass}`}
          style={{ width: `${Math.max(sharePct > 0 ? 3 : 0, Math.min(100, sharePct))}%` }}
        />
      </div>
    </div>
  );
}

function KpiCard({
  label,
  value,
  subtext,
  delta,
  icon: Icon,
  accent,
}: {
  label: string;
  value: string;
  subtext?: string;
  delta?: { label: string; positive: boolean; neutral: boolean } | null;
  icon: React.ComponentType<{ className?: string }>;
  accent: 'blue' | 'teal' | 'amber' | 'navy';
}) {
  const styles = {
    blue: { bar: 'border-t-[#0878D1]', iconBg: 'bg-[#EBF5FF]', iconText: 'text-[#0878D1]' },
    teal: { bar: 'border-t-[#16B8A6]', iconBg: 'bg-[#E6FAF7]', iconText: 'text-[#0D9488]' },
    amber: { bar: 'border-t-[#F59E0B]', iconBg: 'bg-amber-50', iconText: 'text-amber-700' },
    navy: { bar: 'border-t-[#0B1F33]', iconBg: 'bg-slate-100', iconText: 'text-[#0B1F33]' },
  }[accent];

  return (
    <div className={`admin-card border-t-[3px] ${styles.bar} p-5`}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{label}</p>
          <p className="mt-1.5 font-display text-2xl font-bold tracking-tight text-[#0B1F33] sm:text-[26px]">
            {value}
          </p>
        </div>
        <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${styles.iconBg} ${styles.iconText}`}>
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
        {delta && (
          <span
            className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[11px] font-bold ${
              delta.neutral
                ? 'bg-slate-100 text-slate-600'
                : delta.positive
                  ? 'bg-[#ECFDF5] text-[#047857]'
                  : 'bg-orange-50 text-[#C93000]'
            }`}
          >
            {!delta.neutral &&
              (delta.positive ? (
                <TrendingUp className="h-3 w-3" aria-hidden="true" />
              ) : (
                <TrendingDown className="h-3 w-3" aria-hidden="true" />
              ))}
            <span>{delta.label}</span>
          </span>
        )}
        {subtext && <span className="text-slate-500">{subtext}</span>}
      </div>
    </div>
  );
}

export function AdminAnalyticsPage() {
  usePageMeta(
    'Analytics & Sales Reports — Admin',
    'Monitor sales revenue, order trends, top products, categories, brands, and export sales reports.',
    '/admin/analytics',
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

  // Filter states
  const [range, setRange] = useState<DateRangeKey>('30d');
  const [customFrom, setCustomFrom] = useState<string>(() => getDaysAgoIso(29));
  const [customTo, setCustomTo] = useState<string>(() => getTodayIso());
  const [groupBy, setGroupBy] = useState<GroupByKey | ''>('');
  const [orderStatus, setOrderStatus] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('');
  const [paymentStatus, setPaymentStatus] = useState('');

  // UI states
  const [subTab, setSubTab] = useState<AnalyticsSubTab>('overview');
  const [chartMetric, setChartMetric] = useState<ChartMetric>('revenue');
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const [exportingType, setExportingType] = useState<ExportType | null>(null);
  const exportMenuRef = useRef<HTMLDivElement>(null);

  // Analytics data
  const [analytics, setAnalytics] = useState<SalesAnalyticsPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Ledger report state
  const [ledgerRows, setLedgerRows] = useState<ReportLedgerRow[]>([]);
  const [ledgerTotals, setLedgerTotals] = useState<ReportLedgerTotals>({
    totalOrders: 0,
    validOrders: 0,
    totalRevenue: 0,
    totalUnits: 0,
  });
  const [ledgerSearch, setLedgerSearch] = useState('');
  const [debouncedLedgerSearch, setDebouncedLedgerSearch] = useState('');
  const [ledgerSortBy, setLedgerSortBy] = useState<ReportSortBy>('created_at');
  const [ledgerSortDir, setLedgerSortDir] = useState<'asc' | 'desc'>('desc');
  const [ledgerPage, setLedgerPage] = useState(1);
  const [ledgerTotalPages, setLedgerTotalPages] = useState(1);
  const [ledgerLoading, setLedgerLoading] = useState(false);

  useEffect(() => {
    const t = window.setTimeout(() => {
      setDebouncedLedgerSearch(ledgerSearch);
      setLedgerPage(1);
    }, 220);
    return () => window.clearTimeout(t);
  }, [ledgerSearch]);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (exportMenuRef.current && !exportMenuRef.current.contains(e.target as Node)) {
        setExportMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const buildFilterQuery = useCallback(() => {
    const params = new URLSearchParams({ range });
    if (range === 'custom') {
      if (customFrom) params.set('from', customFrom);
      if (customTo) params.set('to', customTo);
    }
    if (groupBy) params.set('groupBy', groupBy);
    if (orderStatus) params.set('orderStatus', orderStatus);
    if (paymentMethod) params.set('paymentMethod', paymentMethod);
    if (paymentStatus) params.set('paymentStatus', paymentStatus);
    return params;
  }, [range, customFrom, customTo, groupBy, orderStatus, paymentMethod, paymentStatus]);

  const loadAnalytics = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const qs = buildFilterQuery().toString();
      const res = await apiFetch(`/api/admin/analytics/sales?${qs}`, { cache: 'no-store' });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setError(data?.error || 'Could not load sales analytics.');
        return;
      }
      setAnalytics(data as SalesAnalyticsPayload);
    } catch {
      setError('Network error while loading sales analytics.');
    } finally {
      setLoading(false);
    }
  }, [buildFilterQuery]);

  const loadLedger = useCallback(async () => {
    setLedgerLoading(true);
    try {
      const params = buildFilterQuery();
      params.set('page', String(ledgerPage));
      params.set('limit', '25');
      params.set('sortBy', ledgerSortBy);
      params.set('sortDir', ledgerSortDir);
      if (debouncedLedgerSearch.trim()) params.set('q', debouncedLedgerSearch.trim());

      const res = await apiFetch(`/api/admin/analytics/report?${params.toString()}`, {
        cache: 'no-store',
      });
      if (!res.ok) return;
      const data = await res.json();
      setLedgerRows(Array.isArray(data.items) ? data.items : []);
      if (data.totals) setLedgerTotals(data.totals);
      setLedgerTotalPages(Number(data?.pagination?.totalPages || 1));
    } finally {
      setLedgerLoading(false);
    }
  }, [buildFilterQuery, ledgerPage, ledgerSortBy, ledgerSortDir, debouncedLedgerSearch]);

  useEffect(() => {
    if (!authLoading && isAdmin) {
      void fetchAdminTopBarMetaCached().then((meta) => {
        if (meta) setTopBarMeta(meta);
      });
    }
  }, [authLoading, isAdmin]);

  useEffect(() => {
    if (!authLoading && isAdmin) {
      void loadAnalytics();
    } else if (!authLoading && !isAdmin) {
      setLoading(false);
    }
  }, [authLoading, isAdmin, loadAnalytics]);

  useEffect(() => {
    if (!authLoading && isAdmin && subTab === 'ledger') {
      void loadLedger();
    }
  }, [authLoading, isAdmin, subTab, loadLedger]);

  async function handleExportCsv(type: ExportType) {
    setExportMenuOpen(false);
    setExportingType(type);
    try {
      const params = buildFilterQuery();
      params.set('type', type);
      if (type === 'orders' && debouncedLedgerSearch.trim()) {
        params.set('q', debouncedLedgerSearch.trim());
      }
      const res = await apiFetch(`/api/admin/analytics/export?${params.toString()}`, {
        cache: 'no-store',
      });
      if (!res.ok) {
        const errJson = await res.json().catch(() => null);
        showToast({
          tone: 'error',
          title: 'Export failed',
          description: errJson?.error || 'Could not generate CSV report.',
        });
        return;
      }

      const blob = await res.blob();
      const disposition = res.headers.get('Content-Disposition') || '';
      const fileMatch = disposition.match(/filename="([^"]+)"/);
      const filename = fileMatch?.[1] || `auro-water-sales-${type}-${getTodayIso()}.csv`;

      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);

      showToast({
        tone: 'success',
        title: 'Report exported',
        description: filename,
      });
    } catch {
      showToast({
        tone: 'error',
        title: 'Export failed',
        description: 'Network error while downloading CSV.',
      });
    } finally {
      setExportingType(null);
    }
  }

  function handleToggleSort(col: ReportSortBy) {
    if (ledgerSortBy === col) {
      setLedgerSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setLedgerSortBy(col);
      setLedgerSortDir(col === 'order_number' ? 'asc' : 'desc');
    }
    setLedgerPage(1);
  }

  function renderSortIcon(col: ReportSortBy) {
    if (ledgerSortBy !== col) return <ArrowUpDown className="h-3 w-3 opacity-40" aria-hidden="true" />;
    return ledgerSortDir === 'asc' ? (
      <ArrowUp className="h-3 w-3 text-[#0878D1]" aria-hidden="true" />
    ) : (
      <ArrowDown className="h-3 w-3 text-[#0878D1]" aria-hidden="true" />
    );
  }

  function handleSelectTab(tab: AdminTab) {
    const target = ADMIN_NAV_ITEMS.find((item) => item.id === tab);
    navigate(target ? target.path : '/admin');
  }

  function handleSearchProducts(q: string) {
    const trimmed = q.trim();
    navigate(trimmed ? `/admin/products?q=${encodeURIComponent(trimmed)}` : '/admin/products');
  }

  const handleClearFilters = () => {
    setOrderStatus('');
    setPaymentMethod('');
    setPaymentStatus('');
    setGroupBy('');
    setLedgerPage(1);
  };

  const hasExtraFilters = Boolean(orderStatus || paymentMethod || paymentStatus || groupBy);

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
        redirectPath="/admin/analytics"
        description="Please sign in with an administrator account to view sales analytics and reports."
      />
    );
  }

  const sum = analytics?.summary;
  const prev = analytics?.previousSummary;
  const revDelta = sum && prev ? computeDelta(sum.totalRevenue, prev.totalRevenue) : null;
  const ordDelta = sum && prev ? computeDelta(sum.validOrders, prev.validOrders) : null;
  const unitDelta = sum && prev ? computeDelta(sum.totalUnitsSold, prev.totalUnitsSold) : null;
  const aovDelta = sum && prev ? computeDelta(sum.averageOrderValue, prev.averageOrderValue) : null;
  const periodCompareNote =
    range === 'all' ? 'All-time total' : prev ? 'vs previous period' : undefined;

  const totalPaymentRev = (analytics?.paymentMethodBreakdown || []).reduce((acc, r) => acc + r.revenue, 0);
  const totalStatusCount = (analytics?.statusBreakdown || []).reduce((acc, r) => acc + r.count, 0);
  const totalCategoryRev = (analytics?.categoryBreakdown || []).reduce((acc, r) => acc + r.revenue, 0);
  const totalBrandRev = (analytics?.brandBreakdown || []).reduce((acc, r) => acc + r.revenue, 0);
  const totalProductRev = (analytics?.topProducts || []).reduce((acc, r) => acc + r.revenue, 0);

  return (
    <div className="admin-shell flex min-h-screen bg-[#F5F8FC] text-[#0B1F33]">
      <div className="print:hidden">
        <AdminSidebar
          activeTab="analytics"
          onSelectTab={handleSelectTab}
          mobileOpen={mobileSidebarOpen}
          onCloseMobile={() => setMobileSidebarOpen(false)}
          badges={{
            orders: topBarMeta.pendingOrdersCount,
            enquiries: topBarMeta.newEnquiriesCount,
          }}
        />
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="print:hidden">
          <AdminTopBar
            activeTab="analytics"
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
        </div>

        <main id="admin-main-content" className="mx-auto w-full max-w-[1400px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="print:hidden">
            <AdminBreadcrumb
              items={[
                { label: 'Admin', to: '/admin' },
                { label: 'Analytics & Reports' },
              ]}
            />
          </div>

          {/* Page Header */}
          <div className="mt-2 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h1 className="flex items-center gap-2.5 font-display text-2xl font-bold tracking-tight text-[#0B1F33] sm:text-3xl">
                <BarChart3 className="h-6 w-6 text-[#0878D1]" aria-hidden="true" />
                <span>Analytics &amp; Sales Reports</span>
              </h1>
              <p className="mt-1 text-xs text-slate-500 sm:text-sm">
                Track revenue, order volume, top-selling products, and export sales reports.
                {analytics?.filters?.from && analytics?.filters?.to && (
                  <span className="ml-1 font-semibold text-slate-700">
                    ({formatDateShort(analytics.filters.from)} – {formatDateShort(analytics.filters.to)})
                  </span>
                )}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 print:hidden">
              <button
                type="button"
                onClick={() => window.print()}
                className="admin-btn-secondary"
              >
                <Printer className="h-4 w-4 text-slate-500" aria-hidden="true" />
                <span>Print</span>
              </button>

              <div ref={exportMenuRef} className="relative">
                <button
                  type="button"
                  disabled={exportingType !== null}
                  onClick={() => setExportMenuOpen((v) => !v)}
                  className="admin-btn-secondary"
                >
                  {exportingType ? (
                    <Loader2 className="h-4 w-4 animate-spin text-[#0878D1]" aria-hidden="true" />
                  ) : (
                    <Download className="h-4 w-4 text-[#0878D1]" aria-hidden="true" />
                  )}
                  <span>{exportingType ? 'Exporting...' : 'Export CSV'}</span>
                  <ChevronDown className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                </button>

                {exportMenuOpen && (
                  <div className="absolute right-0 top-full z-40 mt-2 w-64 overflow-hidden rounded-2xl border border-slate-200 bg-white py-1.5 shadow-xl">
                    {EXPORT_OPTIONS.map((opt) => (
                      <button
                        key={opt.type}
                        type="button"
                        onClick={() => void handleExportCsv(opt.type)}
                        className="flex w-full items-start gap-2.5 px-4 py-2.5 text-left transition-colors hover:bg-[#F5F8FC]"
                      >
                        <FileSpreadsheet className="mt-0.5 h-4 w-4 shrink-0 text-[#0D9488]" aria-hidden="true" />
                        <div>
                          <p className="text-xs font-bold text-[#0B1F33]">{opt.label}</p>
                          <p className="text-[11px] text-slate-500">{opt.desc}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  void loadAnalytics();
                  if (subTab === 'ledger') void loadLedger();
                }}
                className="admin-btn-primary"
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                <span>Refresh</span>
              </button>
            </div>
          </div>

          {/* Date Range & Filter Bar */}
          <section
            aria-label="Analytics filters"
            className="admin-card mt-5 p-4 print:hidden"
          >
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex flex-wrap rounded-xl border border-slate-200 bg-[#F5F8FC] p-1">
                {RANGE_PRESETS.map((p) => (
                  <button
                    key={p.key}
                    type="button"
                    onClick={() => {
                      setRange(p.key);
                      setLedgerPage(1);
                    }}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                      range === p.key
                        ? 'bg-[#0878D1] text-white shadow-xs'
                        : 'text-slate-600 hover:text-[#0B1F33]'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>

              {range === 'custom' && (
                <div className="flex flex-wrap items-center gap-2">
                  <Calendar className="h-4 w-4 text-slate-400" aria-hidden="true" />
                  <input
                    type="date"
                    aria-label="Start date"
                    value={customFrom}
                    onChange={(e) => {
                      setCustomFrom(e.target.value);
                      setLedgerPage(1);
                    }}
                    className="admin-input px-2.5 py-1.5 text-xs"
                  />
                  <span className="text-xs text-slate-400">to</span>
                  <input
                    type="date"
                    aria-label="End date"
                    value={customTo}
                    onChange={(e) => {
                      setCustomTo(e.target.value);
                      setLedgerPage(1);
                    }}
                    className="admin-input px-2.5 py-1.5 text-xs"
                  />
                </div>
              )}

              <div className="ml-auto flex flex-wrap items-center gap-2">
                <select
                  aria-label="Order status filter"
                  value={orderStatus}
                  onChange={(e) => {
                    setOrderStatus(e.target.value);
                    setLedgerPage(1);
                  }}
                  className="admin-input px-3 py-1.5 text-xs font-semibold text-slate-700"
                >
                  <option value="">All Order Statuses</option>
                  <option value="placed">Placed</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="dispatched">Dispatched</option>
                  <option value="delivered">Delivered</option>
                  <option value="cancelled">Cancelled</option>
                </select>

                <select
                  aria-label="Payment method filter"
                  value={paymentMethod}
                  onChange={(e) => {
                    setPaymentMethod(e.target.value);
                    setLedgerPage(1);
                  }}
                  className="admin-input px-3 py-1.5 text-xs font-semibold text-slate-700"
                >
                  <option value="">All Payment Methods</option>
                  <option value="razorpay">Online (Razorpay)</option>
                  <option value="cod">Cash on Delivery</option>
                  <option value="b2b_invoice">B2B Invoice</option>
                </select>

                <select
                  aria-label="Payment status filter"
                  value={paymentStatus}
                  onChange={(e) => {
                    setPaymentStatus(e.target.value);
                    setLedgerPage(1);
                  }}
                  className="admin-input px-3 py-1.5 text-xs font-semibold text-slate-700"
                >
                  <option value="">All Payment Statuses</option>
                  <option value="paid">Paid</option>
                  <option value="cod_due">COD Due</option>
                  <option value="pending">Pending</option>
                  <option value="failed">Failed</option>
                  <option value="cancelled">Cancelled</option>
                </select>

                <select
                  aria-label="Chart grouping"
                  value={groupBy}
                  onChange={(e) => setGroupBy(e.target.value as GroupByKey | '')}
                  className="admin-input px-3 py-1.5 text-xs font-semibold text-slate-700"
                >
                  <option value="">Group: Auto</option>
                  <option value="day">Group: Daily</option>
                  <option value="week">Group: Weekly</option>
                  <option value="month">Group: Monthly</option>
                </select>

                {hasExtraFilters && (
                  <button
                    type="button"
                    onClick={handleClearFilters}
                    className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[#0878D1] hover:bg-[#EBF5FF]"
                  >
                    Reset
                  </button>
                )}
              </div>
            </div>
          </section>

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
                onClick={() => void loadAnalytics()}
                className="rounded-lg bg-white px-3 py-1 text-xs font-semibold text-[#0B1F33] ring-1 ring-orange-200"
              >
                Retry
              </button>
            </div>
          )}

          {loading && !analytics ? (
            <div className="mt-6 admin-card p-12">
              <BrandLoader label="Loading sales analytics..." />
            </div>
          ) : (
            <div className="mt-5 space-y-5">
              {/* Primary KPI Strip */}
              <section aria-label="Primary sales KPIs" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <KpiCard
                  label="Gross Sales Revenue"
                  value={formatInr(sum?.totalRevenue ?? 0) || '₹0'}
                  delta={revDelta}
                  subtext={periodCompareNote}
                  icon={IndianRupee}
                  accent="blue"
                />
                <KpiCard
                  label="Valid Orders"
                  value={(sum?.validOrders ?? 0).toLocaleString('en-IN')}
                  delta={ordDelta}
                  subtext={
                    sum && sum.cancelledOrders > 0
                      ? `${sum.cancelledOrders} cancelled excluded`
                      : `${sum?.deliveredOrders ?? 0} delivered`
                  }
                  icon={ShoppingCart}
                  accent="teal"
                />
                <KpiCard
                  label="Units Sold"
                  value={(sum?.totalUnitsSold ?? 0).toLocaleString('en-IN')}
                  delta={unitDelta}
                  subtext={periodCompareNote}
                  icon={Package}
                  accent="amber"
                />
                <KpiCard
                  label="Avg. Order Value"
                  value={formatInr(sum?.averageOrderValue ?? 0) || '₹0'}
                  delta={aovDelta}
                  subtext={periodCompareNote}
                  icon={TrendingUp}
                  accent="navy"
                />
              </section>

              {/* Secondary Revenue Strip */}
              <section aria-label="Revenue breakdown" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                <AdminSummaryCard
                  label="Paid Revenue"
                  value={formatInr(sum?.paidRevenue ?? 0) || '₹0'}
                  icon={CreditCard}
                  accent="teal"
                />
                <AdminSummaryCard
                  label="COD Due"
                  value={formatInr(sum?.codDueRevenue ?? 0) || '₹0'}
                  icon={Wallet}
                  accent="amber"
                />
                <AdminSummaryCard
                  label="Pending Payment"
                  value={formatInr(sum?.pendingRevenue ?? 0) || '₹0'}
                  icon={Clock}
                  accent="slate"
                />
                <AdminSummaryCard
                  label="Unique Buyers"
                  value={sum?.uniqueCustomers ?? 0}
                  icon={Users}
                  accent="blue"
                />
              </section>

              {/* Sub-navigation Tabs */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3 print:hidden">
                <div className="flex flex-wrap gap-2" role="tablist" aria-label="Analytics sections">
                  {(
                    [
                      ['overview', 'Overview & Trends'],
                      ['breakdown', 'Products, Categories & Brands'],
                      ['ledger', 'Sales Report Ledger'],
                    ] as Array<[AnalyticsSubTab, string]>
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      role="tab"
                      aria-selected={subTab === id}
                      onClick={() => setSubTab(id)}
                      className={`rounded-xl px-4 py-2 text-xs font-semibold transition sm:text-sm ${
                        subTab === id
                          ? 'bg-[#0878D1] text-white shadow-xs'
                          : 'border border-slate-200 bg-white text-slate-700 hover:border-[#0878D1]/40 hover:text-[#0878D1]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                {sum && (
                  <p className="text-xs text-slate-500">
                    Enquiries in period:{' '}
                    <strong className="text-[#0B1F33]">{sum.totalEnquiries}</strong>{' '}
                    ({sum.newEnquiries} new)
                  </p>
                )}
              </div>

              {/* SUBTAB 1: OVERVIEW & TRENDS */}
              {subTab === 'overview' && analytics && (
                <div className="space-y-5">
                  <SalesTrendChart
                    series={analytics.timeSeries}
                    metric={chartMetric}
                    onMetricChange={setChartMetric}
                  />

                  <div className="grid gap-5 lg:grid-cols-12">
                    {/* Payment Methods */}
                    <section className="admin-card p-5 lg:col-span-6">
                      <h2 className="flex items-center gap-2 font-display text-base font-bold text-[#0B1F33]">
                        <CreditCard className="h-4 w-4 text-[#0878D1]" aria-hidden="true" />
                        <span>Sales by Payment Method</span>
                      </h2>
                      <div className="mt-4 space-y-4">
                        {analytics.paymentMethodBreakdown.length === 0 ? (
                          <p className="py-6 text-center text-xs text-slate-500">No payment data in this period.</p>
                        ) : (
                          analytics.paymentMethodBreakdown.map((pm, idx) => {
                            const share = totalPaymentRev > 0 ? (pm.revenue / totalPaymentRev) * 100 : 0;
                            const colors = ['bg-[#0878D1]', 'bg-[#16B8A6]', 'bg-[#F59E0B]'];
                            return (
                              <HorizontalShareBar
                                key={pm.method}
                                label={formatPaymentMethodLabel(pm.method)}
                                sublabel={`${share.toFixed(0)}%`}
                                amount={pm.revenue}
                                countText={`${pm.count} order${pm.count === 1 ? '' : 's'}`}
                                sharePct={share}
                                colorClass={colors[idx % colors.length]}
                              />
                            );
                          })
                        )}
                      </div>
                    </section>

                    {/* Order Status Breakdown */}
                    <section className="admin-card p-5 lg:col-span-6">
                      <h2 className="flex items-center gap-2 font-display text-base font-bold text-[#0B1F33]">
                        <ShoppingBag className="h-4 w-4 text-[#0D9488]" aria-hidden="true" />
                        <span>Order Fulfillment Breakdown</span>
                      </h2>
                      <div className="mt-4 space-y-3">
                        {analytics.statusBreakdown.length === 0 ? (
                          <p className="py-6 text-center text-xs text-slate-500">No orders recorded in this period.</p>
                        ) : (
                          analytics.statusBreakdown.map((st) => {
                            const badge = getOrderStatusBadge(st.status);
                            const pct = totalStatusCount > 0 ? (st.count / totalStatusCount) * 100 : 0;
                            return (
                              <div key={st.status} className="space-y-1.5">
                                <div className="flex items-center justify-between gap-2 text-xs">
                                  <AdminStatusBadge label={badge.label} tone={badge.tone} showDot />
                                  <span className="text-slate-600">
                                    <strong className="text-[#0B1F33]">{st.count}</strong> ({pct.toFixed(0)}%) ·{' '}
                                    <strong className="text-[#0B1F33]">{formatInr(st.revenue) || '₹0'}</strong>
                                  </span>
                                </div>
                                <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                                  <div
                                    className="h-full rounded-full bg-[#0878D1]/80"
                                    style={{ width: `${Math.max(pct > 0 ? 3 : 0, pct)}%` }}
                                  />
                                </div>
                              </div>
                            );
                          })
                        )}
                      </div>
                    </section>
                  </div>

                  <div className="grid gap-5 lg:grid-cols-12">
                    {/* Top Products Preview */}
                    <section className="admin-card overflow-hidden lg:col-span-8">
                      <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                        <h2 className="font-display text-base font-bold text-[#0B1F33]">
                          Top Selling Products
                        </h2>
                        <button
                          type="button"
                          onClick={() => setSubTab('breakdown')}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#0878D1] hover:underline print:hidden"
                        >
                          <span>Full breakdown</span>
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                      {analytics.topProducts.length === 0 ? (
                        <p className="px-5 py-10 text-center text-xs text-slate-500">
                          No product sales recorded in this period.
                        </p>
                      ) : (
                        <div className="overflow-x-auto">
                          <table className="min-w-full divide-y divide-slate-100 text-sm">
                            <thead className="bg-[#F8FAFC] text-left text-xs font-bold uppercase tracking-wider text-slate-500">
                              <tr>
                                <th className="px-5 py-3">Product</th>
                                <th className="px-4 py-3 text-right">Units</th>
                                <th className="px-4 py-3 text-right">Orders</th>
                                <th className="px-5 py-3 text-right">Revenue</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                              {analytics.topProducts.slice(0, 6).map((p, idx) => (
                                <tr key={`${p.productId ?? 'x'}-${p.productSlug}-${idx}`} className="hover:bg-[#F5F8FC]/60">
                                  <td className="px-5 py-3">
                                    <div className="flex items-center gap-3">
                                      <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-white p-0.5">
                                        {p.imageUrl ? (
                                          <img src={p.imageUrl} alt={p.productName} className="h-full w-full object-contain" />
                                        ) : (
                                          <Package className="h-4 w-4 text-slate-300" aria-hidden="true" />
                                        )}
                                      </div>
                                      <div className="min-w-0">
                                        {p.productId ? (
                                          <Link
                                            to={`/admin/products/${p.productId}`}
                                            className="line-clamp-1 font-semibold text-[#0B1F33] hover:text-[#0878D1]"
                                          >
                                            {p.productName}
                                          </Link>
                                        ) : (
                                          <span className="line-clamp-1 font-semibold text-[#0B1F33]">{p.productName}</span>
                                        )}
                                        <p className="truncate text-[11px] text-slate-500">
                                          {[p.categoryName, p.brandName, p.sku].filter(Boolean).join(' · ') || '—'}
                                        </p>
                                      </div>
                                    </div>
                                  </td>
                                  <td className="px-4 py-3 text-right text-xs font-semibold text-slate-700">
                                    {p.unitsSold}
                                  </td>
                                  <td className="px-4 py-3 text-right text-xs text-slate-600">
                                    {p.orderCount}
                                  </td>
                                  <td className="px-5 py-3 text-right text-xs font-bold text-[#0B1F33]">
                                    {formatInr(p.revenue) || '₹0'}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </section>

                    {/* Top Cities */}
                    <section className="admin-card p-5 lg:col-span-4">
                      <h2 className="flex items-center gap-2 font-display text-base font-bold text-[#0B1F33]">
                        <MapPin className="h-4 w-4 text-[#F59E0B]" aria-hidden="true" />
                        <span>Top Cities / Areas</span>
                      </h2>
                      <div className="mt-4 divide-y divide-slate-100">
                        {analytics.topCities.length === 0 ? (
                          <p className="py-8 text-center text-xs text-slate-500">No city data yet.</p>
                        ) : (
                          analytics.topCities.map((c) => (
                            <div key={c.cityArea} className="flex items-center justify-between gap-3 py-2.5 text-xs">
                              <div className="min-w-0">
                                <p className="truncate font-semibold text-[#0B1F33]">{c.cityArea}</p>
                                <p className="text-[11px] text-slate-500">
                                  {c.orders} order{c.orders === 1 ? '' : 's'}
                                </p>
                              </div>
                              <span className="shrink-0 font-bold text-[#0B1F33]">
                                {formatInr(c.revenue) || '₹0'}
                              </span>
                            </div>
                          ))
                        )}
                      </div>
                    </section>
                  </div>
                </div>
              )}

              {/* SUBTAB 2: PRODUCTS, CATEGORIES & BRANDS */}
              {subTab === 'breakdown' && analytics && (
                <div className="space-y-5">
                  <div className="grid gap-5 lg:grid-cols-2">
                    {/* Categories */}
                    <section className="admin-card p-5">
                      <div className="flex items-center justify-between gap-2">
                        <h2 className="flex items-center gap-2 font-display text-base font-bold text-[#0B1F33]">
                          <Layers className="h-4 w-4 text-[#16B8A6]" aria-hidden="true" />
                          <span>Revenue by Category</span>
                        </h2>
                        <button
                          type="button"
                          onClick={() => void handleExportCsv('categories')}
                          className="text-xs font-semibold text-[#0878D1] hover:underline print:hidden"
                        >
                          Export CSV
                        </button>
                      </div>
                      <div className="mt-4 space-y-3.5">
                        {analytics.categoryBreakdown.length === 0 ? (
                          <p className="py-8 text-center text-xs text-slate-500">No category sales in this period.</p>
                        ) : (
                          analytics.categoryBreakdown.map((c) => {
                            const share = totalCategoryRev > 0 ? (c.revenue / totalCategoryRev) * 100 : 0;
                            return (
                              <HorizontalShareBar
                                key={`${c.categoryId ?? 'none'}-${c.categoryName}`}
                                label={c.categoryName}
                                sublabel={`${share.toFixed(0)}%`}
                                amount={c.revenue}
                                countText={`${c.unitsSold} units`}
                                sharePct={share}
                                colorClass="bg-[#16B8A6]"
                              />
                            );
                          })
                        )}
                      </div>
                    </section>

                    {/* Brands */}
                    <section className="admin-card p-5">
                      <div className="flex items-center justify-between gap-2">
                        <h2 className="flex items-center gap-2 font-display text-base font-bold text-[#0B1F33]">
                          <Tag className="h-4 w-4 text-[#F59E0B]" aria-hidden="true" />
                          <span>Revenue by Brand</span>
                        </h2>
                        <button
                          type="button"
                          onClick={() => void handleExportCsv('brands')}
                          className="text-xs font-semibold text-[#0878D1] hover:underline print:hidden"
                        >
                          Export CSV
                        </button>
                      </div>
                      <div className="mt-4 space-y-3.5">
                        {analytics.brandBreakdown.length === 0 ? (
                          <p className="py-8 text-center text-xs text-slate-500">No brand sales in this period.</p>
                        ) : (
                          analytics.brandBreakdown.map((b) => {
                            const share = totalBrandRev > 0 ? (b.revenue / totalBrandRev) * 100 : 0;
                            return (
                              <HorizontalShareBar
                                key={`${b.brandId ?? 'none'}-${b.brandName}`}
                                label={b.brandName}
                                sublabel={`${share.toFixed(0)}%`}
                                amount={b.revenue}
                                countText={`${b.unitsSold} units`}
                                sharePct={share}
                                colorClass="bg-[#0878D1]"
                              />
                            );
                          })
                        )}
                      </div>
                    </section>
                  </div>

                  {/* Full Top Products Table */}
                  <section className="admin-card overflow-hidden">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-4">
                      <div>
                        <h2 className="font-display text-base font-bold text-[#0B1F33]">
                          Product Performance Report
                        </h2>
                        <p className="text-xs text-slate-500">
                          Top {analytics.topProducts.length} products ranked by revenue (non-cancelled orders).
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => void handleExportCsv('products')}
                        className="admin-btn-secondary py-1.5 text-xs print:hidden"
                      >
                        <Download className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Export Products CSV</span>
                      </button>
                    </div>
                    {analytics.topProducts.length === 0 ? (
                      <p className="px-5 py-12 text-center text-xs text-slate-500">No product sales in this period.</p>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-100 text-sm">
                          <thead className="bg-[#F8FAFC] text-left text-xs font-bold uppercase tracking-wider text-slate-500">
                            <tr>
                              <th className="px-5 py-3">Product</th>
                              <th className="px-4 py-3">Category / Brand</th>
                              <th className="px-4 py-3 text-right">Units Sold</th>
                              <th className="px-4 py-3 text-right">Orders</th>
                              <th className="px-4 py-3 text-right">Revenue</th>
                              <th className="px-5 py-3 text-right">Share</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {analytics.topProducts.map((p, idx) => {
                              const share = totalProductRev > 0 ? (p.revenue / totalProductRev) * 100 : 0;
                              return (
                                <tr key={`${p.productId ?? 'x'}-${p.productSlug}-${idx}`} className="hover:bg-[#F5F8FC]/60">
                                  <td className="px-5 py-3">
                                    <div className="flex items-center gap-3">
                                      <span className="w-5 text-xs font-bold text-slate-400">#{idx + 1}</span>
                                      <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-white p-0.5">
                                        {p.imageUrl ? (
                                          <img src={p.imageUrl} alt={p.productName} className="h-full w-full object-contain" />
                                        ) : (
                                          <Package className="h-4 w-4 text-slate-300" aria-hidden="true" />
                                        )}
                                      </div>
                                      <div className="min-w-0">
                                        {p.productId ? (
                                          <Link
                                            to={`/admin/products/${p.productId}`}
                                            className="line-clamp-1 font-semibold text-[#0B1F33] hover:text-[#0878D1]"
                                          >
                                            {p.productName}
                                          </Link>
                                        ) : (
                                          <span className="line-clamp-1 font-semibold text-[#0B1F33]">{p.productName}</span>
                                        )}
                                        <p className="font-mono text-[11px] text-slate-500">{p.sku || '—'}</p>
                                      </div>
                                    </div>
                                  </td>
                                  <td className="px-4 py-3 text-xs text-slate-600">
                                    {[p.categoryName, p.brandName].filter(Boolean).join(' · ') || '—'}
                                  </td>
                                  <td className="px-4 py-3 text-right text-xs font-semibold text-[#0B1F33]">
                                    {p.unitsSold}
                                  </td>
                                  <td className="px-4 py-3 text-right text-xs text-slate-600">
                                    {p.orderCount}
                                  </td>
                                  <td className="px-4 py-3 text-right text-xs font-bold text-[#0B1F33]">
                                    {formatInr(p.revenue) || '₹0'}
                                  </td>
                                  <td className="px-5 py-3 text-right text-xs">
                                    <div className="inline-flex items-center gap-2">
                                      <div className="hidden h-1.5 w-16 overflow-hidden rounded-full bg-slate-100 sm:block">
                                        <div
                                          className="h-full rounded-full bg-[#0878D1]"
                                          style={{ width: `${Math.max(share > 0 ? 4 : 0, share)}%` }}
                                        />
                                      </div>
                                      <span className="w-9 font-semibold text-slate-600">{share.toFixed(1)}%</span>
                                    </div>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </section>

                  {/* Top Customers */}
                  <section className="admin-card overflow-hidden">
                    <div className="border-b border-slate-100 px-5 py-4">
                      <h2 className="flex items-center gap-2 font-display text-base font-bold text-[#0B1F33]">
                        <Building2 className="h-4 w-4 text-[#0878D1]" aria-hidden="true" />
                        <span>Top Buyers in Period</span>
                      </h2>
                    </div>
                    {analytics.topCustomers.length === 0 ? (
                      <p className="px-5 py-10 text-center text-xs text-slate-500">No buyer activity in this period.</p>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-100 text-sm">
                          <thead className="bg-[#F8FAFC] text-left text-xs font-bold uppercase tracking-wider text-slate-500">
                            <tr>
                              <th className="px-5 py-3">Customer</th>
                              <th className="px-4 py-3">City / Area</th>
                              <th className="px-4 py-3 text-right">Orders</th>
                              <th className="px-4 py-3 text-right">Last Order</th>
                              <th className="px-5 py-3 text-right">Total Spent</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {analytics.topCustomers.map((c, idx) => (
                              <tr key={`${c.userId ?? 'g'}-${c.mobileNumber}-${idx}`} className="hover:bg-[#F5F8FC]/60">
                                <td className="px-5 py-3">
                                  {c.userId ? (
                                    <Link
                                      to={`/admin/customers/${c.userId}`}
                                      className="font-semibold text-[#0878D1] hover:underline"
                                    >
                                      {c.customerName}
                                    </Link>
                                  ) : (
                                    <span className="font-semibold text-[#0B1F33]">{c.customerName}</span>
                                  )}
                                  <p className="text-[11px] text-slate-500">{c.mobileNumber}</p>
                                </td>
                                <td className="px-4 py-3 text-xs text-slate-600">{c.cityArea || '—'}</td>
                                <td className="px-4 py-3 text-right text-xs font-semibold text-[#0B1F33]">{c.orderCount}</td>
                                <td className="px-4 py-3 text-right text-xs text-slate-500">{formatDateShort(c.lastOrderAt)}</td>
                                <td className="px-5 py-3 text-right text-xs font-bold text-[#0B1F33]">
                                  {formatInr(c.totalSpent) || '₹0'}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </section>
                </div>
              )}

              {/* SUBTAB 3: SALES REPORT LEDGER */}
              {subTab === 'ledger' && (
                <div className="space-y-4">
                  {/* Search + Totals Bar */}
                  <div className="admin-card flex flex-col gap-3 p-4 lg:flex-row lg:items-center">
                    <div className="relative flex-1 print:hidden">
                      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                      <input
                        type="search"
                        value={ledgerSearch}
                        onChange={(e) => setLedgerSearch(e.target.value)}
                        placeholder="Search order #, customer, mobile, city, or product..."
                        className="admin-input w-full py-2 pl-9 pr-3 text-sm"
                      />
                    </div>

                    <div className="flex flex-wrap items-center gap-3 text-xs">
                      <span className="rounded-lg bg-[#F5F8FC] px-3 py-1.5 font-semibold text-slate-600 ring-1 ring-slate-200">
                        Orders: <strong className="text-[#0B1F33]">{ledgerTotals.totalOrders}</strong>
                      </span>
                      <span className="rounded-lg bg-[#EBF5FF] px-3 py-1.5 font-semibold text-[#0878D1] ring-1 ring-[#0878D1]/15">
                        Valid Revenue: <strong>{formatInr(ledgerTotals.totalRevenue) || '₹0'}</strong>
                      </span>
                      <span className="rounded-lg bg-[#E6FAF7] px-3 py-1.5 font-semibold text-[#0F766E] ring-1 ring-[#16B8A6]/20">
                        Units: <strong>{ledgerTotals.totalUnits}</strong>
                      </span>
                      <button
                        type="button"
                        onClick={() => void handleExportCsv('orders')}
                        className="admin-btn-secondary py-1.5 text-xs print:hidden"
                      >
                        <Download className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Export Filtered CSV</span>
                      </button>
                    </div>
                  </div>

                  {/* Report Table */}
                  <div className="admin-card overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-slate-200 text-sm">
                        <thead className="bg-[#F8FAFC] text-left text-xs font-bold uppercase tracking-wider text-slate-500">
                          <tr>
                            <th className="px-4 py-3">
                              <button
                                type="button"
                                onClick={() => handleToggleSort('order_number')}
                                className="inline-flex items-center gap-1 uppercase hover:text-[#0878D1]"
                              >
                                Order # {renderSortIcon('order_number')}
                              </button>
                            </th>
                            <th className="px-4 py-3">
                              <button
                                type="button"
                                onClick={() => handleToggleSort('created_at')}
                                className="inline-flex items-center gap-1 uppercase hover:text-[#0878D1]"
                              >
                                Date {renderSortIcon('created_at')}
                              </button>
                            </th>
                            <th className="px-4 py-3">Customer / City</th>
                            <th className="px-4 py-3">Items</th>
                            <th className="px-4 py-3">Payment</th>
                            <th className="px-4 py-3">Status</th>
                            <th className="px-4 py-3 text-right">
                              <button
                                type="button"
                                onClick={() => handleToggleSort('units')}
                                className="inline-flex items-center gap-1 uppercase hover:text-[#0878D1]"
                              >
                                Units {renderSortIcon('units')}
                              </button>
                            </th>
                            <th className="px-4 py-3 text-right">
                              <button
                                type="button"
                                onClick={() => handleToggleSort('amount')}
                                className="inline-flex items-center gap-1 uppercase hover:text-[#0878D1]"
                              >
                                Amount {renderSortIcon('amount')}
                              </button>
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {ledgerLoading && ledgerRows.length === 0 ? (
                            <tr>
                              <td colSpan={8} className="px-4 py-12 text-center text-xs text-slate-500">
                                Loading sales report ledger...
                              </td>
                            </tr>
                          ) : ledgerRows.length === 0 ? (
                            <tr>
                              <td colSpan={8} className="px-4 py-12 text-center text-xs text-slate-500">
                                No matching orders found for the selected filters.
                              </td>
                            </tr>
                          ) : (
                            ledgerRows.map((row) => {
                              const oBadge = getOrderStatusBadge(row.orderStatus);
                              const pBadge = getPaymentStatusBadge(row.paymentStatus);
                              return (
                                <tr key={row.id} className="hover:bg-[#F5F8FC]/60">
                                  <td className="whitespace-nowrap px-4 py-3 font-mono text-xs font-bold">
                                    <Link
                                      to={`/admin/orders/${row.id}`}
                                      className="inline-flex items-center gap-1 text-[#0878D1] hover:underline"
                                    >
                                      <span>{row.orderNumber}</span>
                                      <ExternalLink className="h-3 w-3 opacity-60 print:hidden" aria-hidden="true" />
                                    </Link>
                                  </td>
                                  <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-600">
                                    {formatDateShort(row.createdAt)}
                                  </td>
                                  <td className="px-4 py-3 text-xs">
                                    <p className="font-semibold text-[#0B1F33]">{row.customerName}</p>
                                    <p className="text-[11px] text-slate-500">
                                      {[row.cityArea, row.mobileNumber].filter(Boolean).join(' · ')}
                                    </p>
                                  </td>
                                  <td className="max-w-[240px] truncate px-4 py-3 text-xs text-slate-600" title={row.itemsSummary}>
                                    {row.itemsSummary || '—'}
                                  </td>
                                  <td className="whitespace-nowrap px-4 py-3 text-xs">
                                    <div className="flex flex-col items-start gap-1">
                                      <AdminStatusBadge label={pBadge.label} tone={pBadge.tone} />
                                      <span className="text-[10px] text-slate-500">
                                        {formatPaymentMethodLabel(row.paymentMethod)}
                                      </span>
                                    </div>
                                  </td>
                                  <td className="whitespace-nowrap px-4 py-3">
                                    <AdminStatusBadge label={oBadge.label} tone={oBadge.tone} showDot />
                                  </td>
                                  <td className="whitespace-nowrap px-4 py-3 text-right text-xs font-semibold text-slate-700">
                                    {row.unitsCount}
                                  </td>
                                  <td className="whitespace-nowrap px-4 py-3 text-right text-xs font-bold text-[#0B1F33]">
                                    {formatInr(row.amount) || '₹0'}
                                  </td>
                                </tr>
                              );
                            })
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div className="print:hidden">
                    <AdminPagination
                      page={ledgerPage}
                      totalPages={ledgerTotalPages}
                      total={ledgerTotals.totalOrders}
                      itemLabel="orders"
                      disabled={ledgerLoading}
                      onPageChange={setLedgerPage}
                    />
                  </div>
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
