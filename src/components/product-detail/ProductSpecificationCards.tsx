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
  const cls = 'h-5 w-5 text-[#007BFF] transition-transform duration-300 group-hover:scale-110 sm:h-6 sm:w-6';
  switch (type) {
    case 'droplet':
      return <Droplet className={cls} strokeWidth={1.75} aria-hidden="true" />;
    case 'tank':
      return <Box className={cls} strokeWidth={1.75} aria-hidden="true" />;
    case 'layers':
      return <Layers className={cls} strokeWidth={1.75} aria-hidden="true" />;
    case 'gauge':
      return <Gauge className={cls} strokeWidth={1.75} aria-hidden="true" />;
    case 'pump':
      return <Cpu className={cls} strokeWidth={1.75} aria-hidden="true" />;
    case 'membrane':
      return <Wind className={cls} strokeWidth={1.75} aria-hidden="true" />;
    case 'frame':
      return <Shield className={cls} strokeWidth={1.75} aria-hidden="true" />;
    case 'dimensions':
      return <Ruler className={cls} strokeWidth={1.75} aria-hidden="true" />;
    case 'material':
      return <Box className={cls} strokeWidth={1.75} aria-hidden="true" />;
    case 'compatibility':
      return <Puzzle className={cls} strokeWidth={1.75} aria-hidden="true" />;
    case 'power':
      return <Zap className={cls} strokeWidth={1.75} aria-hidden="true" />;
    case 'snowflake':
      return <Snowflake className={cls} strokeWidth={1.75} aria-hidden="true" />;
    case 'flame':
      return <Flame className={cls} strokeWidth={1.75} aria-hidden="true" />;
    case 'filter':
    default:
      return <Filter className={cls} strokeWidth={1.75} aria-hidden="true" />;
  }
}

/**
 * Clean 2×2 hairline-separated Key Specifications grid.
 * Allows long technical values (pump, membrane, technology) to wrap naturally without truncation.
 */
export function ProductSpecificationCards({ specs }: ProductSpecificationCardsProps) {
  if (!specs || specs.length === 0) return null;

  return (
    <section
      aria-label="Key specifications"
      className="pdp-fade-up mt-4"
      style={{ animationDelay: '120ms' }}
    >
      <h2 className="font-display text-[15.5px] font-bold tracking-tight text-[#0B2038] sm:text-[17px]">
        Key specifications
      </h2>

      <div className="mt-2 grid grid-cols-2 border-y border-[#E6F0F8]">
        {specs.map((spec, idx) => {
          const isRightCol = idx % 2 === 1;
          const isSecondRow = idx >= 2;
          return (
            <div
              key={spec.id}
              className={`group flex min-h-[60px] items-start gap-2.5 px-2.5 py-3 sm:min-h-[68px] sm:items-center sm:gap-3.5 sm:px-4 sm:py-3.5 ${
                isRightCol ? 'border-l border-[#E6F0F8]' : 'pl-0 sm:pl-1'
              } ${isSecondRow ? 'border-t border-[#E6F0F8]' : ''}`}
            >
              <div className="mt-0.5 shrink-0 sm:mt-0">
                {renderSpecIcon(spec.icon)}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-medium leading-tight text-[#64748B] sm:text-[12.5px]">
                  {spec.label}
                </p>
                <p className="mt-0.5 break-words font-display text-[13px] font-bold leading-snug text-[#0B2038] sm:text-[15px] lg:text-[16px]">
                  {spec.value}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
