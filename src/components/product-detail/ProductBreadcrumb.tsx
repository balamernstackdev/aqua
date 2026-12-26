import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ChevronRight, Home } from 'lucide-react';

interface ProductBreadcrumbProps {
  categoryName: string;
  categorySlug: string;
}

export function ProductBreadcrumb({
  categoryName,
  categorySlug,
}: ProductBreadcrumbProps) {
  const navigate = useNavigate();

  const handleBackToListing = () => {
    const historyIdx = (window.history.state as { idx?: number } | null)?.idx;
    if (typeof historyIdx === 'number' && historyIdx > 0) {
      navigate(-1);
    } else {
      navigate('/products');
    }
  };

  return (
    <div className="border-b border-[#E6F0F8] bg-white">
      <div className="mx-auto flex min-h-[44px] max-w-[1440px] items-center justify-between gap-3 px-4 py-1.5 sm:min-h-[48px] sm:px-6 lg:px-8">
        {/* Desktop & Tablet Breadcrumb Trail (Home / Products / Category) */}
        <nav
          aria-label="Breadcrumb"
          className="hidden min-w-0 flex-1 items-center gap-1.5 text-[13px] text-[#64748B] sm:flex md:text-[13.5px]"
        >
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded font-medium text-[#334155] transition-colors hover:text-[#007BFF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007BFF]"
          >
            <Home className="h-4 w-4 text-[#007BFF]" strokeWidth={1.9} aria-hidden="true" />
            <span>Home</span>
          </Link>
          <span className="select-none text-[#CBD5E1]" aria-hidden="true">
            /
          </span>
          <Link
            to="/products"
            className="rounded font-medium text-[#334155] transition-colors hover:text-[#007BFF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007BFF]"
          >
            Products
          </Link>
          <span className="select-none text-[#CBD5E1]" aria-hidden="true">
            /
          </span>
          <Link
            to={`/categories/${categorySlug}`}
            aria-current="page"
            className="truncate rounded font-semibold text-[#0B2038] transition-colors hover:text-[#007BFF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007BFF]"
          >
            {categoryName}
          </Link>
        </nav>

        {/* Mobile compact breadcrumb */}
        <div className="flex min-w-0 flex-1 items-center gap-1.5 text-[13px] sm:hidden">
          <Link
            to="/"
            aria-label="Home"
            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#F0F7FE] text-[#007BFF]"
          >
            <Home className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
          <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#94A3B8]" aria-hidden="true" />
          <Link
            to={`/categories/${categorySlug}`}
            className="truncate font-semibold text-[#0B2038] hover:text-[#007BFF]"
          >
            {categoryName}
          </Link>
        </div>

        {/* Compact rounded Back to Listing button */}
        <button
          type="button"
          onClick={handleBackToListing}
          className="inline-flex h-[34px] shrink-0 items-center gap-1.5 rounded-full border border-[#D6E8F5] bg-[#F4F9FE] px-3.5 text-[13px] font-semibold text-[#0B2038] transition-all duration-200 hover:border-[#7DD3FC] hover:bg-[#EAF5FF] hover:text-[#0056D6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007BFF] sm:h-[36px] sm:px-4"
        >
          <ArrowLeft className="h-3.5 w-3.5 text-[#007BFF]" aria-hidden="true" />
          <span>Back to Listing</span>
        </button>
      </div>
    </div>
  );
}
