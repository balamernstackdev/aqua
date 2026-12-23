import React from 'react';
import {
  Box,
  Cpu,
  Droplet,
  Filter,
  Flame,
  Gauge,
  Layers,
  Puzzle,
  Ruler,
  Shield,
  Snowflake,
  Wind,
  Zap,
} from 'lucide-react';
import type { SpecCardIconType, SpecCardItem } from './productDetailUtils';

interface ProductSpecificationCardsProps {
  specs: SpecCardItem[];
}

function renderSpecIcon(type: SpecCardIconType) {
  const cls = 'h-5 w-5 text-[#007BFF] transition-transform duration-300 group-hover:scale-110';
  switch (type) {
    case 'droplet':
      return <Droplet className={cls} strokeWidth={1.85} aria-hidden="true" />;
    case 'tank':
      return <Box className={cls} strokeWidth={1.85} aria-hidden="true" />;
    case 'layers':
      return <Layers className={cls} strokeWidth={1.85} aria-hidden="true" />;
    case 'gauge':
      return <Gauge className={cls} strokeWidth={1.85} aria-hidden="true" />;
    case 'pump':
      return <Cpu className={cls} strokeWidth={1.85} aria-hidden="true" />;
    case 'membrane':
      return <Wind className={cls} strokeWidth={1.85} aria-hidden="true" />;
    case 'frame':
      return <Shield className={cls} strokeWidth={1.85} aria-hidden="true" />;
    case 'dimensions':
      return <Ruler className={cls} strokeWidth={1.85} aria-hidden="true" />;
    case 'material':
      return <Box className={cls} strokeWidth={1.85} aria-hidden="true" />;
    case 'compatibility':
      return <Puzzle className={cls} strokeWidth={1.85} aria-hidden="true" />;
    case 'power':
      return <Zap className={cls} strokeWidth={1.85} aria-hidden="true" />;
    case 'snowflake':
      return <Snowflake className={cls} strokeWidth={1.85} aria-hidden="true" />;
    case 'flame':
      return <Flame className={cls} strokeWidth={1.85} aria-hidden="true" />;
    case 'filter':
    default:
      return <Filter className={cls} strokeWidth={1.85} aria-hidden="true" />;
  }
}

export function ProductSpecificationCards({ specs }: ProductSpecificationCardsProps) {
  if (!specs || specs.length === 0) return null;

  const desktopCols =
    specs.length === 1
      ? 'grid-cols-1 max-w-xs'
      : specs.length === 2
        ? 'grid-cols-2'
        : specs.length === 3
          ? 'grid-cols-2 lg:grid-cols-3'
          : 'grid-cols-2 lg:grid-cols-4';

  return (
    <section
      aria-label="Key technical specifications"
      className={`pdp-fade-up mt-4 grid gap-2.5 sm:gap-3 ${desktopCols}`}
      style={{ animationDelay: '120ms' }}
    >
      {specs.map((spec) => (
        <div
          key={spec.id}
          className="pdp-spec-card group flex min-h-[88px] h-full flex-col items-center justify-center rounded-[12px] border border-[#D6E8F5] p-2.5 text-center shadow-[0_4px_14px_-12px_rgba(0,86,214,0.22)] sm:p-3"
          style={{
            background:
              'linear-gradient(180deg, #FAFDFF 0%, #EEF8FF 58%, #E4F4FF 100%)',
          }}
        >
          <div className="mb-1.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] bg-white/90 shadow-[0_2px_8px_-4px_rgba(0,123,255,0.3)] ring-1 ring-[#D6E8F5]">
            {renderSpecIcon(spec.icon)}
          </div>
          <p className="pdp-label font-medium text-[#64748B]">
            {spec.label}
          </p>
          <p className="pdp-spec-value mt-0.5 break-words font-display text-[#0B2038]">
            {spec.value}
          </p>
        </div>
      ))}
    </section>
  );
}
