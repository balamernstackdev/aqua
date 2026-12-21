import React, { useCallback, useEffect, useState } from 'react';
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
  Menu,
  MessageCircle,
  Package,
  Phone,
  ShieldAlert,
  Tag,
  Trash2,
  User,
  X,
  ZoomIn,
} from 'lucide-react';
import { BrandLoader } from '@/components/BrandLoader';
import { AdminSidebar } from '@/components/admin/AdminSidebar';
import { ADMIN_NAV_ITEMS, type AdminEnquiryRow, type AdminTab } from '@/components/admin/types';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { apiFetch } from '@/lib/api';
import { getAvailabilityLabel, getWhatsAppHref } from '@/lib/config';
import { formatInr } from '@/lib/currency';
import { usePageMeta } from '@/lib/usePageMeta';

const ENQUIRY_STATUS_STYLES: Record<string, string> = {
  new: 'bg-[#ECFDF5] text-[#047857] border-[#059669]/25',
  contacted: 'bg-amber-50 text-amber-800 border-amber-200',
  qualified: 'bg-[#EBF5FF] text-[#0878D1] border-[#0878D1]/25',
  closed: 'bg-slate-100 text-slate-600 border-slate-200',
};

export function AdminEnquiryDetailPage() {
  const { enquiryId } = useParams<{ enquiryId: string }>();
  const navigate = useNavigate();
  const { user, isAdmin, loading: authLoading } = useAuth();
  const { showToast } = useToast();

  usePageMeta(
    enquiryId ? `Enquiry #${enquiryId} — Admin` : 'Enquiry Detail — Admin',
    'View product enquiry details, product image, and linked catalogue listing.',
    `/admin/enquiries/${enquiryId || ''}`,
    { noIndex: true }
  );

  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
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
    } else if (!authLoading && !isAdmin) {
      setLoading(false);
    }
  }, [authLoading, isAdmin, loadEnquiry]);

  function handleSelectTab(tab: AdminTab) {
    const target = ADMIN_NAV_ITEMS.find((item) => item.id === tab);
    navigate(target ? target.path : '/admin');
  }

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
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <ShieldAlert className="mx-auto h-10 w-10 text-[#FF4208]" aria-hidden="true" />
          <h1 className="mt-4 font-display text-xl font-bold text-[#0B1F33]">
            Admin access required
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Please sign in with an administrator account to view enquiry details.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              to="/auth/signin?redirect=/admin/enquiries"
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
      />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setMobileSidebarOpen(true)}
                aria-label="Open admin menu"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:border-[#0878D1]/40 hover:text-[#0878D1] lg:hidden"
              >
                <Menu className="h-5 w-5" aria-hidden="true" />
              </button>

              <nav aria-label="Admin breadcrumb" className="flex flex-wrap items-center gap-2 text-sm">
                <Link to="/admin" className="font-medium text-slate-500 hover:text-[#0878D1]">
                  Admin
                </Link>
                <span className="text-slate-300">/</span>
                <Link
                  to="/admin/enquiries"
                  className="font-medium text-slate-500 hover:text-[#0878D1]"
                >
                  Enquiries
                </Link>
                <span className="text-slate-300">/</span>
                <span className="font-semibold text-[#0B1F33]">
                  Enquiry #{enquiryId}
                </span>
              </nav>
            </div>

            <Link
              to="/admin/enquiries"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#0B1F33] transition-colors hover:border-[#0878D1] hover:text-[#0878D1]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Back to Enquiries</span>
            </Link>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {loading ? (
            <BrandLoader label="Loading enquiry details..." />
          ) : error || !enquiry ? (
            <div className="rounded-2xl border border-[#FF4208]/30 bg-white p-8 text-center shadow-sm">
              <AlertCircle className="mx-auto h-10 w-10 text-[#FF4208]" aria-hidden="true" />
              <h1 className="mt-3 font-display text-lg font-bold text-[#0B1F33]">
                {error || 'Enquiry not found'}
              </h1>
              <div className="mt-5 flex justify-center gap-3">
                <Link
                  to="/admin/enquiries"
                  className="rounded-xl bg-[#0878D1] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0663AE]"
                >
                  Return to Enquiries
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Enquiry Header Card */}
              <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:flex-row sm:items-center sm:p-6">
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
                  <select
                    value={enquiry.status}
                    disabled={updatingStatus}
                    aria-label={`Status for enquiry #${enquiry.id}`}
                    onChange={(e) => void handleStatusChange(e.target.value)}
                    className={`rounded-xl border px-3 py-2 text-xs font-semibold focus:outline-none ${
                      ENQUIRY_STATUS_STYLES[enquiry.status] || 'border-slate-300 bg-white'
                    }`}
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
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 transition-colors hover:border-[#FF4208]/40 hover:bg-orange-50 hover:text-[#FF4208] disabled:opacity-60"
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
