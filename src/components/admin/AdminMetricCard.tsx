import React, { memo } from 'react';

export type MetricAccent = 'blue' | 'green' | 'teal' | 'amber';

interface AdminMetricCardProps {
  title: string;
  value: string | number;
  icon: React.ComponentType<{ className?: string }>;
  accent: MetricAccent;
  subtitle?: string;
  loading?: boolean;
  onClick?: () => void;
}

const ACCENT_STYLES: Record<
  MetricAccent,
  { topBar: string; iconBg: string; iconText: string }
> = {
  blue: {
    topBar: 'border-t-[#0878D1]',
    iconBg: 'bg-[#EBF5FF]',
    iconText: 'text-[#0878D1]',
  },
  green: {
    topBar: 'border-t-[#16B8A6]',
    iconBg: 'bg-[#E6FAF7]',
    iconText: 'text-[#0D9488]',
  },
  teal: {
    topBar: 'border-t-[#16B8A6]',
    iconBg: 'bg-[#E6FAF7]',
    iconText: 'text-[#0D9488]',
  },
  amber: {
    topBar: 'border-t-[#F59E0B]',
    iconBg: 'bg-[#FEF3C7]/85',
    iconText: 'text-[#D97706]',
  },
};

export const AdminMetricCard = memo(function AdminMetricCard({
  title,
  value,
  icon: Icon,
  accent,
  subtitle,
  loading = false,
  onClick,
}: AdminMetricCardProps) {
  const style = ACCENT_STYLES[accent];
  const cardClasses = `admin-card group relative flex items-center gap-4 overflow-hidden border-t-[3px] ${style.topBar} px-5 py-4 transition-all ${
    onClick
      ? 'cursor-pointer hover:-translate-y-0.5 hover:shadow-[var(--admin-shadow-card-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0878D1]'
      : ''
  }`;

  const content = (
    <>
      <div
        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${style.iconBg} ${style.iconText}`}
      >
        <Icon className="h-5 w-5" aria-hidden="true" />
      </div>
      <div className="min-w-0 flex-1 text-left">
        <p className="text-xs font-medium text-slate-500">{title}</p>
        {loading ? (
          <div className="mt-1.5 h-7 w-16 animate-pulse rounded bg-slate-200" />
        ) : (
          <p className="mt-0.5 font-display text-2xl font-bold tracking-tight text-[#0B1F33]">
            {value}
          </p>
        )}
        {subtitle && !loading && (
          <p className="mt-0.5 truncate text-[11px] font-medium text-slate-500">{subtitle}</p>
        )}
      </div>
    </>
  );

  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={cardClasses}>
        {content}
      </button>
    );
  }

  return <div className={cardClasses}>{content}</div>;
});
