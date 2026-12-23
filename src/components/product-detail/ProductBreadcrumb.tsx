import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ChevronRight, Home } from 'lucide-react';

interface ProductBreadcrumbProps {
  categoryName: string;
  categorySlug: string;
  productName: string;
}

export function ProductBreadcrumb({
  categoryName,
  categorySlug,
  productName,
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
    <div className="pdp-fade-up mx-auto max-w-[1440px] px-4 pt-3 md:px-5 lg:px-6 xl:px-8">
      <div
        className="flex min-h-[44px] flex-wrap items-center justify-between gap-2 rounded-[12px] border border-[#D6E8F5] px-4 py-1.5 shadow-[0_4px_14px_-12px_rgba(0,86,214,0.18)] sm:min-h-[46px]"
        style={{
          background:
            'linear-gradient(90deg, #FFFFFF 0%, #F5FAFF 58%, #EAF7FF 100%)',
        }}
      >
        {/* Desktop & Tablet Breadcrumb Trail */}
        <nav
          aria-label="Breadcrumb"
          className="pdp-meta hidden min-w-0 flex-1 flex-wrap items-center gap-1.5 text-[#64748B] md:flex"
        >
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded font-medium text-[#0B2038] transition-colors hover:text-[#007BFF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007BFF]"
          >
            <Home className="h-3.5 w-3.5 text-[#007BFF]" strokeWidth={2} aria-hidden="true" />
            <span>Home</span>
          </Link>
          <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#94A3B8]" aria-hidden="true" />
          <Link
            to="/products"
            className="rounded font-medium text-[#334155] transition-colors hover:text-[#007BFF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007BFF]"
          >
            Products
          </Link>
          <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#94A3B8]" aria-hidden="true" />
          <Link
            to={`/categories/${categorySlug}`}
            className="rounded font-medium text-[#334155] transition-colors hover:text-[#007BFF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007BFF]"
          >
            {categoryName}
          </Link>
          <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#94A3B8]" aria-hidden="true" />
          <span aria-current="page" className="truncate font-semibold text-[#0B2038]">
            {productName}
          </span>
        </nav>

        {/* Mobile compact category link */}
        <div className="pdp-meta flex min-w-0 flex-1 items-center gap-1.5 md:hidden">
          <Link
            to="/"
            aria-label="Home"
            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-[8px] bg-[#EAF7FF] text-[#007BFF]"
          >
            <Home className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
          <ChevronRight className="h-3 w-3 shrink-0 text-[#94A3B8]" aria-hidden="true" />
          <Link
            to={`/categories/${categorySlug}`}
            className="truncate font-semibold text-[#0056D6] hover:underline"
          >
            {categoryName}
          </Link>
        </div>

        {/* Back to Listing button (34–36px height) */}
        <button
          type="button"
          onClick={handleBackToListing}
          className="inline-flex h-[34px] shrink-0 items-center gap-1.5 rounded-[10px] border border-[#D6E8F5] bg-white px-3 text-[13px] font-semibold text-[#0B2038] shadow-[0_2px_6px_-4px_rgba(11,32,56,0.16)] transition-all duration-200 hover:border-[#007BFF] hover:bg-[#EAF7FF]/70 hover:text-[#0056D6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007BFF] sm:h-[36px] sm:px-3.5"
        >
          <ArrowLeft className="h-3.5 w-3.5 text-[#007BFF]" aria-hidden="true" />
          <span>Back to Listing</span>
        </button>
      </div>
    </div>
  );
}
