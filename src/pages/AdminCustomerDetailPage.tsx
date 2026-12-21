import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Activity,
  AlertCircle,
  ArrowLeft,
  Building2,
  Calendar,
  Edit3,
  ExternalLink,
  Mail,
  MapPin,
  Phone,
  RefreshCw,
  ShieldAlert,
  ShoppingBag,
  ShoppingCart,
  User,
} from 'lucide-react';
import { BrandLoader } from '@/components/BrandLoader';
import {
  AdminCustomerEditModal,
  type CustomerUpdatePayload,
} from '@/components/admin/AdminCustomerEditModal';
import { AdminSidebar } from '@/components/admin/AdminSidebar';
import { AdminTopBar } from '@/components/admin/AdminTopBar';
import {
  ADMIN_NAV_ITEMS,
  type AdminCustomerDetail,
  type AdminCustomerOrder,
  type AdminTab,
} from '@/components/admin/types';
import { useAuth } from '@/context/AuthContext';
import { useCatalogue } from '@/context/CatalogueContext';
import { useToast } from '@/context/ToastContext';
import { apiFetch } from '@/lib/api';
import { usePageMeta } from '@/lib/usePageMeta';

type CustomerDetailTab = 'overview' | 'orders' | 'addresses' | 'activity';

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

const ORDER_STATUS_STYLES: Record<string, string> = {
  placed: 'bg-[#EBF5FF] text-[#0878D1]',
  confirmed: 'bg-indigo-50 text-indigo-700',
  dispatched: 'bg-amber-50 text-amber-800',
  delivered: 'bg-[#ECFDF5] text-[#047857]',
  cancelled: 'bg-rose-50 text-rose-700',
};

