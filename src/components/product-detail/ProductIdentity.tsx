import React from 'react';
import { Link } from 'react-router-dom';
import { BrandLogo } from '@/components/BrandLogo';
import { getAvailabilityLabel } from '@/lib/config';

interface ProductIdentityProps {
  brand: {
    name: string;
    slug: string;
  };
  category: {
    name: string;
    slug: string;
  };
  availabilityStatus: string;
  name: string;
  modelNumber?: string | null;
  sku?: string | null;
}

export function ProductIdentity({
  brand,
  category,
  availabilityStatus,
  name,
  modelNumber,
  sku,
}: ProductIdentityProps) {
  const availability = getAvailabilityLabel(availabilityStatus);

  const availStyles =
    availability.tone === 'green'
      ? {
          badge: 'bg-[#DCFCE7] text-[#16A34A] border-[#BBF7D0]',
          dot: 'bg-[#16A34A]',
        }
      : availability.tone === 'blue'
        ? {
            badge: 'bg-[#EAF7FF] text-[#0056D6] border-[#BAE6FD]',
            dot: 'bg-[#007BFF]',
          }
        : availability.tone === 'amber'
          ? {
              badge: 'bg-amber-50 text-amber-800 border-amber-200',
              dot: 'bg-amber-500',
            }
          : {
              badge: 'bg-slate-100 text-slate-600 border-slate-200',
              dot: 'bg-slate-400',
            };

  return (
    <div className="pdp-fade-up" style={{ animationDelay: '40ms' }}>
      {/* Compact Brand, Category & Availability labels (26–28px height, 12px font) */}
      <div className="flex flex-wrap items-center gap-2">
        <Link
          to={`/brands/${brand.slug}`}
          className="pdp-label inline-flex h-[26px] items-center gap-1.5 rounded-[8px] border border-[#D6E8F5] bg-white px-2.5 font-semibold text-[#0B2038] shadow-[0_2px_6px_-4px_rgba(11,32,56,0.12)] transition-colors hover:border-[#007BFF] hover:text-[#0056D6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007BFF] sm:h-[28px]"
        >
          <BrandLogo slug={brand.slug} name={brand.name} size="xs" bordered={false} />
          <span>{brand.name}</span>
        </Link>

        <Link
          to={`/categories/${category.slug}`}
          className="pdp-label inline-flex h-[26px] items-center rounded-[8px] border border-[#BAE6FD]/80 bg-[#EAF7FF] px-2.5 font-semibold text-[#0056D6] transition-colors hover:bg-[#D6F3FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007BFF] sm:h-[28px]"
        >
          {category.name}
        </Link>

        <span
          className={`pdp-label inline-flex h-[26px] items-center gap-1.5 rounded-[8px] border px-2.5 font-semibold sm:h-[28px] ${availStyles.badge}`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${availStyles.dot}`} aria-hidden="true" />
          <span>{availability.label}</span>
        </span>
      </div>

      {/* Product Title (max 28px desktop, 20–22px mobile) */}
      <h1 className="pdp-title mt-2.5 break-words font-display tracking-tight text-[#0B2038]">
        {name}
      </h1>

      {/* Model & SKU (13px, 6px gap from title) */}
      {(modelNumber || sku) && (
        <p className="pdp-meta mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 font-medium text-[#64748B]">
          {modelNumber && (
            <span>
              Model: <span className="font-semibold text-[#334155]">{modelNumber}</span>
            </span>
          )}
          {modelNumber && sku && (
            <span className="text-[#CBD5E1]" aria-hidden="true">
              |
            </span>
          )}
          {sku && (
            <span>
              Code / SKU: <span className="font-semibold text-[#334155]">{sku}</span>
            </span>
          )}
        </p>
      )}
    </div>
  );
}
