import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, ShieldAlert } from 'lucide-react';
import { BrandLoader } from '@/components/BrandLoader';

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
  scrollToTop = true,
  onPageChange,
  className = '',
}: {
  page: number;
  totalPages: number;
  total: number;
  itemLabel?: string;
  disabled?: boolean;
  scrollToTop?: boolean;
  onPageChange: (nextPage: number) => void;
  className?: string;
}) {
  if (totalPages <= 1) return null;

  function handleChange(nextPage: number) {
    onPageChange(nextPage);
    if (scrollToTop && typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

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
          onClick={() => handleChange(page - 1)}
          className="admin-btn-secondary min-h-[36px] px-3 py-1.5 text-xs disabled:opacity-45"
        >
          <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Previous</span>
        </button>
        <button
          type="button"
          disabled={disabled || page >= totalPages}
          onClick={() => handleChange(page + 1)}
          className="admin-btn-secondary min-h-[36px] px-3 py-1.5 text-xs disabled:opacity-45"
        >
          <span>Next</span>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

export type AdminSummaryAccent = 'blue' | 'teal' | 'amber' | 'red' | 'slate';

const SUMMARY_ACCENT_STYLES: Record<
  AdminSummaryAccent,
  { topBar: string; iconBg: string; iconText: string; valueText: string; ring: string }
> = {
  blue: {
    topBar: 'border-t-[#0878D1]',
    iconBg: 'bg-[#EBF5FF]',
    iconText: 'text-[#0878D1]',
    valueText: 'text-[#0B1F33]',
    ring: 'ring-2 ring-[#0878D1]/20',
  },
  teal: {
    topBar: 'border-t-[#16B8A6]',
    iconBg: 'bg-[#E6FAF7]',
    iconText: 'text-[#0D9488]',
    valueText: 'text-[#047857]',
    ring: 'ring-2 ring-[#16B8A6]/25',
  },
  amber: {
    topBar: 'border-t-[#F59E0B]',
    iconBg: 'bg-amber-50',
    iconText: 'text-amber-700',
    valueText: 'text-amber-700',
    ring: 'ring-2 ring-amber-500/20',
  },
  red: {
    topBar: 'border-t-red-500',
    iconBg: 'bg-red-50',
    iconText: 'text-red-600',
    valueText: 'text-[#C93000]',
    ring: 'ring-2 ring-red-500/20',
  },
  slate: {
    topBar: 'border-t-slate-400',
    iconBg: 'bg-slate-100',
    iconText: 'text-slate-600',
    valueText: 'text-[#0B1F33]',
    ring: 'ring-2 ring-slate-400/25',
  },
};

export function AdminTableLoadingRow({
  colSpan,
  label = 'Loading...',
}: {
  colSpan: number;
  label?: string;
}) {
  return (
    <tr>
      <td colSpan={colSpan} className="p-0">
        <BrandLoader label={label} compact bordered={false} className="py-12" />
      </td>
    </tr>
  );
}

export function AdminSummaryCard({
  label,
  value,
  icon: Icon,
  accent,
  loading = false,
  active = false,
  onClick,
  href,
}: {
  label: string;
  value: string | number;
  icon: React.ComponentType<{ className?: string }>;
  accent: AdminSummaryAccent;
  loading?: boolean;
  active?: boolean;
  onClick?: () => void;
  href?: string;
}) {
  const style = SUMMARY_ACCENT_STYLES[accent];
  const displayValue =
    typeof value === 'number' ? value.toLocaleString('en-IN') : value;
  const classes = `admin-card flex items-center gap-2.5 sm:gap-3 overflow-hidden border-t-[3px] ${style.topBar} px-2.5 sm:px-3.5 py-2.5 text-left transition-all ${
    onClick || href
      ? 'cursor-pointer hover:shadow-[var(--admin-shadow-card-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0878D1]'
      : ''
  } ${active ? style.ring : ''}`;

  const inner = (
    <>
      <span
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${style.iconBg} ${style.iconText}`}
      >
        <Icon className="h-4 w-4" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="text-[10px] font-semibold uppercase leading-tight tracking-wider text-slate-500 sm:truncate sm:text-[11px]">
          {label}
        </p>
        {loading ? (
          <div className="mt-1 h-5 w-12 animate-pulse rounded bg-slate-200/80" aria-hidden="true" />
        ) : (
          <p className={`truncate font-display text-xl font-bold leading-tight ${style.valueText}`}>
            {displayValue}
          </p>
        )}
      </div>
    </>
  );

  if (href) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={classes}>
        {inner}
      </a>
    );
  }

  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={classes}>
        {inner}
      </button>
    );
  }

  return <div className={classes}>{inner}</div>;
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
