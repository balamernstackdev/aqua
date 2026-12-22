import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Quote, ShieldCheck } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { StarRatingDisplay } from './StarRating';

interface TestimonialItem {
  id: number;
  reviewerName: string;
  reviewerLocation: string | null;
  rating: number;
  title: string | null;
  comment: string;
  isVerifiedPurchase: boolean;
  createdAt: string;
  productName: string;
  productSlug: string;
  productImageUrl: string | null;
}

export function HomeTestimonialsSection() {
  const [items, setItems] = useState<TestimonialItem[]>([]);

  useEffect(() => {
    let active = true;
    apiFetch('/api/reviews/testimonials?limit=6')
      .then(async (res) => {
        if (!res.ok) return;
        const data = await res.json();
        if (active && Array.isArray(data.items)) {
          setItems(data.items);
        }
      })
      .catch(() => {
        // fail silently on homepage
      });
    return () => {
      active = false;
    };
  }, []);

  if (items.length === 0) return null;

  return (
    <section
      id="testimonials"
      aria-labelledby="testimonials-heading"
      className="bg-gradient-to-b from-[#F5FAFF] to-white py-10 sm:py-12"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-wider text-[#059669]">
            Customer Testimonials
          </p>
          <h2
            id="testimonials-heading"
            className="mt-1 font-display text-xl font-bold tracking-tight text-[#0B1F33] sm:text-3xl"
          >
            Trusted by Homes &amp; Businesses
          </h2>
          <p className="mt-1.5 text-sm text-slate-600">
            Real feedback shared by Auro Water customers and verified buyers.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => {
            const initials = item.reviewerName
              .trim()
              .split(/\s+/)
              .slice(0, 2)
              .map((p) => p[0] || '')
              .join('')
              .toUpperCase();

            return (
              <article
                key={item.id}
                className="flex h-full flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition-shadow hover:shadow-md"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <StarRatingDisplay rating={item.rating} size="sm" />
                    <Quote className="h-5 w-5 shrink-0 text-[#BAE6FD]" aria-hidden="true" />
                  </div>

                  {item.title && (
                    <h3 className="mt-3 font-display text-sm font-bold text-[#0B1F33] sm:text-base">
                      {item.title}
                    </h3>
                  )}

                  <p className="mt-2 line-clamp-4 text-sm leading-relaxed text-slate-600">
                    &ldquo;{item.comment}&rdquo;
                  </p>
                </div>

                <div className="mt-5 space-y-3 border-t border-slate-100 pt-4">
                  <div className="flex items-center gap-3">
                    <span
                      aria-hidden="true"
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#E0F2FE] text-xs font-bold text-[#0369A1]"
                    >
                      {initials || 'AW'}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <p className="truncate text-sm font-bold text-[#0B1F33]">
                          {item.reviewerName}
                        </p>
                        {item.isVerifiedPurchase && (
                          <ShieldCheck
                            className="h-3.5 w-3.5 shrink-0 text-[#059669]"
                            aria-label="Verified purchase"
                          />
                        )}
                      </div>
                      {item.reviewerLocation && (
                        <p className="flex items-center gap-1 truncate text-xs text-slate-500">
                          <MapPin className="h-3 w-3 shrink-0 text-slate-400" aria-hidden="true" />
                          <span className="truncate">{item.reviewerLocation}</span>
                        </p>
                      )}
                    </div>
                  </div>

                  <Link
                    to={`/products/${item.productSlug}`}
                    className="flex items-center gap-2.5 rounded-xl bg-slate-50 px-3 py-2 text-xs transition-colors hover:bg-[#EBF5FF]"
                  >
                    {item.productImageUrl && (
                      <img
                        src={item.productImageUrl}
                        alt={item.productName}
                        className="h-8 w-8 shrink-0 rounded-lg border border-slate-200 bg-white object-contain p-0.5"
                      />
                    )}
                    <span className="min-w-0 truncate font-semibold text-[#0369A1]">
                      {item.productName}
                    </span>
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
