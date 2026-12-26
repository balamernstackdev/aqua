import React from 'react';
import { Link } from 'react-router-dom';

interface ProductInformationProps {
  name: string;
  slug: string;
  brand: {
    name: string;
    slug: string;
  };
  modelNumber?: string | null;
}

export function ProductInformation({
  name,
  slug,
  brand,
}: ProductInformationProps) {
  return (
    <div className="pt-2 lg:pt-2.5">
      {/* Brand Name (uppercase, primary blue, 11px mobile / 12px desktop) */}
      <Link
        to={`/brands/${brand.slug}`}
        className="block truncate text-[11px] font-semibold uppercase tracking-[0.04em] text-[#007BFF] transition-colors hover:text-[#0056D6] lg:text-[12px]"
      >
        {brand.name}
      </Link>

      {/* Product Title (13–14px mobile / 15–16px desktop, max 2 lines, consistent height) */}
      <h3
        title={name}
        className="mt-1 line-clamp-2 min-h-[2.6em] font-display text-[13px] font-semibold leading-[1.3] text-[#0B2038] transition-colors group-hover:text-[#0056D6] min-[360px]:text-[13.5px] lg:min-h-[2.7em] lg:text-[15.5px] lg:leading-[1.35]"
      >
        <Link
          to={`/products/${slug}`}
          className="focus-visible:outline-none focus-visible:underline"
        >
          {name}
        </Link>
      </h3>
    </div>
  );
}
