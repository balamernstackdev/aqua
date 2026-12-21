import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  ExternalLink,
  FolderOpen,
  Globe,
  Mail,
  MapPin,
  MessageCircle,
  Package,
  Phone,
  Tag,
  Trash2,
  User,
  X,
  ZoomIn,
} from 'lucide-react';
import { BrandLoader } from '@/components/BrandLoader';
import { AdminSidebar } from '@/components/admin/AdminSidebar';
import { AdminTopBar } from '@/components/admin/AdminTopBar';
import {
  AdminAccessDenied,
  AdminBreadcrumb,
  AdminStatusBadge,
  getEnquiryStatusBadge,
} from '@/components/admin/AdminUi';
import { ADMIN_NAV_ITEMS, type AdminEnquiryRow, type AdminTab } from '@/components/admin/types';
import { useAuth } from '@/context/AuthContext';
import { useCatalogue } from '@/context/CatalogueContext';
import { useToast } from '@/context/ToastContext';
import { apiFetch } from '@/lib/api';
import {
  fetchAdminTopBarMetaCached,
  getCachedAdminTopBarMeta,
} from '@/lib/adminCache';
import { getAvailabilityLabel, getWhatsAppHref } from '@/lib/config';
import { formatInr } from '@/lib/currency';
import { usePageMeta } from '@/lib/usePageMeta';

