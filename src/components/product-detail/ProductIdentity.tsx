import React from 'react';
import { Link } from 'react-router-dom';
import { BrandLogo } from '@/components/BrandLogo';

interface ProductIdentityProps {
  brand: {
    name: string;
    slug: string;
  };
  category: {
    name: string;
    slug: string;
  };
  name: string;
  modelNumber?: string | null;
  sku?: string | null;
}

export function ProductIdentity({
  brand,
  category,
  name,
  modelNumber,
  sku,
}: ProductIdentityProps) {
  return (
    <div className="pdp-fade-up" style={{ animationDelay: '40ms' }}>
      {/* Top row: Brand logo | vertical separator | Category badge */}
      <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
        <Link
          to={`/brands/${brand.slug}`}
          className="inline-flex items-center gap-1.5 rounded text-[14px] font-bold text-[#0056D6] transition-colors hover:text-[#007BFF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007BFF]"
        >
          <BrandLogo slug={brand.slug} name={brand.name} size="sm" bordered={false} />
          <span className="sr-only">{brand.name}</span>
        </Link>

        <span className="h-5 w-px bg-[#D6E8F5]" aria-hidden="true" />

        <Link
          to={`/categories/${category.slug}`}
          className="inline-flex h-[28px] items-center rounded-full bg-[#EAF4FF] px-3 text-[12px] font-semibold text-[#0056D6] transition-colors hover:bg-[#D8ECFF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007BFF] sm:text-[12.5px]"
        >
          {category.name}
        </Link>
      </div>

      {/* Product Title (26–28px desktop, 20–21px mobile, bold dark navy) */}
      <h1 className="mt-2.5 break-words font-display text-[20px] font-bold leading-[1.3] tracking-tight text-[#0B2038] sm:text-[24px] lg:text-[28px]">
        {name}
      </h1>

      {/* Model & SKU (13–14px muted gray with clearly visible values) */}
      {(modelNumber || sku) && (
        <p className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[12.5px] font-normal text-[#64748B] sm:text-[13.5px]">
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
              SKU: <span className="font-semibold text-[#334155]">{sku}</span>
            </span>
          )}
        </p>
      )}
    </div>
  );
}
