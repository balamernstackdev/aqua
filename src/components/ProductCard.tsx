import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import type { ProductCardItem } from '@/lib/types';
import { getAvailabilityLabel } from '@/lib/config';
import { AddToCartButton } from './AddToCartButton';
import { WishlistButton } from './WishlistButton';

interface ProductCardProps {
  product: ProductCardItem;
}

export function ProductCard({ product }: ProductCardProps) {
  const availability = getAvailabilityLabel(product.availabilityStatus);

  const badgeStyles: Record<typeof availability.tone, string> = {
    green: 'bg-[#ECFDF0] text-[#007B16] border-[#009B1C]/20',
    blue: 'bg-[#EEF4FF] text-[#004AC4] border-[#0061FE]/20',
    amber: 'bg-amber-50 text-amber-800 border-amber-200',
    grey: 'bg-slate-100 text-slate-600 border-slate-200',
  };

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-slate-200/90 bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0061FE]/40 hover:shadow-card">
      <Link
        to={`/products/${product.slug}`}
        className="relative flex h-44 w-full items-center justify-center overflow-hidden border-b border-slate-100 bg-white p-2.5"
      >
        <img
          src={product.primaryImage?.url || '/images/cat-domestic.jpg'}
          alt={product.primaryImage?.alt || product.name}
          loading="lazy"
          className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.03]"
        />
        <div className="absolute left-2.5 top-2.5 flex flex-wrap gap-1.5">
          {product.isSample && (
            <span className="rounded-md bg-slate-900/80 px-1.5 py-0.5 text-[10px] font-medium text-white backdrop-blur-sm">
              Sample Record
            </span>
          )}
          {(product.variantCount ?? 0) > 0 && (
            <span className="rounded-md bg-[#EEF4FF]/95 px-1.5 py-0.5 text-[10px] font-semibold text-[#0061FE] backdrop-blur-sm">
              {product.variantCount} Variants
            </span>
          )}
        </div>
        <div className="absolute right-2.5 top-2.5 z-10">
          <WishlistButton
            variant="icon"
            product={{
              slug: product.slug,
              name: product.name,
              sku: product.sku,
              categoryName: product.category.name,
              brandName: product.brand.name,
              imageUrl: product.primaryImage?.url || '/images/cat-domestic.jpg',
              imageAlt: product.primaryImage?.alt || product.name,
              unitPrice: product.unitPrice ?? null,
            }}
          />
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-3.5">
        <div className="mb-1.5 flex flex-wrap items-center justify-between gap-1.5 text-[11px]">
          <Link
            to={`/categories/${product.category.slug}`}
            className="font-semibold text-[#0061FE] hover:underline"
          >
            {product.category.name}
          </Link>
          <span
            className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-medium ${badgeStyles[availability.tone]}`}
          >
            {availability.label}
          </span>
        </div>

        <h3 className="line-clamp-2 font-display text-sm font-bold leading-snug text-slate-900 group-hover:text-[#0061FE]">
          <Link to={`/products/${product.slug}`}>{product.name}</Link>
        </h3>

        <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px] text-[#8B8B8B]">
          <span>
            Brand:{' '}
            <Link to={`/brands/${product.brand.slug}`} className="font-medium text-slate-700 hover:text-[#0061FE]">
              {product.brand.name}
            </Link>
          </span>
          {product.modelNumber && <span>Model: {product.modelNumber}</span>}
        </div>

        {product.shortDescription && (
          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600">
            {product.shortDescription}
          </p>
        )}

        {(product.unitPrice != null || product.minVariantPrice != null) && (
          <p className="mt-2 font-display text-base font-bold text-[#172338]">
            {product.unitPrice != null
              ? `₹${product.unitPrice.toLocaleString('en-IN')}`
              : `From ₹${product.minVariantPrice!.toLocaleString('en-IN')}`}{' '}
            <span className="text-[11px] font-normal text-[#8B8B8B]">(Incl. GST)</span>
          </p>
        )}

        <div className="mt-auto flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5 text-xs">
          <Link
            to={`/products/${product.slug}`}
            className="inline-flex items-center gap-1 font-semibold text-[#0061FE] transition-colors hover:text-[#004AC4]"
          >
            <span>Details</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </Link>
          <div className="flex items-center gap-1.5">
            <AddToCartButton
              variant="compact"
              product={{
                slug: product.slug,
                name: product.name,
                sku: product.sku,
                categoryName: product.category.name,
                brandName: product.brand.name,
                imageUrl: product.primaryImage?.url || '/images/cat-domestic.jpg',
                imageAlt: product.primaryImage?.alt || product.name,
                unitPrice: product.unitPrice ?? product.minVariantPrice ?? null,
              }}
            />
          </div>
        </div>
      </div>
    </article>
  );
}
