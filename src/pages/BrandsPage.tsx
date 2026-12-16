import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { catalogueStore, getBrandBySlugLocal } from '@/lib/catalogueData';
import { usePageMeta } from '@/lib/usePageMeta';
import { ProductCard } from '@/components/ProductCard';
import { BrandLogo } from '@/components/BrandLogo';

export function BrandsPage() {
  usePageMeta('Catalogue Brands', 'Browse brands listed in the Auro Water catalogue.', '/brands');

  return (
    <>
      <section className="border-b border-slate-200 bg-slate-50/70">
        <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="mb-3 text-xs text-slate-500">
            <Link to="/" className="hover:text-[#0061FE]">
              Home
            </Link>
            <span className="mx-2">/</span>
            <span className="font-medium text-slate-900">Brands</span>
          </nav>
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
            Catalogue Brands
          </h1>
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {catalogueStore.brands.map((brand) => (
            <Link
              key={brand.slug}
              to={`/brands/${brand.slug}`}
              className="group flex flex-col rounded-2xl border border-slate-200 bg-white p-6 transition-all hover:-translate-y-0.5 hover:border-[#0061FE]/40 hover:shadow-card"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3.5 min-w-0">
                  <BrandLogo
                    slug={brand.slug}
                    name={brand.name}
                    logoUrl={brand.logoUrl}
                    logoAlt={brand.logoAlt}
                    size="md"
                  />
                  <div className="min-w-0">
                    <h2 className="truncate font-display text-base font-bold text-slate-900 group-hover:text-[#0061FE]">
                      {brand.name}
                    </h2>
                    <span className="mt-0.5 inline-block rounded-full bg-[#EEF4FF] px-2 py-0.5 text-[11px] font-semibold text-[#0061FE]">
                      {brand.productCount} items
                    </span>
                  </div>
                </div>
              </div>
              {brand.description && (
                <p className="mt-3.5 text-sm leading-relaxed text-slate-600">{brand.description}</p>
              )}
              <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-sm font-semibold text-[#0061FE]">
                View products <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}

export function BrandDetailPage() {
  const { slug = '' } = useParams();
  const brand = getBrandBySlugLocal(slug);

  usePageMeta(
    brand ? `${brand.name} — Water Treatment Products` : 'Brand Not Found',
    brand?.description || 'Explore products by brand at Auro Water.',
    brand ? `/brands/${brand.slug}` : undefined
  );

  if (!brand) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="font-display text-3xl font-bold text-slate-950">Brand Not Found</h1>
        <Link
          to="/brands"
          className="mt-5 inline-flex rounded-lg bg-[#0061FE] px-5 py-2.5 text-sm font-semibold text-white"
        >
          View All Brands
        </Link>
      </div>
    );
  }

  return (
    <>
      <section className="border-b border-slate-200 bg-slate-50/70">
        <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="mb-3 text-xs text-slate-500">
            <Link to="/" className="hover:text-[#0061FE]">
              Home
            </Link>
            <span className="mx-2">/</span>
            <Link to="/brands" className="hover:text-[#0061FE]">
              Brands
            </Link>
            <span className="mx-2">/</span>
            <span className="font-medium text-slate-900">{brand.name}</span>
          </nav>
          <div className="flex items-center gap-4">
            <BrandLogo
              slug={brand.slug}
              name={brand.name}
              logoUrl={brand.logoUrl}
              logoAlt={brand.logoAlt}
              size="lg"
            />
            <div>
              <h1 className="font-display text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
                {brand.name}
              </h1>
              {brand.description && (
                <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-slate-600 sm:text-base">
                  {brand.description}
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {brand.products.map((product) => (
            <ProductCard key={product.slug} product={product} />
          ))}
        </div>
      </section>
    </>
  );
}
