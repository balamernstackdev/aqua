import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { catalogueStore, getCategoryBySlugLocal } from '@/lib/catalogueData';
import { usePageMeta } from '@/lib/usePageMeta';
import { ProductCard } from '@/components/ProductCard';

export function CategoriesPage() {
  usePageMeta(
    'Product Categories',
    'Browse Auro Water product categories across domestic RO, purifiers, industrial plants, softeners, UF systems, and spares.',
    '/categories'
  );

  return (
    <>
      <section className="bg-white">
        <div className="mx-auto max-w-[1440px] px-4 pt-5 pb-2 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="mb-2 text-xs text-slate-500">
            <Link to="/" className="hover:text-[#0061FE]">
              Home
            </Link>
            <span className="mx-2">/</span>
            <span className="font-medium text-slate-900">Categories</span>
          </nav>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
            Water Treatment Product Categories
          </h1>
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-4 pt-3 pb-8 sm:px-6 lg:px-8">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {catalogueStore.categories.map((cat) => (
            <Link
              key={cat.slug}
              to={`/categories/${cat.slug}`}
              className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition-all hover:-translate-y-0.5 hover:border-[#0061FE]/40 hover:shadow-card"
            >
              <div className="relative flex h-40 w-full items-center justify-center overflow-hidden border-b border-slate-100 bg-white p-2">
                <img
                  src={cat.imageUrl || '/images/cat-domestic.jpg'}
                  alt={cat.imageAlt}
                  className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.03]"
                />
                <span className="absolute bottom-2.5 right-2.5 rounded-full bg-white/95 px-2.5 py-0.5 text-xs font-semibold text-slate-800 shadow-sm">
                  {cat.productCount} {cat.productCount === 1 ? 'product' : 'products'}
                </span>
              </div>
              <div className="flex flex-1 flex-col p-4">
                <h2 className="font-display text-base font-bold text-slate-900 group-hover:text-[#0061FE]">
                  {cat.name}
                </h2>
                {cat.shortDescription && (
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                    {cat.shortDescription}
                  </p>
                )}
                <span className="mt-auto inline-flex items-center gap-1.5 pt-3 text-xs font-semibold text-[#0061FE]">
                  Browse {cat.name} <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}

export function CategoryDetailPage() {
  const { slug = '' } = useParams();
  const category = getCategoryBySlugLocal(slug);

  usePageMeta(
    category ? `${category.name} — Water Treatment Products` : 'Category Not Found',
    category?.shortDescription || 'Browse water treatment products at Auro Water.',
    category ? `/categories/${category.slug}` : undefined
  );

  if (!category) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="font-display text-3xl font-bold text-slate-950">Category Not Found</h1>
        <Link
          to="/categories"
          className="mt-5 inline-flex rounded-lg bg-[#0061FE] px-5 py-2.5 text-sm font-semibold text-white"
        >
          View All Categories
        </Link>
      </div>
    );
  }

  return (
    <>
      <section className="bg-white">
        <div className="mx-auto max-w-[1440px] px-4 pt-5 pb-2 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="mb-2 text-xs text-slate-500">
            <Link to="/" className="hover:text-[#0061FE]">
              Home
            </Link>
            <span className="mx-2">/</span>
            <Link to="/categories" className="hover:text-[#0061FE]">
              Categories
            </Link>
            <span className="mx-2">/</span>
            <span className="font-medium text-slate-900">{category.name}</span>
          </nav>

          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-3xl">
              <h1 className="font-display text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
                {category.name}
              </h1>
              {(category.description || category.shortDescription) && (
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  {category.description || category.shortDescription}
                </p>
              )}
            </div>
            <Link
              to={`/products?category=${category.slug}`}
              className="inline-flex shrink-0 items-center justify-center rounded-lg bg-[#0061FE] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#004AC4]"
            >
              Filter This Category
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-4 pt-3 pb-8 sm:px-6 lg:px-8">
        <p className="mb-4 text-sm text-slate-600">
          Showing <strong className="text-slate-900">{category.products.length}</strong> products in{' '}
          {category.name}.
        </p>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {category.products.map((product) => (
            <ProductCard key={product.slug} product={product} />
          ))}
        </div>
      </section>
    </>
  );
}
