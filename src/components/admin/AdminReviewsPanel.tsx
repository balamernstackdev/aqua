import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
  CheckCircle2,
  Clock,
  ExternalLink,
  Loader2,
  MessageSquareText,
  Plus,
  Quote,
  Search,
  ShieldCheck,
  Trash2,
  X,
  XCircle,
} from 'lucide-react';
import { StarRatingDisplay, StarRatingPicker } from '@/components/StarRating';
import { useCatalogue } from '@/context/CatalogueContext';
import { apiFetch } from '@/lib/api';
import {
  AdminPagination,
  AdminStatusBadge,
  AdminSummaryCard,
  AdminTableLoadingRow,
} from './AdminUi';
import type { AdminReviewRow } from './types';

const REVIEWS_PAGE_SIZE = 15;

interface ReviewStats {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
  testimonials: number;
}

interface AdminReviewsPanelProps {
  notify: (type: 'ok' | 'err', text: string) => void;
}

export function AdminReviewsPanel({ notify }: AdminReviewsPanelProps) {
  const { products: catalogueProducts } = useCatalogue();

  const [reviews, setReviews] = useState<AdminReviewRow[]>([]);
  const [stats, setStats] = useState<ReviewStats>({
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
    testimonials: 0,
  });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected' | 'testimonials'>('all');
  const [page, setPage] = useState(1);
  const [busyId, setBusyId] = useState<number | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AdminReviewRow | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    productId: 0,
    reviewerName: '',
    reviewerLocation: '',
    rating: 5,
    title: '',
    comment: '',
    status: 'approved' as 'pending' | 'approved' | 'rejected',
    isTestimonial: false,
    isVerifiedPurchase: true,
    adminNote: '',
  });

  const loadReviews = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filter === 'pending' || filter === 'approved' || filter === 'rejected') {
        params.set('status', filter);
      } else if (filter === 'testimonials') {
        params.set('testimonial', 'true');
      }
      if (search.trim()) params.set('q', search.trim());

      const res = await apiFetch(`/api/admin/reviews?${params.toString()}`, {
        cache: 'no-store',
      });
      if (!res.ok) {
        const err = await res.json().catch(() => null);
        notify('err', err?.error || 'Could not load reviews.');
        return;
      }
      const data = await res.json();
      setReviews(Array.isArray(data.items) ? data.items : []);
      if (data.stats) setStats(data.stats);
    } catch {
      notify('err', 'Network error while loading reviews.');
    } finally {
      setLoading(false);
    }
  }, [filter, search, notify]);

  useEffect(() => {
    const t = window.setTimeout(() => {
      void loadReviews();
    }, 180);
    return () => window.clearTimeout(t);
  }, [loadReviews]);

  useEffect(() => {
    setPage(1);
  }, [filter, search]);

  const totalPages = Math.max(1, Math.ceil(reviews.length / REVIEWS_PAGE_SIZE));
  const paginated = useMemo(() => {
    const start = (page - 1) * REVIEWS_PAGE_SIZE;
    return reviews.slice(start, start + REVIEWS_PAGE_SIZE);
  }, [reviews, page]);

  async function patchReview(id: number, patch: Record<string, unknown>, okMessage: string) {
    setBusyId(id);
    try {
      const res = await apiFetch(`/api/admin/reviews/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        notify('err', data?.error || 'Failed to update review.');
        return;
      }
      notify('ok', okMessage);
      await loadReviews();
    } catch {
      notify('err', 'Network error while updating review.');
    } finally {
      setBusyId(null);
    }
  }

  async function deleteReview(row: AdminReviewRow) {
    if (!window.confirm(`Delete review by "${row.reviewerName}" for "${row.productName}"?`)) {
      return;
    }
    setBusyId(row.id);
    try {
      const res = await apiFetch(`/api/admin/reviews/${row.id}`, { method: 'DELETE' });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        notify('err', data?.error || 'Failed to delete review.');
        return;
      }
      notify('ok', 'Review deleted.');
      await loadReviews();
    } catch {
      notify('err', 'Network error while deleting review.');
    } finally {
      setBusyId(null);
    }
  }

  function openCreateModal() {
    setEditing(null);
    setForm({
      productId: catalogueProducts[0]?.id || 0,
      reviewerName: '',
      reviewerLocation: '',
      rating: 5,
      title: '',
      comment: '',
      status: 'approved',
      isTestimonial: true,
      isVerifiedPurchase: true,
      adminNote: '',
    });
    setModalOpen(true);
  }

  function openEditModal(row: AdminReviewRow) {
    setEditing(row);
    setForm({
      productId: row.productId,
      reviewerName: row.reviewerName,
      reviewerLocation: row.reviewerLocation || '',
      rating: row.rating,
      title: row.title || '',
      comment: row.comment,
      status: row.status,
      isTestimonial: row.isTestimonial,
      isVerifiedPurchase: row.isVerifiedPurchase,
      adminNote: row.adminNote || '',
    });
    setModalOpen(true);
  }

  async function handleSaveModal(e: React.FormEvent) {
    e.preventDefault();
    if (!editing && !form.productId) {
      notify('err', 'Please select a product.');
      return;
    }
    setSaving(true);
    try {
      const url = editing ? `/api/admin/reviews/${editing.id}` : '/api/admin/reviews';
      const method = editing ? 'PATCH' : 'POST';
      const payload = editing
        ? {
            reviewerName: form.reviewerName.trim(),
            reviewerLocation: form.reviewerLocation.trim() || null,
            rating: form.rating,
            title: form.title.trim() || null,
            comment: form.comment.trim(),
            status: form.status,
            isTestimonial: form.isTestimonial,
            isVerifiedPurchase: form.isVerifiedPurchase,
            adminNote: form.adminNote.trim() || null,
          }
        : {
            productId: form.productId,
            reviewerName: form.reviewerName.trim(),
            reviewerLocation: form.reviewerLocation.trim() || null,
            rating: form.rating,
            title: form.title.trim() || null,
            comment: form.comment.trim(),
            status: form.status,
            isTestimonial: form.isTestimonial,
            isVerifiedPurchase: form.isVerifiedPurchase,
            adminNote: form.adminNote.trim() || null,
          };

      const res = await apiFetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        notify('err', data?.error || 'Could not save review.');
        return;
      }
      setModalOpen(false);
      notify('ok', editing ? 'Review updated.' : 'Review created.');
      await loadReviews();
    } catch {
      notify('err', 'Network error while saving review.');
    } finally {
      setSaving(false);
    }
  }

  const statsLoading = loading && stats.total === 0 && reviews.length === 0;

  return (
    <div className="mt-5 space-y-5">
      <section aria-label="Reviews summary" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <AdminSummaryCard
          label="Total Reviews"
          value={stats.total}
          loading={statsLoading}
          icon={MessageSquareText}
          accent="blue"
          active={filter === 'all'}
          onClick={() => setFilter('all')}
        />
        <AdminSummaryCard
          label="Pending Approval"
          value={stats.pending}
          loading={statsLoading}
          icon={Clock}
          accent="amber"
          active={filter === 'pending'}
          onClick={() => setFilter('pending')}
        />
        <AdminSummaryCard
          label="Approved"
          value={stats.approved}
          loading={statsLoading}
          icon={CheckCircle2}
          accent="teal"
          active={filter === 'approved'}
          onClick={() => setFilter('approved')}
        />
        <AdminSummaryCard
          label="Testimonials"
          value={stats.testimonials}
          loading={statsLoading}
          icon={Quote}
          accent="slate"
          active={filter === 'testimonials'}
          onClick={() => setFilter('testimonials')}
        />
      </section>

      <div className="admin-card flex flex-col gap-3 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative min-w-[220px] flex-1 sm:max-w-sm">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              aria-label="Search reviews"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search reviewer, product, city, or comment..."
              className="admin-input w-full py-2 pl-9 pr-3 text-sm"
            />
          </div>

          <button
            type="button"
            onClick={openCreateModal}
            className="admin-btn-primary min-h-[38px] px-4 py-2 text-xs sm:text-sm"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add Review / Testimonial</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter reviews">
            {(
              [
                ['all', 'All'],
                ['pending', 'Pending'],
                ['approved', 'Approved'],
                ['rejected', 'Rejected'],
                ['testimonials', 'Featured Testimonials'],
              ] as const
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                aria-pressed={filter === val}
                onClick={() => setFilter(val)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  filter === val
                    ? 'bg-[#0878D1] text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <span className="text-xs font-semibold text-slate-500">
            {loading ? 'Loading...' : `${reviews.length} ${reviews.length === 1 ? 'review' : 'reviews'}`}
          </span>
        </div>
      </div>

      <div className="admin-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-[#F8FAFC] text-left text-xs font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th scope="col" className="px-4 py-3.5">Product</th>
                <th scope="col" className="px-4 py-3.5">Reviewer &amp; Feedback</th>
                <th scope="col" className="px-4 py-3.5">Rating</th>
                <th scope="col" className="px-4 py-3.5">Status</th>
                <th scope="col" className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading && reviews.length === 0 ? (
                <AdminTableLoadingRow colSpan={5} label="Loading reviews..." />
              ) : paginated.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-12 text-center">
                    <MessageSquareText className="mx-auto h-8 w-8 text-slate-300" aria-hidden="true" />
                    <p className="mt-2 text-sm font-semibold text-[#0B1F33]">No reviews found</p>
                    <p className="mt-1 text-xs text-slate-500">
                      Customer reviews submitted on product pages or added manually will appear here.
                    </p>
                  </td>
                </tr>
              ) : (
                paginated.map((r) => {
                  const isBusy = busyId === r.id;
                  const statusTone =
                    r.status === 'approved'
                      ? 'green'
                      : r.status === 'rejected'
                        ? 'red'
                        : 'amber';

                  return (
                    <tr key={r.id} className="transition-colors hover:bg-[#F5F8FC]/80">
                      <td className="px-4 py-3.5 align-top">
                        <div className="flex items-center gap-2.5">
                          <img
                            src={r.productImageUrl || '/images/cat-domestic.webp'}
                            alt={r.productName}
                            className="h-10 w-10 shrink-0 rounded-lg border border-slate-200 bg-white object-contain p-0.5"
                          />
                          <div className="min-w-0 max-w-[190px]">
                            <Link
                              to={`/products/${r.productSlug}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs font-semibold text-[#0878D1] hover:underline"
                            >
                              <span className="line-clamp-2">{r.productName}</span>
                              <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                            </Link>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3.5 align-top text-xs">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-bold text-[#0B1F33]">{r.reviewerName}</span>
                          {r.reviewerLocation && (
                            <span className="text-slate-500">• {r.reviewerLocation}</span>
                          )}
                          {r.isVerifiedPurchase && (
                            <span className="inline-flex items-center gap-0.5 rounded bg-[#ECFDF0] px-1.5 py-0.5 text-[10px] font-bold text-[#007B16]">
                              <ShieldCheck className="h-2.5 w-2.5" aria-hidden="true" />
                              <span>Verified</span>
                            </span>
                          )}
                        </div>
                        {r.title && (
                          <p className="mt-1 font-semibold text-slate-800">{r.title}</p>
                        )}
                        <p className="mt-0.5 line-clamp-2 max-w-md text-slate-600">{r.comment}</p>
                        <p className="mt-1 text-[10px] text-slate-400">
                          {new Date(r.createdAt).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </p>
                      </td>

                      <td className="px-4 py-3.5 align-top whitespace-nowrap">
                        <StarRatingDisplay rating={r.rating} size="sm" />
                      </td>

                      <td className="px-4 py-3.5 align-top">
                        <div className="flex flex-col items-start gap-1.5">
                          <AdminStatusBadge
                            label={r.status.charAt(0).toUpperCase() + r.status.slice(1)}
                            tone={statusTone}
                            showDot
                          />
                          {r.isTestimonial && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#EBF5FF] px-2 py-0.5 text-[10px] font-bold text-[#0878D1]">
                              <Quote className="h-2.5 w-2.5" aria-hidden="true" />
                              <span>Testimonial</span>
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="px-4 py-3.5 text-right align-top">
                        <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                          {r.status !== 'approved' && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() =>
                                void patchReview(r.id, { status: 'approved' }, 'Review approved.')
                              }
                              title="Approve review"
                              className="inline-flex min-h-[32px] items-center gap-1 rounded-lg bg-[#ECFDF5] px-2.5 py-1 text-xs font-semibold text-[#047857] hover:bg-emerald-100 disabled:opacity-50"
                            >
                              <Check className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Approve</span>
                            </button>
                          )}
                          {r.status !== 'rejected' && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() =>
                                void patchReview(r.id, { status: 'rejected' }, 'Review rejected.')
                              }
                              title="Reject review"
                              className="inline-flex min-h-[32px] items-center gap-1 rounded-lg bg-red-50 px-2 py-1 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50"
                            >
                              <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          )}
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() =>
                              void patchReview(
                                r.id,
                                { isTestimonial: !r.isTestimonial },
                                !r.isTestimonial
                                  ? 'Added to homepage Testimonials.'
                                  : 'Removed from homepage Testimonials.'
                              )
                            }
                            title="Toggle homepage testimonial"
                            className={`inline-flex min-h-[32px] items-center gap-1 rounded-lg border px-2 py-1 text-xs font-semibold transition-colors disabled:opacity-50 ${
                              r.isTestimonial
                                ? 'border-[#0878D1] bg-[#EBF5FF] text-[#0878D1]'
                                : 'border-slate-200 bg-white text-slate-600 hover:border-[#0878D1]'
                            }`}
                          >
                            <Quote className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{r.isTestimonial ? 'Featured' : 'Feature'}</span>
                          </button>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => openEditModal(r)}
                            className="admin-btn-secondary min-h-[32px] px-2.5 py-1 text-xs"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void deleteReview(r)}
                            aria-label={`Delete review by ${r.reviewerName}`}
                            className="inline-flex min-h-[32px] items-center justify-center rounded-lg border border-slate-200 bg-white px-2 text-slate-400 hover:border-[#DC2626] hover:bg-[#FEF2F2] hover:text-[#DC2626] disabled:opacity-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <AdminPagination
        page={page}
        totalPages={totalPages}
        total={reviews.length}
        itemLabel="reviews"
        onPageChange={setPage}
      />

      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={editing ? 'Edit review' : 'Add review or testimonial'}
          onClick={() => setModalOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1F33]/55 p-4 backdrop-blur-xs"
        >
          <form
            onSubmit={handleSaveModal}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <h2 className="text-base font-bold text-[#0B1F33]">
                {editing ? 'Edit Review / Testimonial' : 'Add Review / Testimonial'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4 p-6 text-sm">
              {!editing && (
                <div>
                  <label htmlFor="adm-rev-prod" className="block text-xs font-semibold text-slate-700">
                    Product <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="adm-rev-prod"
                    required
                    value={form.productId}
                    onChange={(e) => setForm({ ...form, productId: Number(e.target.value) })}
                    className="admin-input mt-1.5 w-full px-3 py-2 text-sm"
                  >
                    <option value={0}>Select a product...</option>
                    {catalogueProducts.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <span className="block text-xs font-semibold text-slate-700">Rating</span>
                <div className="mt-1">
                  <StarRatingPicker
                    value={form.rating}
                    onChange={(rating) => setForm({ ...form, rating })}
                    disabled={saving}
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="adm-rev-name" className="block text-xs font-semibold text-slate-700">
                    Customer Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="adm-rev-name"
                    type="text"
                    required
                    minLength={2}
                    maxLength={120}
                    value={form.reviewerName}
                    onChange={(e) => setForm({ ...form, reviewerName: e.target.value })}
                    className="admin-input mt-1 w-full px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="adm-rev-loc" className="block text-xs font-semibold text-slate-700">
                    City / Area
                  </label>
                  <input
                    id="adm-rev-loc"
                    type="text"
                    maxLength={120}
                    value={form.reviewerLocation}
                    onChange={(e) => setForm({ ...form, reviewerLocation: e.target.value })}
                    className="admin-input mt-1 w-full px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="adm-rev-title" className="block text-xs font-semibold text-slate-700">
                  Headline
                </label>
                <input
                  id="adm-rev-title"
                  type="text"
                  maxLength={160}
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="admin-input mt-1 w-full px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label htmlFor="adm-rev-comment" className="block text-xs font-semibold text-slate-700">
                  Review / Testimonial Text <span className="text-red-500">*</span>
                </label>
                <textarea
                  id="adm-rev-comment"
                  rows={4}
                  required
                  minLength={5}
                  maxLength={2000}
                  value={form.comment}
                  onChange={(e) => setForm({ ...form, comment: e.target.value })}
                  className="admin-input mt-1 w-full px-3 py-2 text-sm"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="adm-rev-status" className="block text-xs font-semibold text-slate-700">
                    Status
                  </label>
                  <select
                    id="adm-rev-status"
                    value={form.status}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        status: e.target.value as 'pending' | 'approved' | 'rejected',
                      })
                    }
                    className="admin-input mt-1 w-full px-3 py-2 text-sm"
                  >
                    <option value="pending">Pending</option>
                    <option value="approved">Approved</option>
                    <option value="rejected">Rejected</option>
                  </select>
                </div>

                <div className="flex flex-col justify-center gap-2 pt-2 text-xs">
                  <label className="inline-flex cursor-pointer items-center gap-2 font-semibold text-slate-700">
                    <input
                      type="checkbox"
                      checked={form.isTestimonial}
                      onChange={(e) => setForm({ ...form, isTestimonial: e.target.checked })}
                      className="h-4 w-4 rounded border-slate-300 text-[#0878D1]"
                    />
                    <span>Feature in Homepage Testimonials</span>
                  </label>
                  <label className="inline-flex cursor-pointer items-center gap-2 font-semibold text-slate-700">
                    <input
                      type="checkbox"
                      checked={form.isVerifiedPurchase}
                      onChange={(e) =>
                        setForm({ ...form, isVerifiedPurchase: e.target.checked })
                      }
                      className="h-4 w-4 rounded border-slate-300 text-[#0878D1]"
                    />
                    <span>Verified Purchase Badge</span>
                  </label>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t border-slate-200 bg-[#F8FAFC] px-6 py-4">
              <button
                type="button"
                disabled={saving}
                onClick={() => setModalOpen(false)}
                className="admin-btn-secondary px-4 py-2 text-xs"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="admin-btn-primary px-4 py-2 text-xs disabled:opacity-60"
              >
                {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
                <span>{saving ? 'Saving...' : editing ? 'Save Changes' : 'Create Review'}</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
