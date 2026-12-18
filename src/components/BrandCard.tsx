import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import type { BrandSummary } from '@/lib/types';
import { Tilt3DCard } from '@/components/Tilt3DCard';

interface BrandCardProps {
  brand: BrandSummary;
  variant?: 'card' | 'compact';
}

export function BrandCard({ brand, variant = 'card' }: BrandCardProps) {
  const [logoFailed, setLogoFailed] = useState(false);
  const productCountLabel = `${brand.productCount} ${brand.productCount === 1 ? 'product' : 'products'}`;
  const hasRealLogo = Boolean(brand.logoUrl) && !logoFailed;

  if (variant === 'compact') {
    return (
      <Link
        to={`/brands/${brand.slug}`}
        className="group flex items-center justify-between gap-3 rounded-xl border border-slate-200/90 bg-white px-4 py-3 transition-all hover:border-[#0369A1]/45 hover:bg-[#F8FBFF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1]"
      >
        <span className="truncate font-display text-sm font-bold text-[#172338] transition-colors group-hover:text-[#0369A1]">
          {brand.name}
        </span>
        <span className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold text-slate-500">
          <span className="rounded-full bg-[#F1F5F9] px-2 py-0.5 text-[11px] font-semibold text-slate-700 group-hover:bg-[#E0F2FE] group-hover:text-[#0369A1]">
            {brand.productCount}
          </span>
          <ArrowRight
            className="h-3.5 w-3.5 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-[#0369A1]"
            aria-hidden="true"
          />
        </span>
      </Link>
    );
  }

  const countPill = (
    <span className="inline-flex shrink-0 items-center rounded-full bg-[#F1F5F9] px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition-colors group-hover:bg-[#E0F2FE] group-hover:text-[#0369A1]">
      {productCountLabel}
    </span>
  );

  return (
    <Tilt3DCard maxTilt={5} scaleOnHover={1.015} glareOpacity={0.16}>
      <Link
        to={`/brands/${brand.slug}`}
        className="group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-5 shadow-[0_1px_4px_rgba(15,23,42,0.04)] transition-all duration-200 hover:border-[#0369A1]/45 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1] focus-visible:ring-offset-2"
      >
        <span
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#0369A1] via-[#0284C7] to-[#009B1C] opacity-0 transition-opacity duration-200 group-hover:opacity-100"
        />

        <div>
          {hasRealLogo ? (
            <>
              <div className="flex items-start justify-between gap-3">
                <img
                  src={brand.logoUrl!}
                  alt={brand.logoAlt || `${brand.name} logo`}
                  onError={() => setLogoFailed(true)}
                  className="h-9 max-w-[110px] rounded-lg border border-slate-100 bg-white object-contain p-1"
                />
                {countPill}
              </div>
              <h3 className="mt-3.5 font-display text-base font-bold leading-snug text-[#172338] transition-colors group-hover:text-[#0369A1]">
                {brand.name}
              </h3>
            </>
          ) : (
            <div className="flex items-start justify-between gap-3">
              <h3 className="font-display text-base font-bold leading-snug text-[#172338] transition-colors group-hover:text-[#0369A1]">
                {brand.name}
              </h3>
              {countPill}
            </div>
          )}
          <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-600">
            {brand.description ||
              `Explore genuine water treatment products, purifiers, and spare parts from ${brand.name}.`}
          </p>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-semibold text-[#0369A1]">
          <span>View products</span>
          <ArrowRight
            className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </div>
      </Link>
    </Tilt3DCard>
  );
}
