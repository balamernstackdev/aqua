import React, { memo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Mail, User } from 'lucide-react';

export interface RecentEnquiryItem {
  id: number;
  name: string;
  cityArea: string;
  intendedUse: string;
  productName: string | null;
  productSlug?: string | null;
  productImageUrl?: string | null;
  status: string;
  createdAt: string;
}

interface AdminRecentEnquiriesProps {
  enquiries: RecentEnquiryItem[];
  loading?: boolean;
  onViewAll: () => void;
}

function getStatusPill(status: string): { label: string; className: string } {
  switch (status) {
    case 'new':
      return { label: 'New', className: 'bg-[#E6FAF7] text-[#0F766E]' };
    case 'contacted':
      return { label: 'In Progress', className: 'bg-[#FEF3C7] text-[#B45309]' };
    case 'qualified':
      return { label: 'Follow Up', className: 'bg-[#EBF5FF] text-[#0878D1]' };
    case 'closed':
      return { label: 'Closed', className: 'bg-slate-100 text-slate-600' };
    default:
      return { label: status, className: 'bg-slate-100 text-slate-600' };
  }
}

export const AdminRecentEnquiries = memo(function AdminRecentEnquiries({
  enquiries,
  loading = false,
  onViewAll,
}: AdminRecentEnquiriesProps) {
  return (
    <section
      aria-labelledby="recent-enquiries-heading"
      className="admin-card flex flex-col p-5 sm:p-6"
    >
      <div className="flex items-center justify-between gap-2">
        <h2
          id="recent-enquiries-heading"
          className="font-display text-base font-bold text-[#0B1F33] sm:text-lg"
        >
          Recent enquiries
        </h2>
        <button
          type="button"
          onClick={onViewAll}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#0878D1] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0878D1]"
        >
          <span>View all</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      {loading ? (
        <div className="mt-4 space-y-3">
          {[1, 2, 3, 4].map((row) => (
            <div key={row} className="flex items-center gap-3 py-2">
              <div className="h-9 w-9 animate-pulse rounded-full bg-slate-200" />
              <div className="flex-1 space-y-1.5">
                <div className="h-3.5 w-28 animate-pulse rounded bg-slate-200" />
                <div className="h-3 w-36 animate-pulse rounded bg-slate-100" />
              </div>
              <div className="h-5 w-16 animate-pulse rounded-full bg-slate-100" />
            </div>
          ))}
        </div>
      ) : enquiries.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center py-10 text-center">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-400">
            <Mail className="h-5 w-5" aria-hidden="true" />
          </div>
          <p className="mt-2.5 text-sm font-semibold text-slate-800">No customer enquiries yet</p>
          <p className="mt-1 text-xs text-slate-500">
            New product guidance enquiries submitted on the storefront will appear here.
          </p>
        </div>
      ) : (
        <ul className="mt-3 divide-y divide-slate-100">
          {enquiries.map((item) => {
            const pill = getStatusPill(item.status);
            const dateStr = new Date(item.createdAt).toLocaleDateString('en-IN', {
              day: 'numeric',
              month: 'short',
            });
            return (
              <li key={item.id} className="py-3">
                <Link
                  to={`/admin/enquiries/${item.id}`}
                  className="flex items-center justify-between gap-3 rounded-xl px-1.5 py-1 transition-colors hover:bg-[#F5F8FC]"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    {item.productImageUrl ? (
                      <img
                        src={item.productImageUrl}
                        alt={item.productName || item.name}
                        className="h-9 w-9 shrink-0 rounded-lg border border-slate-200 bg-white object-contain p-0.5"
                      />
                    ) : (
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-500">
                        <User className="h-4 w-4" aria-hidden="true" />
                      </span>
                    )}
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#0B1F33]">{item.name}</p>
                      <p className="truncate text-xs text-slate-500">
                        {item.productName || item.intendedUse} · {item.cityArea} · {dateStr}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`shrink-0 rounded-md px-2.5 py-1 text-[11px] font-semibold ${pill.className}`}
                  >
                    {pill.label}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
});
