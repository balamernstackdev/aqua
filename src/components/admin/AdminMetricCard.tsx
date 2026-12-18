import React, { memo } from 'react';

export type MetricAccent = 'blue' | 'green' | 'amber';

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
  { border: string; iconBg: string; iconText: string }
> = {
  blue: {
    border: 'border-l-[#0369A1]',
    iconBg: 'bg-[#E0F2FE]',
    iconText: 'text-[#0369A1]',
  },
  green: {
    border: 'border-l-[#009B1C]',
    iconBg: 'bg-[#ECFDF0]',
    iconText: 'text-[#009B1C]',
  },
  amber: {
    border: 'border-l-[#F59E0B]',
    iconBg: 'bg-[#FEF3C7]/80',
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
  const cardClasses = `group relative flex items-center gap-4 rounded-xl border border-slate-200/90 border-l-[3px] ${style.border} bg-white px-5 py-4 shadow-[0_1px_3px_rgba(15,23,42,0.04)] transition-all ${
    onClick ? 'cursor-pointer hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1]' : ''
  }`;

  const content = (
    <>
      <div
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${style.iconBg} ${style.iconText}`}
      >
        <Icon className="h-5 w-5" aria-hidden="true" />
      </div>
      <div className="min-w-0 flex-1 text-left">
        <p className="text-xs font-medium text-slate-500">{title}</p>
        {loading ? (
          <div className="mt-1.5 h-7 w-16 animate-pulse rounded bg-slate-200" />
        ) : (
          <p className="mt-0.5 font-display text-2xl font-bold tracking-tight text-[#172338]">
            {value}
          </p>
        )}
        {subtitle && !loading && (
          <p className="mt-0.5 truncate text-[11px] text-slate-500">{subtitle}</p>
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
