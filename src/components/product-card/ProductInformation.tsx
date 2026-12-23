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
    <div className="pt-1.5 lg:pt-2.5">
      {/* Product Name (12.5–14px mobile/tablet, 15–16px desktop, max 2 lines, consistent height) */}
      <h3
        title={name}
        className="line-clamp-2 min-h-[2.6em] font-display text-[12.5px] font-semibold leading-[1.3] text-[#0B2038] transition-colors group-hover:text-[#0056D6] min-[360px]:text-[13px] min-[431px]:text-[14px] md:text-[14.5px] lg:min-h-[2.8em] lg:text-[16px] lg:leading-[1.4]"
      >
        <Link
          to={`/products/${slug}`}
          className="focus-visible:outline-none focus-visible:underline"
        >
          {name}
        </Link>
      </h3>

      {/* Brand (+ Model on desktop only) */}
      <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] font-normal leading-tight text-[#64748B] min-[360px]:text-[11.5px] lg:mt-1.5 lg:text-[12px] lg:leading-[1.35]">
        <span className="truncate">
          <span className="hidden lg:inline">Brand: </span>
          <Link
            to={`/brands/${brand.slug}`}
            className="font-medium text-[#64748B] transition-colors hover:text-[#0056D6] lg:text-[#334155]"
          >
            {brand.name}
          </Link>
        </span>
        {modelNumber && (
          <>
            <span className="hidden text-[#CBD5E1] lg:inline" aria-hidden="true">
              |
            </span>
            <span className="hidden truncate lg:inline">
              Model:{' '}
              <span className="font-medium text-[#334155]">{modelNumber}</span>
            </span>
          </>
        )}
      </div>
    </div>
  );
}
