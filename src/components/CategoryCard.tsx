import React, { memo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import type { CategorySummary } from '@/lib/types';
import { Tilt3DCard } from './Tilt3DCard';

interface CategoryCardProps {
  category: CategorySummary;
  headingAs?: 'h2' | 'h3';
}

export const CategoryCard = memo(function CategoryCard({
  category,
  headingAs = 'h3',
}: CategoryCardProps) {
  const Heading = headingAs;

  return (
    <Tilt3DCard maxTilt={5} scaleOnHover={1.018} glareOpacity={0.18} className="rounded-xl sm:rounded-2xl">
      <Link
        to={`/categories/${category.slug}`}
        aria-label={`Browse ${category.name}`}
        className="group relative flex h-full flex-col overflow-hidden rounded-xl border border-[#DCE8F5] bg-white shadow-[0_6px_22px_-12px_rgba(15,23,42,0.14)] transition-all duration-300 hover:-translate-y-1 hover:border-[#0066CC]/50 hover:shadow-[0_18px_36px_-14px_rgba(3,105,161,0.28)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1] focus-visible:ring-offset-2 sm:rounded-2xl"
      >
        <div className="relative aspect-[16/11] w-full overflow-hidden bg-[#E6ECF2] sm:aspect-[4/3]">
          <img
            src={category.imageUrl || '/images/cat-domestic.webp'}
            alt={category.imageAlt || category.name}
            loading="lazy"
            className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.06]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0F172A]/15 via-transparent to-transparent"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-0 h-[3px] w-0 bg-gradient-to-r from-[#0369A1] via-[#0EA5E9] to-[#009B1C] transition-all duration-300 group-hover:w-full"
          />
        </div>

        <div className="flex flex-1 items-center justify-between gap-2 bg-gradient-to-b from-white to-[#F7FBFF] px-3 py-2.5 sm:gap-2.5 sm:px-4 sm:py-3.5">
          <Heading className="font-display text-xs font-bold leading-snug tracking-tight text-[#0F172A] transition-colors group-hover:text-[#0369A1] sm:text-[15px]">
            {category.name}
          </Heading>
          <span
            aria-hidden="true"
            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#E0F2FE] text-[#0369A1] transition-all duration-300 group-hover:translate-x-0.5 group-hover:bg-[#0369A1] group-hover:text-white sm:h-8 sm:w-8"
          >
            <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          </span>
        </div>
      </Link>
    </Tilt3DCard>
  );
});
