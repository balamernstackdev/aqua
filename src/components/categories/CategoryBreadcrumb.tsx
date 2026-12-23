import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';

interface CategoryBreadcrumbProps {
  categoryName: string;
}

export function CategoryBreadcrumb({ categoryName }: CategoryBreadcrumbProps) {
  return (
    <nav
      aria-label="Breadcrumb"
      className="mb-2 flex flex-wrap items-center gap-1.5 text-[12px] font-medium text-[#475569] sm:text-[13px]"
    >
      <Link
        to="/"
        className="inline-flex items-center gap-1 text-[#0056D6] transition-colors hover:text-[#007BFF]"
      >
        <Home className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>Home</span>
      </Link>
      <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
      <Link to="/categories" className="text-[#475569] transition-colors hover:text-[#0056D6]">
        Categories
      </Link>
      <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
      <span className="font-semibold text-[#0B2038]">{categoryName}</span>
    </nav>
  );
}
