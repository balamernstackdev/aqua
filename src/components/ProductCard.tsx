import React, { memo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import type { ProductCardItem } from '@/lib/types';
import { useCatalogue } from '@/context/CatalogueContext';
import { getAvailabilityLabel } from '@/lib/config';
import { AddToCartButton } from './AddToCartButton';
import { WishlistButton } from './WishlistButton';
import { Tilt3DCard } from './Tilt3DCard';

interface ProductCardProps {
  product: ProductCardItem;
}

export const ProductCard = memo(function ProductCard({ product }: ProductCardProps) {
  const { prefetchProductDetail } = useCatalogue();
  const availability = getAvailabilityLabel(product.availabilityStatus);

  const badgeStyles: Record<typeof availability.tone, string> = {
    green: 'bg-[#ECFDF0] text-[#007B16] border-[#009B1C]/20',
    blue: 'bg-[#E0F2FE] text-[#075985] border-[#0369A1]/20',
    amber: 'bg-amber-50 text-amber-800 border-amber-200',
    grey: 'bg-slate-100 text-slate-600 border-slate-200',
  };

  return (
    <Tilt3DCard maxTilt={5.5} scaleOnHover={1.018} glareOpacity={0.2}>
      <article
        onMouseEnter={() => prefetchProductDetail(product.slug)}
        onFocus={() => prefetchProductDetail(product.slug)}
        className="group flex h-full flex-col overflow-hidden rounded-xl border border-slate-200/90 bg-white transition-colors duration-200 hover:border-[#0369A1]/40"
      >
      <Link
        to={`/products/${product.slug}`}
        className="relative flex h-32 w-full items-center justify-center overflow-hidden border-b border-slate-100 bg-white p-2 sm:h-44 sm:p-2.5"
      >
        <img
          src={product.primaryImage?.url || '/images/cat-domestic.webp'}
          alt={product.primaryImage?.alt || product.name}
          loading="lazy"
          className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.03]"
        />
        <div className="absolute left-2 top-2 flex flex-wrap gap-1 sm:left-2.5 sm:top-2.5 sm:gap-1.5">
          {product.isSample && (
            <span className="rounded-md bg-slate-900/80 px-1.5 py-0.5 text-[9px] font-medium text-white backdrop-blur-sm sm:text-[10px]">
              Sample
            </span>
          )}
          {(product.variantCount ?? 0) > 0 && (
            <span className="rounded-md bg-[#E0F2FE]/95 px-1.5 py-0.5 text-[9px] font-semibold text-[#0369A1] backdrop-blur-sm sm:text-[10px]">
              {product.variantCount} Variants
            </span>
          )}
        </div>
        <div className="absolute right-2 top-2 z-10 sm:right-2.5 sm:top-2.5">
          <WishlistButton
            variant="icon"
            product={{
              slug: product.slug,
              name: product.name,
              sku: product.sku,
              categoryName: product.category.name,
              brandName: product.brand.name,
              imageUrl: product.primaryImage?.url || '/images/cat-domestic.webp',
              imageAlt: product.primaryImage?.alt || product.name,
              unitPrice: product.unitPrice ?? null,
            }}
          />
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-2.5 sm:p-3.5">
        <div className="mb-1 flex items-center justify-between gap-1 text-[10px] sm:mb-1.5 sm:text-[11px]">
          <Link
            to={`/categories/${product.category.slug}`}
            className="min-w-0 truncate font-semibold text-[#0369A1] hover:underline"
          >
            {product.category.name}
          </Link>
          <span
            className={`inline-flex shrink-0 items-center rounded-full border px-1.5 py-0.5 text-[9px] font-medium sm:px-2 sm:text-[10px] ${badgeStyles[availability.tone]}`}
          >
            {availability.label}
          </span>
        </div>

        <h3 className="line-clamp-2 font-display text-xs font-semibold leading-snug text-slate-700 group-hover:text-[#0369A1] sm:text-sm sm:font-bold sm:text-slate-900">
          <Link to={`/products/${product.slug}`}>{product.name}</Link>
        </h3>

        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10px] text-slate-500 sm:text-[11px] sm:text-[#8B8B8B]">
          <span className="truncate">
            Brand:{' '}
            <Link to={`/brands/${product.brand.slug}`} className="font-medium text-slate-600 hover:text-[#0369A1] sm:text-slate-700">
              {product.brand.name}
            </Link>
          </span>
          {product.modelNumber && <span className="hidden sm:inline">Model: {product.modelNumber}</span>}
        </div>

        {product.shortDescription && (
          <p className="mt-1.5 hidden line-clamp-2 text-xs leading-relaxed text-slate-600 sm:block">
            {product.shortDescription}
          </p>
        )}

        {(product.unitPrice != null || product.minVariantPrice != null) && (
          <p className="mt-1.5 font-display text-sm font-bold text-[#334155] sm:mt-2 sm:text-base sm:text-[#172338]">
            {product.unitPrice != null
              ? `₹${product.unitPrice.toLocaleString('en-IN')}`
              : `From ₹${product.minVariantPrice!.toLocaleString('en-IN')}`}{' '}
            <span className="hidden text-[11px] font-normal text-[#8B8B8B] sm:inline">(Incl. GST)</span>
          </p>
        )}

        <div className="mt-auto flex flex-col gap-1.5 border-t border-slate-100 pt-2 text-xs sm:flex-row sm:items-center sm:justify-between sm:gap-2 sm:pt-2.5">
          <Link
            to={`/products/${product.slug}`}
            className="hidden items-center gap-1 font-semibold text-[#0369A1] transition-colors hover:text-[#075985] sm:inline-flex"
          >
            <span>Details</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </Link>
          <div className="w-full sm:w-auto">
            <AddToCartButton
              variant="compact"
              product={{
                slug: product.slug,
                name: product.name,
                sku: product.sku,
                categoryName: product.category.name,
                brandName: product.brand.name,
                imageUrl: product.primaryImage?.url || '/images/cat-domestic.webp',
                imageAlt: product.primaryImage?.alt || product.name,
                unitPrice: product.unitPrice ?? product.minVariantPrice ?? null,
              }}
            />
          </div>
        </div>
      </div>
      </article>
    </Tilt3DCard>
  );
});