const PAYMENT_STATUS_STYLES: Record<string, string> = {
  paid: 'bg-[#ECFDF5] text-[#047857]',
  cod_due: 'bg-amber-50 text-amber-800',
  pending: 'bg-slate-100 text-slate-700',
  failed: 'bg-rose-50 text-rose-700',
  cancelled: 'bg-slate-100 text-slate-600',
};

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'AU';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function formatInr(amount: number | null | undefined): string {
  if (amount == null || Number.isNaN(amount)) return 'Confirm';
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

function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return '—';
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return '—';
  return dt.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function AdminCustomerDetailPage() {
  const { customerId } = useParams<{ customerId: string }>();
  const navigate = useNavigate();
  const { user, isAdmin, loading: authLoading, signOut } = useAuth();
  const { categories: catalogueCategories, brands: catalogueBrands } = useCatalogue();
  const { showToast } = useToast();

  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [activeTab, setActiveTab] = useState<CustomerDetailTab>('overview');
  const [editOpen, setEditOpen] = useState(false);

  const [customer, setCustomer] = useState<AdminCustomerDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [topBarMeta, setTopBarMeta] = useState<TopBarOverviewMeta>({
    newEnquiriesCount: 0,
    pendingOrdersCount: 0,
    recentEnquiries: [],
    recentOrders: [],
  });

  const tabRefs = useRef<Record<CustomerDetailTab, HTMLButtonElement | null>>({
    overview: null,
    orders: null,
    addresses: null,
    activity: null,
  });

  usePageMeta(
    customer ? `${customer.fullName} — Customer Details — Admin` : 'Customer Details — Admin',
    'View customer profile, contact information, orders, saved addresses, and account activity.',
    `/admin/customers/${customerId || ''}`,
    { noIndex: true }
  );

  const loadCustomer = useCallback(async () => {
    const id = Number(customerId);
    if (!customerId || !Number.isInteger(id) || id <= 0) {
      setNotFound(true);
      setError('Invalid customer ID.');
      setCustomer(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    setNotFound(false);
    setError(null);
    try {
      const res = await apiFetch(`/api/admin/users/${id}`, { cache: 'no-store' });
      const data = await res.json().catch(() => null);
      if (res.status === 404) {
        setNotFound(true);
        setError(data?.error || 'Customer account not found.');
        setCustomer(null);
        return;
      }
      if (!res.ok || !data?.customer) {
        setError(data?.error || 'Could not load customer details.');
        setCustomer(null);
        return;
      }
      setCustomer(data.customer as AdminCustomerDetail);
    } catch {
      setError('Network error while loading customer details.');
      setCustomer(null);
    } finally {
      setLoading(false);
    }
  }, [customerId]);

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
      setActiveTab('overview');
      void loadCustomer();
      void loadTopBarMeta();
    } else if (!authLoading && !isAdmin) {
      setLoading(false);
    }
  }, [authLoading, isAdmin, loadCustomer, loadTopBarMeta]);

  const handleSelectAdminTab = useCallback(
    (tab: AdminTab) => {
      const target = ADMIN_NAV_ITEMS.find((item) => item.id === tab);
      navigate(target ? target.path : '/admin');
    },
    [navigate]
  );

  const handleOpenMobileSidebar = useCallback(() => setMobileSidebarOpen(true), []);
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

  const activityItems = useMemo(() => {
    if (!customer) return [];
    const list: Array<{
      id: string;
      kind: 'order' | 'enquiry' | 'b2b';
      title: string;
      subtitle: string;
      status: string;
      date: string;
      to?: string;
    }> = [];

    for (const o of customer.orders) {
      list.push({
        id: `ord-${o.id}`,
        kind: 'order',
        title: `Order ${o.orderNumber} (${formatInr(o.subtotalAmount)})`,
        subtitle: `${o.itemCount} ${o.itemCount === 1 ? 'item' : 'items'} • ${o.paymentMethod.toUpperCase()}`,
        status: o.orderStatus,
        date: o.createdAt,
        to: `/admin/orders/${o.id}`,
      });
    }

    for (const e of customer.enquiries) {
      list.push({
        id: `enq-${e.id}`,
        kind: 'enquiry',
        title: e.productName ? `Enquiry for ${e.productName}` : `Enquiry: ${e.intendedUse}`,
        subtitle: `${e.intendedUse} • ${e.cityArea}`,
        status: e.status,
        date: e.createdAt,
        to: `/admin/enquiries/${e.id}`,
      });
    }

    for (const b of customer.b2bRequests) {
      list.push({
        id: `b2b-${b.id}`,
        kind: 'b2b',
        title: `B2B Request: ${b.serviceType}`,
        subtitle: `${b.companyName}${b.capacityRequirement ? ` • ${b.capacityRequirement}` : ''}`,
        status: b.status,
        date: b.createdAt,
      });
    }

    list.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    return list;
  }, [customer]);

  const tabs: Array<{ id: CustomerDetailTab; label: string }> = useMemo(
    () => [
      { id: 'overview', label: 'Overview' },
      { id: 'orders', label: `Orders (${customer?.orders.length ?? 0})` },
      { id: 'addresses', label: `Addresses (${customer?.addresses.length ?? 0})` },
      { id: 'activity', label: `Activity (${activityItems.length})` },
    ],
    [customer?.orders.length, customer?.addresses.length, activityItems.length]
  );

  function handleTabKeyDown(e: React.KeyboardEvent<HTMLButtonElement>, currentIdx: number) {
    let nextIdx = currentIdx;
    if (e.key === 'ArrowRight') nextIdx = (currentIdx + 1) % tabs.length;
    else if (e.key === 'ArrowLeft') nextIdx = (currentIdx - 1 + tabs.length) % tabs.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = tabs.length - 1;
    else return;

    e.preventDefault();
    const nextTab = tabs[nextIdx].id;
    setActiveTab(nextTab);
    tabRefs.current[nextTab]?.focus();
  }

  function handleCustomerSaved(_id: number, updated: CustomerUpdatePayload) {
    setCustomer((prev) =>
      prev
        ? {
            ...prev,
            fullName: updated.fullName,
            cityArea: updated.cityArea,
            companyName: updated.companyName,
            gstNumber: updated.gstNumber,
            role: updated.role,
            accountType: updated.accountType,
            isActive: updated.isActive,
          }
        : prev
    );
    showToast({
      tone: 'success',
      title: 'Customer updated',
      description: updated.fullName,
    });
  }

  function renderOrderRows(ordersList: AdminCustomerOrder[]) {
    return ordersList.map((ord) => {
      const firstItem = ord.itemsPreview[0];
      const extraItemsCount = Math.max(0, ord.itemsPreview.length - 1);
      const skuList = ord.itemsPreview.map((it) => it.sku).filter(Boolean);

      return (
        <tr key={ord.id} className="transition-colors hover:bg-[#F5F8FC]/70">
          <td className="px-4 py-3.5 align-top">
            <Link
              to={`/admin/orders/${ord.id}`}
              className="font-mono text-xs font-bold text-[#0878D1] hover:underline sm:text-sm"
            >
              {ord.orderNumber}
            </Link>
            <p className="mt-0.5 text-[11px] text-slate-500">{formatDate(ord.createdAt)}</p>
          </td>

          <td className="px-4 py-3.5 align-top">
            <span
              className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
                ORDER_STATUS_STYLES[ord.orderStatus] || 'bg-slate-100 text-slate-700'
              }`}
            >
              {ord.orderStatus}
            </span>
          </td>

          <td className="px-4 py-3.5 align-top">
            <span
              className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase ${
                PAYMENT_STATUS_STYLES[ord.paymentStatus] || 'bg-slate-100 text-slate-700'
              }`}
            >
              {ord.paymentStatus.replace(/_/g, ' ')}
            </span>
          </td>

          <td className="px-4 py-3.5 align-top text-xs font-bold text-[#0B1F33] sm:text-sm">
            {formatInr(ord.subtotalAmount)}
          </td>

          <td className="px-4 py-3.5 align-top text-xs text-slate-700">
            {firstItem ? (
              <div>
                <p className="font-semibold text-[#0B1F33]">
                  {firstItem.productName}
                  {firstItem.quantity > 1 ? ` ×${firstItem.quantity}` : ''}
                </p>
                {extraItemsCount > 0 && (
                  <p className="text-[11px] text-slate-500">
                    +{extraItemsCount} more {extraItemsCount === 1 ? 'product' : 'products'}
                  </p>
                )}
              </div>
            ) : (
              <span className="text-slate-400">—</span>
            )}
          </td>

          <td className="px-4 py-3.5 align-top font-mono text-xs text-slate-600">
            {skuList.length > 0 ? skuList.join(', ') : '—'}
          </td>

          <td className="px-4 py-3.5 text-right align-top">
            <Link
              to={`/admin/orders/${ord.id}`}
              className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#0878D1] transition-colors hover:border-[#0878D1] hover:bg-[#EBF5FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0878D1]"
            >
              <span>View Details</span>
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </Link>
          </td>
        </tr>
      );
    });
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
            Please sign in with an administrator account to view customer details.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              to={`/auth/signin?redirect=${encodeURIComponent(`/admin/customers/${customerId || ''}`)}`}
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

  const recentOrders = customer ? customer.orders.slice(0, 5) : [];

  return (
    <div className="admin-shell flex min-h-screen bg-[#F5F8FC] text-[#0B1F33]">
      <AdminSidebar
        activeTab="users"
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
          activeTab="users"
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
          {/* Breadcrumb */}
          <nav
            aria-label="Customer breadcrumb"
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
              to="/admin/customers"
              className="font-medium text-slate-500 transition-colors hover:text-[#0878D1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0878D1]"
            >
              Customers
            </Link>
            <span className="text-slate-300" aria-hidden="true">
              /
            </span>
            <span className="truncate font-semibold text-[#0B1F33]">
              {customer ? customer.fullName : loading ? 'Loading...' : `Customer #${customerId || ''}`}
            </span>
          </nav>

          {/* Back Link */}
          <div className="mt-2">
            <Link
              to="/admin/customers"
              className="inline-flex items-center gap-1.5 rounded-lg py-1 text-xs font-semibold text-[#0878D1] transition-colors hover:text-[#0663AE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0878D1] sm:text-sm"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Customers</span>
            </Link>
          </div>

          {loading ? (
            <div className="mt-6">
              <BrandLoader label="Loading customer profile..." />
            </div>
          ) : notFound || error || !customer ? (
            <section className="mt-6 rounded-2xl border border-slate-200/90 bg-white p-8 text-center shadow-sm sm:p-12">
              {notFound ? (
                <User className="mx-auto h-11 w-11 text-slate-300" aria-hidden="true" />
              ) : (
                <AlertCircle className="mx-auto h-11 w-11 text-[#FF4208]" aria-hidden="true" />
              )}
              <h1 className="mt-4 font-display text-xl font-bold text-[#0B1F33]">
                {notFound ? 'Customer not found' : 'Unable to load customer'}
              </h1>
              <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-600">
                {error || 'The requested customer account does not exist.'}
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Link
                  to="/admin/customers"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#0878D1] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#0663AE]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Back to Customers</span>
                </Link>
                {!notFound && (
                  <button
                    type="button"
                    onClick={() => void loadCustomer()}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-[#0B1F33] hover:border-[#0878D1]"
                  >
                    <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Retry</span>
                  </button>
                )}
              </div>
            </section>
          ) : (
            <div className="mt-3 space-y-6">
              {/* Page Title & Edit Customer Action */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="font-display text-2xl font-bold tracking-tight text-[#0B1F33] sm:text-3xl">
                  Customer Details
                </h1>

                <button
                  type="button"
                  onClick={() => setEditOpen(true)}
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-[#0878D1] px-4 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#0663AE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0878D1] focus-visible:ring-offset-2 sm:text-sm"
                >
                  <Edit3 className="h-4 w-4" aria-hidden="true" />
                  <span>Edit Customer</span>
                </button>
              </div>

              {/* Customer Summary Card */}
              <section
                aria-label="Customer summary"
                className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-4">
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#EBF5FF] font-display text-lg font-bold text-[#0878D1]">
                      {getInitials(customer.fullName)}
                    </div>
                    <div className="min-w-0">
                      <h2 className="font-display text-xl font-bold text-[#0B1F33]">
                        {customer.fullName}
                      </h2>
                      <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
                        {customer.maskedEmail} • {customer.maskedMobileNumber}
                      </p>
                      {customer.companyName && (
                        <p className="mt-0.5 text-xs font-semibold text-[#0878D1]">
                          {customer.companyName}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Read-only Role, Account Type, and Status badges */}
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center rounded-lg px-3 py-1 text-xs font-bold ${
                        customer.role === 'admin'
                          ? 'bg-[#0B1F33] text-[#FFD101]'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {customer.role === 'admin' ? 'Admin' : 'Customer'}
                    </span>

                    <span
                      className={`inline-flex items-center rounded-lg px-3 py-1 text-xs font-semibold ${
                        customer.accountType === 'b2b'
                          ? 'bg-[#EBF5FF] text-[#0878D1]'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {customer.accountType === 'b2b' ? 'B2B / Business' : 'Individual'}
                    </span>

                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                        customer.isActive
                          ? 'bg-[#ECFDF5] text-[#047857]'
                          : 'bg-orange-100 text-[#C93000]'
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          customer.isActive ? 'bg-[#059669]' : 'bg-[#C93000]'
                        }`}
                        aria-hidden="true"
                      />
                      <span>{customer.isActive ? 'Active' : 'Deactivated'}</span>
                    </span>
                  </div>
                </div>
              </section>

              {/* Tabs */}
              <div className="border-b border-slate-200">
                <div
                  role="tablist"
                  aria-label="Customer detail sections"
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
                        id={`cust-tab-${tabItem.id}`}
                        type="button"
                        role="tab"
                        aria-selected={isSelected}
                        aria-controls={`cust-panel-${tabItem.id}`}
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
                  id="cust-panel-overview"
                  role="tabpanel"
                  aria-labelledby="cust-tab-overview"
                  className="space-y-6"
                >
                  <div className="grid items-start gap-5 lg:grid-cols-12">
                    {/* Contact Information Panel (Full Authorized Details) */}
                    <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] lg:col-span-6">
                      <h3 className="flex items-center gap-2 border-b border-slate-100 pb-3 font-display text-base font-bold text-[#0B1F33]">
                        <User className="h-4 w-4 text-[#0878D1]" aria-hidden="true" />
                        <span>Contact Information</span>
                      </h3>

                      <dl className="mt-3 divide-y divide-slate-100 text-sm">
                        <div className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                          <dt className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                            <Mail className="h-3.5 w-3.5 text-[#0878D1]" aria-hidden="true" />
                            <span>Email</span>
                          </dt>
                          <dd className="break-all text-right font-semibold text-[#0878D1]">
                            <a href={`mailto:${customer.email}`} className="hover:underline">
                              {customer.email}
                            </a>
                          </dd>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                          <dt className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                            <Phone className="h-3.5 w-3.5 text-[#059669]" aria-hidden="true" />
                            <span>Mobile Number</span>
                          </dt>
                          <dd className="text-right font-semibold text-[#0B1F33]">
                            <a href={`tel:${customer.mobileNumber}`} className="hover:text-[#0878D1] hover:underline">
                              {customer.mobileNumber}
                            </a>
                          </dd>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                          <dt className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                            <MapPin className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                            <span>City / Area</span>
                          </dt>
                          <dd className="text-right font-semibold text-[#0B1F33]">
                            {customer.cityArea || '—'}
                          </dd>
                        </div>

                        {customer.companyName && (
                          <div className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                            <dt className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                              <Building2 className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                              <span>Company</span>
                            </dt>
                            <dd className="text-right font-semibold text-[#0B1F33]">
                              {customer.companyName}
                            </dd>
                          </div>
                        )}

                        {customer.gstNumber && (
                          <div className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                            <dt className="text-xs font-medium text-slate-500">GSTIN</dt>
                            <dd className="font-mono text-xs font-semibold text-[#0B1F33]">
                              {customer.gstNumber}
                            </dd>
                          </div>
                        )}
                      </dl>
                    </section>

                    {/* Account Summary Panel */}
                    <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] lg:col-span-6">
                      <h3 className="flex items-center gap-2 border-b border-slate-100 pb-3 font-display text-base font-bold text-[#0B1F33]">
                        <ShoppingBag className="h-4 w-4 text-[#0878D1]" aria-hidden="true" />
                        <span>Account Summary</span>
                      </h3>

                      <dl className="mt-3 divide-y divide-slate-100 text-sm">
                        <div className="flex items-center justify-between gap-4 py-2.5">
                          <dt className="text-xs font-medium text-slate-500">Role</dt>
                          <dd>
                            <span
                              className={`inline-flex rounded-lg px-2.5 py-0.5 text-xs font-bold ${
                                customer.role === 'admin'
                                  ? 'bg-[#0B1F33] text-[#FFD101]'
                                  : 'bg-slate-100 text-slate-700'
                              }`}
                            >
                              {customer.role === 'admin' ? 'Admin' : 'Customer'}
                            </span>
                          </dd>
                        </div>

                        <div className="flex items-center justify-between gap-4 py-2.5">
                          <dt className="text-xs font-medium text-slate-500">Account Type</dt>
                          <dd className="font-semibold text-[#0B1F33]">
                            {customer.accountType === 'b2b' ? 'B2B / Business' : 'Individual'}
                          </dd>
                        </div>

                        <div className="flex items-center justify-between gap-4 py-2.5">
                          <dt className="text-xs font-medium text-slate-500">Total Orders</dt>
                          <dd className="font-bold text-[#0B1F33]">
                            {customer.stats.orderCount}
                          </dd>
                        </div>

                        <div className="flex items-center justify-between gap-4 py-2.5">
                          <dt className="text-xs font-medium text-slate-500">Total Order Value</dt>
                          <dd className="font-display font-bold text-[#0B1F33]">
                            {formatInr(customer.stats.totalSpent)}
                          </dd>
                        </div>

                        <div className="flex items-center justify-between gap-4 py-2.5">
                          <dt className="text-xs font-medium text-slate-500">Joined</dt>
                          <dd className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700">
                            <Calendar className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                            <span>{formatDate(customer.createdAt)}</span>
                          </dd>
                        </div>
                      </dl>
                    </section>
                  </div>

                  {/* Recent Orders Table */}
                  <section className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
                      <div>
                        <h3 className="font-display text-base font-bold text-[#0B1F33]">
                          Recent Orders
                        </h3>
                        <p className="text-xs text-slate-500">
                          Latest orders placed by {customer.fullName}.
                        </p>
                      </div>
                      {customer.orders.length > 5 && (
                        <button
                          type="button"
                          onClick={() => setActiveTab('orders')}
                          className="text-xs font-semibold text-[#0878D1] hover:underline"
                        >
                          View all {customer.orders.length} orders →
                        </button>
                      )}
                    </div>

                    {recentOrders.length === 0 ? (
                      <div className="px-5 py-10 text-center">
                        <ShoppingCart className="mx-auto h-8 w-8 text-slate-300" aria-hidden="true" />
                        <p className="mt-2 text-sm font-semibold text-[#0B1F33]">No orders yet</p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          Orders placed by this customer will appear here.
                        </p>
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-200 text-sm">
                          <thead className="bg-[#F8FAFC] text-left text-xs font-bold uppercase tracking-wider text-slate-500">
                            <tr>
                              <th scope="col" className="px-4 py-3">Order ID</th>
                              <th scope="col" className="px-4 py-3">Status</th>
                              <th scope="col" className="px-4 py-3">Payment</th>
                              <th scope="col" className="px-4 py-3">Amount</th>
                              <th scope="col" className="px-4 py-3">Product</th>
                              <th scope="col" className="px-4 py-3">SKU</th>
                              <th scope="col" className="px-4 py-3 text-right">Action</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {renderOrderRows(recentOrders)}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </section>
                </div>
              )}

              {/* TAB 2: ORDERS */}
              {activeTab === 'orders' && (
                <section
                  id="cust-panel-orders"
                  role="tabpanel"
                  aria-labelledby="cust-tab-orders"
                  className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]"
                >
                  <div className="border-b border-slate-100 px-5 py-4">
                    <h3 className="font-display text-base font-bold text-[#0B1F33]">
                      Customer Orders ({customer.orders.length})
                    </h3>
                  </div>

                  {customer.orders.length === 0 ? (
                    <div className="px-5 py-12 text-center">
                      <ShoppingCart className="mx-auto h-9 w-9 text-slate-300" aria-hidden="true" />
                      <p className="mt-2 text-sm font-semibold text-[#0B1F33]">No orders found</p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-slate-200 text-sm">
                        <thead className="bg-[#F8FAFC] text-left text-xs font-bold uppercase tracking-wider text-slate-500">
                          <tr>
                            <th scope="col" className="px-4 py-3">Order ID</th>
                            <th scope="col" className="px-4 py-3">Status</th>
                            <th scope="col" className="px-4 py-3">Payment</th>
                            <th scope="col" className="px-4 py-3">Amount</th>
                            <th scope="col" className="px-4 py-3">Product</th>
                            <th scope="col" className="px-4 py-3">SKU</th>
                            <th scope="col" className="px-4 py-3 text-right">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {renderOrderRows(customer.orders)}
                        </tbody>
                      </table>
                    </div>
                  )}
                </section>
              )}

              {/* TAB 3: ADDRESSES */}
              {activeTab === 'addresses' && (
                <section
                  id="cust-panel-addresses"
                  role="tabpanel"
                  aria-labelledby="cust-tab-addresses"
                  className="space-y-4"
                >
                  {customer.addresses.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
                      <MapPin className="mx-auto h-9 w-9 text-slate-300" aria-hidden="true" />
                      <p className="mt-3 text-sm font-semibold text-[#0B1F33]">
                        No saved addresses
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        Addresses saved during checkout or account setup will appear here.
                      </p>
                    </div>
                  ) : (
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      {customer.addresses.map((addr) => (
                        <article
                          key={addr.id}
                          className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#EBF5FF] px-2.5 py-0.5 text-xs font-bold text-[#0878D1]">
                              <MapPin className="h-3 w-3" aria-hidden="true" />
                              <span>{addr.label}</span>
                            </span>
                            {addr.isDefault && (
                              <span className="rounded-full bg-[#ECFDF5] px-2.5 py-0.5 text-[11px] font-semibold text-[#047857]">
                                Default
                              </span>
                            )}
                          </div>

                          <p className="mt-3 text-sm font-bold text-[#0B1F33]">
                            {addr.recipientName}
                          </p>
                          <p className="mt-1 text-xs leading-relaxed text-slate-600">
                            {addr.shippingAddress}
                          </p>
                          <p className="mt-0.5 text-xs font-medium text-slate-700">
                            {[addr.cityName, addr.stateName].filter(Boolean).join(', ')}{' '}
                            {addr.pincode ? `— ${addr.pincode}` : ''}
                          </p>

                          <div className="mt-3 border-t border-slate-100 pt-2.5 text-xs text-slate-500">
                            <p>{addr.mobileNumber}</p>
                            {addr.email && <p className="truncate">{addr.email}</p>}
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                </section>
              )}

              {/* TAB 4: ACTIVITY */}
              {activeTab === 'activity' && (
                <section
                  id="cust-panel-activity"
                  role="tabpanel"
                  aria-labelledby="cust-tab-activity"
                  className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]"
                >
                  <h3 className="flex items-center gap-2 border-b border-slate-100 pb-3 font-display text-base font-bold text-[#0B1F33]">
                    <Activity className="h-4 w-4 text-[#0878D1]" aria-hidden="true" />
                    <span>Account Activity ({activityItems.length})</span>
                  </h3>

                  {activityItems.length === 0 ? (
                    <div className="py-10 text-center">
                      <p className="text-sm font-semibold text-[#0B1F33]">No activity recorded</p>
                      <p className="mt-1 text-xs text-slate-500">
                        Account joined on {formatDate(customer.createdAt)}.
                      </p>
                    </div>
                  ) : (
                    <ul className="mt-3 divide-y divide-slate-100">
                      {activityItems.map((act) => (
                        <li
                          key={act.id}
                          className="flex flex-col justify-between gap-2 py-3.5 sm:flex-row sm:items-center"
                        >
                          <div className="min-w-0">
                            {act.to ? (
                              <Link
                                to={act.to}
                                className="text-sm font-semibold text-[#0878D1] hover:underline"
                              >
                                {act.title}
                              </Link>
                            ) : (
                              <p className="text-sm font-semibold text-[#0B1F33]">{act.title}</p>
                            )}
                            <p className="mt-0.5 text-xs text-slate-500">{act.subtitle}</p>
                          </div>

                          <div className="flex shrink-0 items-center gap-3">
                            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold capitalize text-slate-700">
                              {act.status.replace(/_/g, ' ')}
                            </span>
                            <span className="text-xs text-slate-500">
                              {formatDateTime(act.date)}
                            </span>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              )}
            </div>
          )}
        </main>
      </div>

      {/* Edit Customer Modal */}
      {customer && (
        <AdminCustomerEditModal
          customer={editOpen ? customer : null}
          onClose={() => setEditOpen(false)}
          onSaved={handleCustomerSaved}
        />
      )}
    </div>
  );
}
