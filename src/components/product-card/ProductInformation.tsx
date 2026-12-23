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
  modelNumber,
}: ProductInformationProps) {
  return (
    <div className="pt-2.5">
      {/* Product Name (15–16px desktop, 13–14px mobile, max 2 lines, consistent height) */}
      <h3
        title={name}
        className="pc-title line-clamp-2 min-h-[2.8em] font-display text-[#0B2038] transition-colors group-hover:text-[#0056D6]"
      >
        <Link
          to={`/products/${slug}`}
          className="focus-visible:outline-none focus-visible:underline"
        >
          {name}
        </Link>
      </h3>

      {/* Brand and Model Information (12px desktop / 11–12px mobile, 6px gap) */}
      <div className="pc-meta mt-1.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 font-normal text-[#64748B]">
        <span className="truncate">
          Brand:{' '}
          <Link
            to={`/brands/${brand.slug}`}
            className="font-medium text-[#334155] transition-colors hover:text-[#0056D6]"
          >
            {brand.name}
          </Link>
        </span>
        {modelNumber && (
          <>
            <span className="text-[#CBD5E1]" aria-hidden="true">
              |
            </span>
            <span className="truncate">
              Model:{' '}
              <span className="font-medium text-[#334155]">{modelNumber}</span>
            </span>
          </>
        )}
      </div>
    </div>
  );
}
