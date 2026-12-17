import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import type { BrandSummary } from '@/lib/types';
import { BrandLogo } from '@/components/BrandLogo';

interface BrandCardProps {
  brand: BrandSummary;
}

export function BrandCard({ brand }: BrandCardProps) {
  const productCountLabel = `${brand.productCount} ${brand.productCount === 1 ? 'product' : 'products'}`;

  return (
    <Link
      to={`/brands/${brand.slug}`}
      className="group flex items-center justify-between gap-3 rounded-xl border border-[#0061FE]/15 bg-white px-4 py-3.5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0061FE]/45 hover:shadow-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0061FE] focus-visible:ring-offset-2"
    >
      <div className="flex min-w-0 items-center gap-3">
        <BrandLogo
          slug={brand.slug}
          name={brand.name}
          logoUrl={brand.logoUrl}
          logoAlt={brand.logoAlt}
          size="sm"
        />
        <div className="min-w-0">
          <h3 className="truncate font-display text-sm font-bold text-[#172338] transition-colors group-hover:text-[#0061FE]">
            {brand.name}
          </h3>
          <p className="mt-0.5 text-xs font-medium text-slate-500">{productCountLabel}</p>
        </div>
      </div>

      <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#EEF4FF] text-[#0061FE] transition-colors group-hover:bg-[#0061FE] group-hover:text-white">
        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
      </span>
    </Link>
  );
}