export function AdminEnquiryDetailPage() {
  const { enquiryId } = useParams<{ enquiryId: string }>();
  const navigate = useNavigate();
  const { user, isAdmin, loading: authLoading, signOut } = useAuth();
  const { categories: catalogueCategories, brands: catalogueBrands } = useCatalogue();
  const { showToast } = useToast();

  usePageMeta(
    enquiryId ? `Enquiry #${enquiryId} — Admin` : 'Enquiry Detail — Admin',
    'View product enquiry details, product image, and linked catalogue listing.',
    `/admin/enquiries/${enquiryId || ''}`,
    { noIndex: true }
  );

  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [topBarMeta, setTopBarMeta] = useState(
    () =>
      getCachedAdminTopBarMeta() || {
        newEnquiriesCount: 0,
        pendingOrdersCount: 0,
        recentEnquiries: [],
        recentOrders: [],
      }
  );
  const [enquiry, setEnquiry] = useState<AdminEnquiryRow | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [imageZoomOpen, setImageZoomOpen] = useState(false);

  const loadEnquiry = useCallback(async () => {
    if (!enquiryId) {
      setError('Invalid enquiry ID.');
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch(`/api/admin/enquiries/${encodeURIComponent(enquiryId)}`, {
        cache: 'no-store',
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not load enquiry details.');
        setEnquiry(null);
        return;
      }
      setEnquiry(data.enquiry || null);
    } catch {
      setError('Network error while loading enquiry details.');
    } finally {
      setLoading(false);
    }
  }, [enquiryId]);

  useEffect(() => {
    if (!authLoading && isAdmin) {
      void loadEnquiry();
      void fetchAdminTopBarMetaCached().then((meta) => {
        if (meta) setTopBarMeta(meta);
      });
    } else if (!authLoading && !isAdmin) {
      setLoading(false);
    }
  }, [authLoading, isAdmin, loadEnquiry]);

  const topBarUser = useMemo(
    () => ({
      fullName: user?.fullName || 'Admin',
      email: user?.email || '',
    }),
    [user?.email, user?.fullName]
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

  const handleSelectTab = useCallback(
    (tab: AdminTab) => {
      const target = ADMIN_NAV_ITEMS.find((item) => item.id === tab);
      navigate(target ? target.path : '/admin');
    },
    [navigate]
  );

  async function handleStatusChange(nextStatus: string) {
    if (!enquiry) return;
    const prevStatus = enquiry.status;
    setUpdatingStatus(true);
    setEnquiry({ ...enquiry, status: nextStatus });
    try {
      const res = await apiFetch(`/api/admin/enquiries/${enquiry.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json();
      if (!res.ok) {
        setEnquiry((cur) => (cur ? { ...cur, status: prevStatus } : cur));
        showToast({ tone: 'error', title: 'Status update failed', description: data.error });
        return;
      }
      showToast({
        tone: 'success',
        title: 'Enquiry status updated',
        description: `Enquiry #${enquiry.id} marked as ${nextStatus}`,
      });
    } catch {
      setEnquiry((cur) => (cur ? { ...cur, status: prevStatus } : cur));
      showToast({ tone: 'error', title: 'Network error updating status' });
    } finally {
      setUpdatingStatus(false);
    }
  }

  async function handleDelete() {
    if (!enquiry) return;
    if (!window.confirm(`Delete enquiry #${enquiry.id} from ${enquiry.name}?`)) return;
    setDeleting(true);
    try {
      const res = await apiFetch(`/api/admin/enquiries/${enquiry.id}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        showToast({
          tone: 'error',
          title: 'Could not delete enquiry',
          description: data.error || 'Please try again.',
        });
        setDeleting(false);
        return;
      }
      showToast({
        tone: 'info',
        title: 'Enquiry deleted',
        description: `Enquiry #${enquiry.id} removed`,
      });
      navigate('/admin/enquiries');
    } catch {
      showToast({ tone: 'error', title: 'Network error deleting enquiry' });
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
        redirectPath="/admin/enquiries"
        description="Please sign in with an administrator account to view enquiry details."
      />
    );
  }

  const productImgUrl = enquiry?.productImageUrl || '/images/cat-domestic.webp';
  const productImgAlt = enquiry?.productImageAlt || enquiry?.productName || 'Product image';
  const availability = enquiry?.productAvailabilityStatus
    ? getAvailabilityLabel(enquiry.productAvailabilityStatus)
    : null;
  const whatsappHref = enquiry
    ? getWhatsAppHref(
        `Hello ${enquiry.name}, thank you for contacting Auro Water regarding ${
          enquiry.productName || enquiry.intendedUse
        } (Enquiry #${enquiry.id}).`
      )
    : null;

  return (
    <div className="admin-shell flex min-h-screen bg-[#F5F8FC] text-[#0B1F33]">
      <AdminSidebar
        activeTab="enquiries"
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
          activeTab="enquiries"
          onSelectTab={handleSelectTab}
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

        <main id="admin-main-content" className="mx-auto w-full max-w-[1400px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <AdminBreadcrumb
            items={[
              { label: 'Admin', to: '/admin' },
              { label: 'Enquiries', to: '/admin/enquiries' },
              { label: `Enquiry #${enquiryId || ''}` },
            ]}
          />

          <div className="mt-2">
            <Link
              to="/admin/enquiries"
              className="inline-flex items-center gap-1.5 rounded-lg py-1 text-xs font-semibold text-[#0878D1] transition-colors hover:text-[#0663AE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0878D1] sm:text-sm"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Enquiries</span>
            </Link>
          </div>

          {loading ? (
            <div className="mt-6">
              <BrandLoader label="Loading enquiry details..." />
            </div>
          ) : error || !enquiry ? (
            <div className="admin-card mt-6 p-8 text-center">
              <AlertCircle className="mx-auto h-10 w-10 text-[#FF4208]" aria-hidden="true" />
              <h1 className="mt-3 font-display text-lg font-bold text-[#0B1F33]">
                {error || 'Enquiry not found'}
              </h1>
              <div className="mt-5 flex justify-center gap-3">
                <Link
                  to="/admin/enquiries"
                  className="admin-btn-primary text-xs"
                >
                  Return to Enquiries
                </Link>
              </div>
            </div>
          ) : (
            <div className="mt-3 space-y-6">
              {/* Enquiry Header Card */}
              <div className="admin-card flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center sm:p-6">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#EBF5FF] px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#0878D1]">
                      <Mail className="h-3 w-3" aria-hidden="true" />
                      Product Enquiry #{enquiry.id}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                      <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                      {new Date(enquiry.createdAt).toLocaleString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                  <h1 className="mt-2 font-display text-2xl font-bold text-[#0B1F33]">
                    {enquiry.name}
                  </h1>
                  <p className="mt-0.5 text-sm text-slate-600">
                    {enquiry.cityArea} • {enquiry.intendedUse}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  {(() => {
                    const eb = getEnquiryStatusBadge(enquiry.status);
                    return <AdminStatusBadge label={eb.label} tone={eb.tone} showDot />;
                  })()}
                  <select
                    value={enquiry.status}
                    disabled={updatingStatus}
                    aria-label={`Status for enquiry #${enquiry.id}`}
                    onChange={(e) => void handleStatusChange(e.target.value)}
                    className="admin-input px-3 py-2 text-xs font-semibold text-[#0B1F33]"
                  >
                    <option value="new">New</option>
                    <option value="contacted">Contacted</option>
                    <option value="qualified">Qualified</option>
                    <option value="closed">Closed</option>
                  </select>

                  <button
                    type="button"
                    disabled={deleting}
                    onClick={() => void handleDelete()}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 transition-colors hover:border-[#FF4208]/40 hover:bg-orange-50 hover:text-[#FF4208] disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4208]"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{deleting ? 'Deleting...' : 'Delete'}</span>
                  </button>
                </div>
              </div>

              <div className="grid items-start gap-6 lg:grid-cols-12">
                {/* LEFT: Enquired Product Listing + Message */}
                <div className="space-y-6 lg:col-span-8">
                  {/* Enquired Product Card */}
                  <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6">
                    <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3.5">
                      <h2 className="flex items-center gap-2 font-display text-base font-bold text-[#0B1F33]">
                        <Package className="h-4 w-4 text-[#0878D1]" aria-hidden="true" />
                        <span>Enquired Product</span>
                      </h2>
                      {enquiry.productSlug && (
                        <Link
                          to={`/products/${enquiry.productSlug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#0878D1] hover:underline"
                        >
                          <span>Open Product Page</span>
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                      )}
                    </div>

                    {enquiry.productName || enquiry.productSlug ? (
                      <div className="mt-4 flex flex-col gap-5 sm:flex-row sm:items-start">
                        {/* Product Image with Zoom */}
                        {enquiry.productImageUrl || enquiry.productSlug ? (
                          <button
                            type="button"
                            onClick={() => setImageZoomOpen(true)}
                            aria-label={`View large image of ${enquiry.productName || 'product'}`}
                            className="group relative flex h-36 w-full shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-slate-50/70 p-3 transition-colors hover:border-[#0878D1] sm:h-40 sm:w-40"
                          >
                            <img
                              src={productImgUrl}
                              alt={productImgAlt}
                              className="h-full w-full object-contain"
                            />
                            <span className="absolute inset-0 flex items-center justify-center bg-[#0B1F33]/35 opacity-0 transition-opacity group-hover:opacity-100">
                              <ZoomIn className="h-5 w-5 text-white" aria-hidden="true" />
                            </span>
                          </button>
                        ) : (
                          <div className="flex h-36 w-full shrink-0 items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50 text-slate-400 sm:h-40 sm:w-40">
                            <Package className="h-10 w-10" aria-hidden="true" />
                          </div>
                        )}

                        <div className="min-w-0 flex-1 space-y-2.5">
                          <div className="flex flex-wrap items-center gap-2">
                            {enquiry.productCategoryName && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-[#EBF5FF] px-2.5 py-0.5 text-[11px] font-semibold text-[#0878D1]">
                                <FolderOpen className="h-3 w-3" aria-hidden="true" />
                                {enquiry.productCategoryName}
                              </span>
                            )}
                            {enquiry.productBrandName && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
                                <Tag className="h-3 w-3" aria-hidden="true" />
                                {enquiry.productBrandName}
                              </span>
                            )}
                            {availability && (
                              <span className="inline-flex rounded-full bg-[#ECFDF5] px-2.5 py-0.5 text-[11px] font-semibold text-[#047857]">
                                {availability.label}
                              </span>
                            )}
                          </div>

                          <div>
                            {enquiry.productSlug ? (
                              <Link
                                to={`/products/${enquiry.productSlug}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="font-display text-lg font-bold text-[#0B1F33] hover:text-[#0878D1] hover:underline"
                              >
                                {enquiry.productName}
                              </Link>
                            ) : (
                              <p className="font-display text-lg font-bold text-[#0B1F33]">
                                {enquiry.productName}
                              </p>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
                            <span>
                              Price:{' '}
                              <strong className="text-sm text-[#0B1F33]">
                                {enquiry.productUnitPrice != null
                                  ? formatInr(enquiry.productUnitPrice)
                                  : 'Confirm on Enquiry'}
                              </strong>
                            </span>
                            {enquiry.productModelNumber && (
                              <span>
                                Model: <strong className="text-slate-800">{enquiry.productModelNumber}</strong>
                              </span>
                            )}
                            {enquiry.productSku && (
                              <span>
                                SKU: <strong className="font-mono text-slate-800">{enquiry.productSku}</strong>
                              </span>
                            )}
                          </div>

                          {enquiry.productShortDescription && (
                            <p className="text-xs leading-relaxed text-slate-600">
                              {enquiry.productShortDescription}
                            </p>
                          )}

                          <div className="flex flex-wrap items-center gap-2.5 pt-2">
                            {enquiry.productSlug ? (
                              <Link
                                to={`/products/${enquiry.productSlug}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0878D1] px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#0663AE]"
                              >
                                <span>View Product Listing Page</span>
                                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                              </Link>
                            ) : (
                              <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-[11px] font-medium text-slate-600">
                                Custom / unlisted product name entered by customer
                              </span>
                            )}

                            {(enquiry.productImageUrl || enquiry.productSlug) && (
                              <button
                                type="button"
                                onClick={() => setImageZoomOpen(true)}
                                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:border-[#0878D1] hover:text-[#0878D1]"
                              >
                                <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Preview Image</span>
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="mt-4 rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-5 text-sm text-slate-600">
                        General guidance enquiry — no specific product was selected.
                      </div>
                    )}
                  </section>

                  {/* Customer Message Card */}
                  <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6">
                    <h2 className="font-display text-base font-bold text-[#0B1F33]">
                      Requirement Details / Message
                    </h2>
                    {enquiry.message ? (
                      <p className="mt-3 whitespace-pre-line rounded-xl border border-slate-100 bg-slate-50/70 p-4 text-sm leading-relaxed text-slate-800">
                        {enquiry.message}
                      </p>
                    ) : (
                      <p className="mt-2 text-sm text-slate-500">
                        No additional requirement message provided.
                      </p>
                    )}
                  </section>
                </div>

                {/* RIGHT: Lead Contact Card */}
                <aside className="space-y-4 lg:col-span-4">
                  <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6">
                    <h2 className="flex items-center gap-2 border-b border-slate-100 pb-3 font-display text-base font-bold text-[#0B1F33]">
                      <User className="h-4 w-4 text-[#0878D1]" aria-hidden="true" />
                      <span>Customer Details</span>
                    </h2>

                    <dl className="mt-4 space-y-3.5 text-xs">
                      <div>
                        <dt className="text-slate-500">Full Name</dt>
                        <dd className="mt-0.5 text-sm font-bold text-[#0B1F33]">{enquiry.name}</dd>
                      </div>

                      <div>
                        <dt className="text-slate-500">Mobile Number</dt>
                        <dd className="mt-1 flex flex-wrap items-center gap-2">
                          <a
                            href={`tel:${enquiry.mobileNumber}`}
                            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0878D1] hover:underline"
                          >
                            <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{enquiry.mobileNumber}</span>
                          </a>
                        </dd>
                      </div>

                      <div>
                        <dt className="text-slate-500">City / Area</dt>
                        <dd className="mt-0.5 flex items-center gap-1.5 text-sm font-semibold text-slate-800">
                          <MapPin className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                          <span>{enquiry.cityArea}</span>
                        </dd>
                      </div>

                      <div>
                        <dt className="text-slate-500">Intended Use</dt>
                        <dd className="mt-0.5 font-semibold text-slate-800">{enquiry.intendedUse}</dd>
                      </div>

                      {enquiry.sourcePage && (
                        <div>
                          <dt className="text-slate-500">Submitted From</dt>
                          <dd className="mt-0.5 inline-flex items-center gap-1 font-mono text-slate-700">
                            <Globe className="h-3 w-3 text-slate-400" aria-hidden="true" />
                            <span>{enquiry.sourcePage}</span>
                          </dd>
                        </div>
                      )}
                    </dl>

                    <div className="mt-5 flex flex-col gap-2 border-t border-slate-100 pt-4">
                      <a
                        href={`tel:${enquiry.mobileNumber}`}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0878D1] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#0663AE]"
                      >
                        <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Call Customer</span>
                      </a>

                      {whatsappHref && (
                        <a
                          href={whatsappHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#059669]/30 bg-[#ECFDF5] px-4 py-2.5 text-xs font-semibold text-[#047857] hover:bg-[#059669] hover:text-white"
                        >
                          <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Reply on WhatsApp</span>
                        </a>
                      )}
                    </div>
                  </section>
                </aside>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Product Image Zoom Lightbox */}
      {imageZoomOpen && enquiry && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setImageZoomOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
              <p className="truncate font-display text-sm font-bold text-[#0B1F33]">
                {enquiry.productName || 'Product Image'}
              </p>
              <button
                type="button"
                onClick={() => setImageZoomOpen(false)}
                aria-label="Close image preview"
                className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex max-h-[65vh] items-center justify-center bg-slate-50 p-6">
              <img
                src={productImgUrl}
                alt={productImgAlt}
                className="max-h-[55vh] w-auto object-contain"
              />
            </div>
            {enquiry.productSlug && (
              <div className="flex justify-end border-t border-slate-100 bg-white px-5 py-3">
                <Link
                  to={`/products/${enquiry.productSlug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#0878D1] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0663AE]"
                >
                  <span>Open Product Listing Page</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
