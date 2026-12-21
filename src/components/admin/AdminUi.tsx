import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, ShieldAlert } from 'lucide-react';

export type AdminBadgeTone = 'green' | 'blue' | 'teal' | 'amber' | 'red' | 'slate' | 'navy';

const BADGE_STYLES: Record<AdminBadgeTone, { wrap: string; dot: string }> = {
  green: {
    wrap: 'bg-[#ECFDF5] text-[#047857] ring-1 ring-[#059669]/20',
    dot: 'bg-[#059669]',
  },
  blue: {
    wrap: 'bg-[#EBF5FF] text-[#0878D1] ring-1 ring-[#0878D1]/20',
    dot: 'bg-[#0878D1]',
  },
  teal: {
    wrap: 'bg-[#E6FAF7] text-[#0F766E] ring-1 ring-[#16B8A6]/25',
    dot: 'bg-[#16B8A6]',
  },
  amber: {
    wrap: 'bg-[#FEF3C7] text-[#B45309] ring-1 ring-[#F59E0B]/25',
    dot: 'bg-[#D97706]',
  },
  red: {
    wrap: 'bg-[#FEF2F2] text-[#B91C1C] ring-1 ring-[#DC2626]/20',
    dot: 'bg-[#DC2626]',
  },
  slate: {
    wrap: 'bg-slate-100 text-slate-700 ring-1 ring-slate-200',
    dot: 'bg-slate-500',
  },
  navy: {
    wrap: 'bg-[#0B1F33] text-[#FFD101]',
    dot: 'bg-[#FFD101]',
  },
};

export function AdminStatusBadge({
  label,
  tone = 'slate',
  showDot = false,
  className = '',
}: {
  label: string;
  tone?: AdminBadgeTone;
  showDot?: boolean;
  className?: string;
}) {
  const style = BADGE_STYLES[tone];
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ${style.wrap} ${className}`}
    >
      {showDot && <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />}
      <span>{label}</span>
    </span>
  );
}

export function getOrderStatusBadge(status: string): { label: string; tone: AdminBadgeTone } {
  switch (status) {
    case 'placed':
      return { label: 'Placed', tone: 'blue' };
    case 'confirmed':
      return { label: 'Confirmed', tone: 'teal' };
    case 'dispatched':
      return { label: 'Dispatched', tone: 'amber' };
    case 'delivered':
      return { label: 'Delivered', tone: 'green' };
    case 'cancelled':
      return { label: 'Cancelled', tone: 'red' };
    default:
      return { label: status.replace(/_/g, ' '), tone: 'slate' };
  }
}

export function getPaymentStatusBadge(status: string): { label: string; tone: AdminBadgeTone } {
  switch (status) {
    case 'paid':
      return { label: 'Paid', tone: 'green' };
    case 'cod_due':
      return { label: 'COD', tone: 'amber' };
    case 'pending':
      return { label: 'Pending', tone: 'slate' };
    case 'failed':
      return { label: 'Failed', tone: 'red' };
    case 'cancelled':
      return { label: 'Cancelled', tone: 'slate' };
    default:
      return { label: status.replace(/_/g, ' ').toUpperCase(), tone: 'slate' };
  }
}

export function getEnquiryStatusBadge(status: string): { label: string; tone: AdminBadgeTone } {
  switch (status) {
    case 'new':
      return { label: 'New', tone: 'green' };
    case 'contacted':
    case 'in_review':
      return { label: status === 'in_review' ? 'In Review' : 'Contacted', tone: 'amber' };
    case 'qualified':
    case 'quoted':
      return { label: status === 'quoted' ? 'Quoted' : 'Qualified', tone: 'blue' };
    case 'closed':
      return { label: 'Closed', tone: 'slate' };
    default:
      return { label: status.replace(/_/g, ' '), tone: 'slate' };
  }
}

export function getAvailabilityStatusBadge(status: string): { label: string; tone: AdminBadgeTone } {
  switch (status) {
    case 'in_stock':
      return { label: 'In Stock', tone: 'green' };
    case 'made_to_order':
      return { label: 'Made to Order', tone: 'blue' };
    case 'enquire':
      return { label: 'On Enquiry', tone: 'amber' };
    case 'out_of_stock':
      return { label: 'Out of Stock', tone: 'slate' };
    default:
      return { label: status.replace(/_/g, ' '), tone: 'slate' };
  }
}

export interface AdminBreadcrumbItem {
  label: string;
  to?: string;
  onClick?: () => void;
}

export function AdminBreadcrumb({ items }: { items: AdminBreadcrumbItem[] }) {
  return (
    <nav
      aria-label="Breadcrumb"
      className="flex flex-wrap items-center gap-2 text-xs text-slate-500 sm:text-sm"
    >
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <React.Fragment key={`${item.label}-${idx}`}>
            {idx > 0 && (
              <span className="text-slate-300" aria-hidden="true">
                /
              </span>
            )}
            {item.onClick && !isLast ? (
              <button
                type="button"
                onClick={item.onClick}
                className="font-medium text-slate-500 transition-colors hover:text-[#0878D1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0878D1]"
              >
                {item.label}
              </button>
            ) : item.to && !isLast ? (
              <Link
                to={item.to}
                className="font-medium text-slate-500 transition-colors hover:text-[#0878D1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0878D1]"
              >
                {item.label}
              </Link>
            ) : (
              <span className="truncate font-semibold text-[#0B1F33]">{item.label}</span>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
}

export function AdminPagination({
  page,
  totalPages,
  total,
  itemLabel = 'items',
  disabled = false,
  onPageChange,
  className = '',
}: {
  page: number;
  totalPages: number;
  total: number;
  itemLabel?: string;
  disabled?: boolean;
  onPageChange: (nextPage: number) => void;
  className?: string;
}) {
  if (totalPages <= 1) return null;
  return (
    <div className={`admin-card flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-xs text-slate-600 ${className}`.trim()}>
      <span>
        Page <strong className="text-[#0B1F33]">{page}</strong> of{' '}
        <strong className="text-[#0B1F33]">{totalPages}</strong> ({total} {itemLabel})
      </span>
      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={disabled || page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="admin-btn-secondary min-h-[36px] px-3 py-1.5 text-xs disabled:opacity-45"
        >
          <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Previous</span>
        </button>
        <button
          type="button"
          disabled={disabled || page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className="admin-btn-secondary min-h-[36px] px-3 py-1.5 text-xs disabled:opacity-45"
        >
          <span>Next</span>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

export function AdminAccessDenied({
  redirectPath = '/admin',
  description = 'Please sign in with an administrator account to access this section.',
}: {
  redirectPath?: string;
  description?: string;
}) {
  return (
    <div className="admin-shell flex min-h-screen items-center justify-center bg-[#F5F8FC] px-4 py-16 text-[#0B1F33]">
      <div className="admin-card w-full max-w-lg p-8 text-center">
        <ShieldAlert className="mx-auto h-10 w-10 text-[#DC2626]" aria-hidden="true" />
        <h1 className="mt-4 text-xl font-bold text-[#0B1F33]">Admin access required</h1>
        <p className="mt-1.5 text-sm text-slate-600">{description}</p>
        <div className="mt-6 flex justify-center gap-3">
          <Link
            to={`/auth/signin?redirect=${encodeURIComponent(redirectPath)}`}
            className="admin-btn-primary px-5 py-2.5 text-sm"
          >
            Sign In
          </Link>
          <Link to="/" className="admin-btn-secondary px-5 py-2.5 text-sm">
            Back Home
          </Link>
        </div>
      </div>
    </div>
  );
}
