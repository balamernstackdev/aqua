import React, { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Loader2, MapPin, MessageSquarePlus, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { apiFetch } from '@/lib/api';
import { StarRatingDisplay, StarRatingPicker } from './StarRating';

interface PublicReviewItem {
  id: number;
  reviewerName: string;
  reviewerLocation: string | null;
  rating: number;
  title: string | null;
  comment: string;
  isVerifiedPurchase: boolean;
  createdAt: string;
}

interface ReviewsSummary {
  totalReviews: number;
  averageRating: number;
  breakdown: Record<'5' | '4' | '3' | '2' | '1', number>;
}

interface ProductReviewsSectionProps {
  productSlug: string;
  productName: string;
}

export function ProductReviewsSection({
  productSlug,
  productName,
}: ProductReviewsSectionProps) {
  const { user } = useAuth();
  const [reviews, setReviews] = useState<PublicReviewItem[]>([]);
  const [summary, setSummary] = useState<ReviewsSummary>({
    totalReviews: 0,
    averageRating: 0,
    breakdown: { '5': 0, '4': 0, '3': 0, '2': 0, '1': 0 },
  });
  const [loading, setLoading] = useState(true);
  const [canReview, setCanReview] = useState(false);

  const [formOpen, setFormOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [reviewerName, setReviewerName] = useState('');
  const [reviewerLocation, setReviewerLocation] = useState('');
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    if (!user) return;
    setReviewerName((prev) => prev || user.fullName || '');
    setReviewerLocation((prev) => prev || user.cityArea || '');
  }, [user]);

  const loadReviews = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch(`/api/reviews/product/${encodeURIComponent(productSlug)}`, {
        cache: 'no-store',
      });
      if (!res.ok) return;
      const data = await res.json();
      setReviews(Array.isArray(data.items) ? data.items : []);
      if (data.summary) setSummary(data.summary);
      setCanReview(Boolean(data.canReview));
    } catch {
      // ignore transient network errors
    } finally {
      setLoading(false);
    }
  }, [productSlug, user?.id]);

  useEffect(() => {
    void loadReviews();
  }, [loadReviews]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    if (reviewerName.trim().length < 2) {
      setFeedback({ type: 'err', text: 'Please enter your name (at least 2 characters).' });
      return;
    }
    if (comment.trim().length < 10) {
      setFeedback({ type: 'err', text: 'Please write at least 10 characters in your review.' });
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiFetch(`/api/reviews/product/${encodeURIComponent(productSlug)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reviewerName: reviewerName.trim(),
          reviewerLocation: reviewerLocation.trim(),
          rating,
          title: title.trim(),
          comment: comment.trim(),
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setFeedback({ type: 'err', text: data?.error || 'Could not submit your review.' });
        return;
      }
      setFeedback({
        type: 'ok',
        text: data?.message || 'Thank you! Your review has been submitted for approval.',
      });
      setTitle('');
      setComment('');
      setRating(5);
      setFormOpen(false);
    } catch {
      setFeedback({ type: 'err', text: 'Network error while submitting your review.' });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      id="customer-reviews"
      aria-labelledby="customer-reviews-heading"
      className="mt-10 border-t border-slate-200 pt-8 sm:mt-16 sm:pt-12"
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#0369A1]">
            Verified Feedback
          </p>
          <h2
            id="customer-reviews-heading"
            className="mt-1 font-display text-lg font-bold text-slate-900 sm:text-2xl"
          >
            Customer Reviews
          </h2>
        </div>

        {canReview && (
          <button
            type="button"
            onClick={() => {
              setFormOpen((prev) => !prev);
              setFeedback(null);
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0369A1] px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#075985] sm:text-sm"
          >
            <MessageSquarePlus className="h-4 w-4" aria-hidden="true" />
            <span>{formOpen ? 'Cancel' : 'Write a Review'}</span>
          </button>
        )}
      </div>

      {feedback && (
        <div
          role={feedback.type === 'err' ? 'alert' : 'status'}
          className={`mt-4 flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium ${
            feedback.type === 'ok'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-red-200 bg-red-50 text-red-700'
          }`}
        >
          {feedback.type === 'ok' && <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />}
          <span>{feedback.text}</span>
        </div>
      )}

      {canReview && formOpen && (
        <form
          onSubmit={handleSubmit}
          className="mt-5 rounded-2xl border border-[#CBE7F5] bg-[#F5FBFF] p-5 shadow-xs sm:p-6"
        >
          <h3 className="font-display text-base font-bold text-[#0B1F33]">
            Review {productName}
          </h3>
          <p className="mt-1 text-xs text-slate-600">
            Submitted reviews are published after quick moderation by our team.
          </p>

          <div className="mt-4">
            <span className="block text-xs font-semibold text-slate-700">Your Rating</span>
            <div className="mt-1.5">
              <StarRatingPicker value={rating} onChange={setRating} disabled={submitting} />
            </div>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="review-name" className="block text-xs font-semibold text-slate-700">
                Your Name <span className="text-red-500">*</span>
              </label>
              <input
                id="review-name"
                type="text"
                required
                minLength={2}
                maxLength={120}
                value={reviewerName}
                onChange={(e) => setReviewerName(e.target.value)}
                placeholder="e.g. Rajesh Kumar"
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0369A1] focus:outline-none focus:ring-2 focus:ring-[#0369A1]/20"
              />
            </div>

            <div>
              <label htmlFor="review-city" className="block text-xs font-semibold text-slate-700">
                City / Area (optional)
              </label>
              <input
                id="review-city"
                type="text"
                maxLength={120}
                value={reviewerLocation}
                onChange={(e) => setReviewerLocation(e.target.value)}
                placeholder="e.g. Madurai, Tamil Nadu"
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0369A1] focus:outline-none focus:ring-2 focus:ring-[#0369A1]/20"
              />
            </div>
          </div>

          <div className="mt-4">
            <label htmlFor="review-title" className="block text-xs font-semibold text-slate-700">
              Review Headline (optional)
            </label>
            <input
              id="review-title"
              type="text"
              maxLength={160}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Great taste and easy installation"
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0369A1] focus:outline-none focus:ring-2 focus:ring-[#0369A1]/20"
            />
          </div>

          <div className="mt-4">
            <label htmlFor="review-comment" className="block text-xs font-semibold text-slate-700">
              Your Review <span className="text-red-500">*</span>
            </label>
            <textarea
              id="review-comment"
              rows={4}
              required
              minLength={10}
              maxLength={2000}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share your experience with water quality, build quality, or service..."
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0369A1] focus:outline-none focus:ring-2 focus:ring-[#0369A1]/20"
            />
          </div>

          <div className="mt-4 flex flex-wrap justify-end gap-2">
            <button
              type="button"
              disabled={submitting}
              onClick={() => setFormOpen(false)}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0369A1] px-5 py-2 text-xs font-semibold text-white hover:bg-[#075985] disabled:opacity-60 sm:text-sm"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              <span>{submitting ? 'Submitting...' : 'Submit Review'}</span>
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="mt-6 flex items-center gap-2 text-sm text-slate-500">
          <Loader2 className="h-4 w-4 animate-spin text-[#0369A1]" aria-hidden="true" />
          <span>Loading reviews...</span>
        </div>
      ) : (
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          {/* Rating Summary Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-4">
            <div className="flex items-center gap-4">
              <div>
                <p className="font-display text-4xl font-extrabold text-[#0B1F33]">
                  {summary.totalReviews > 0 ? summary.averageRating.toFixed(1) : '—'}
                </p>
                <StarRatingDisplay rating={summary.averageRating} size="sm" className="mt-1" />
                <p className="mt-1 text-xs text-slate-500">
                  {summary.totalReviews}{' '}
                  {summary.totalReviews === 1 ? 'approved review' : 'approved reviews'}
                </p>
              </div>
            </div>

            <div className="mt-5 space-y-2">
              {(['5', '4', '3', '2', '1'] as const).map((star) => {
                const count = summary.breakdown[star] || 0;
                const pct = summary.totalReviews > 0 ? Math.round((count / summary.totalReviews) * 100) : 0;
                return (
                  <div key={star} className="flex items-center gap-2.5 text-xs">
                    <span className="w-7 font-semibold text-slate-600">{star}★</span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-amber-400 transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="w-7 text-right text-slate-500">{count}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Review Cards */}
          <div className="space-y-4 lg:col-span-8">
            {reviews.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 px-6 py-10 text-center">
                <p className="text-sm font-bold text-[#0B1F33]">No reviews yet</p>
                <p className="mt-1 text-xs text-slate-500">
                  {canReview
                    ? 'Be the first verified buyer to review this product.'
                    : 'Verified customer reviews will appear here once buyers share their feedback.'}
                </p>
                {canReview && !formOpen && (
                  <button
                    type="button"
                    onClick={() => setFormOpen(true)}
                    className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-xs font-semibold text-[#0369A1] ring-1 ring-slate-200 hover:border-[#0369A1]"
                  >
                    <MessageSquarePlus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Write the first review</span>
                  </button>
                )}
              </div>
            ) : (
              reviews.map((rev) => (
                <article
                  key={rev.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <StarRatingDisplay rating={rev.rating} size="sm" />
                        {rev.isVerifiedPurchase && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#ECFDF0] px-2 py-0.5 text-[10px] font-bold text-[#007B16]">
                            <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                            <span>Verified Purchase</span>
                          </span>
                        )}
                      </div>
                      {rev.title && (
                        <h3 className="mt-2 font-display text-sm font-bold text-[#0B1F33] sm:text-base">
                          {rev.title}
                        </h3>
                      )}
                    </div>
                    <time
                      dateTime={rev.createdAt}
                      className="text-[11px] text-slate-400"
                    >
                      {new Date(rev.createdAt).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </time>
                  </div>

                  <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-700">
                    {rev.comment}
                  </p>

                  <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-slate-100 pt-3 text-xs text-slate-500">
                    <span className="font-semibold text-[#0B1F33]">{rev.reviewerName}</span>
                    {rev.reviewerLocation && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3 w-3 text-slate-400" aria-hidden="true" />
                        <span>{rev.reviewerLocation}</span>
                      </span>
                    )}
                  </div>
                </article>
              ))
            )}
          </div>
        </div>
      )}
    </section>
  );
}
