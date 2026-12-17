import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowRight, Loader2, Search, X } from 'lucide-react';
import { useCatalogue } from '@/context/CatalogueContext';
import { apiFetch } from '@/lib/api';
import { siteConfig } from '@/lib/config';
import { matchesProductQuery } from '@/lib/search';
import type { CategorySummary, ProductCardItem } from '@/lib/types';
import { usePageMeta } from '@/lib/usePageMeta';
import { ProductCard } from '@/components/ProductCard';
import { DEFAULT_PAGE_SIZE, Pagination, paginateItems, useUrlPage } from '@/components/Pagination';
import { JsonLd } from '@/components/JsonLd';

export function CategoriesPage() {
  usePageMeta(
    'Product Categories',
    'Browse Auro Water product categories across domestic RO, purifiers, industrial plants, softeners, UF systems, and spares.',
    '/categories'
  );

  const { categories, loading, error, reload } = useCatalogue();
  const { rawPage, setPage } = useUrlPage();
  const {
    pageItems: visibleCategories,
    currentPage,
    totalPages,
    totalItems,
    rangeStart,
    rangeEnd,
  } = paginateItems(categories, rawPage, DEFAULT_PAGE_SIZE);

  const categoriesJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Water Treatment Product Categories',
    url: `${siteConfig.siteUrl}/categories`,
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: categories.length,
      itemListElement: categories.map((c, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: c.name,
        url: `${siteConfig.siteUrl}/categories/${c.slug}`,
      })),
    },
  };

  return (
    <>
      <JsonLd data={categoriesJsonLd} />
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

      <section className="mx-auto max-w-[1440px] px-4 pt-3 pb-12 sm:px-6 lg:px-8">
        {loading ? (
          <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-white py-16 text-sm text-slate-600">
            <Loader2 className="mr-2 h-5 w-5 animate-spin text-[#0061FE]" aria-hidden="true" />
            Loading categories from database...
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-orange-200 bg-orange-50 p-6 text-center text-sm text-slate-700">
            <p>{error}</p>
            <button
              type="button"
              onClick={() => void reload()}
              className="mt-3 rounded-lg bg-[#0061FE] px-4 py-2 text-xs font-semibold text-white"
            >
              Retry
            </button>
          </div>
        ) : (
          <>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {visibleCategories.map((cat) => (
                <Link
                  key={cat.slug}
                  to={`/categories/${cat.slug}`}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition-all hover:-translate-y-0.5 hover:border-[#0061FE]/40 hover:shadow-card"
                >
                  <div className="relative flex h-44 w-full items-center justify-center overflow-hidden border-b border-slate-100 bg-white p-3">
                    <img
                      src={cat.imageUrl || '/images/cat-domestic.jpg'}
                      alt={cat.imageAlt}
                      className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                    <span className="absolute bottom-3 right-3 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-slate-800 shadow-sm">
                      {cat.productCount} {cat.productCount === 1 ? 'product' : 'products'}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <h2 className="font-display text-lg font-bold text-slate-900 group-hover:text-[#0061FE]">
                      {cat.name}
                    </h2>
                    {cat.shortDescription && (
                      <p className="mt-2 text-sm leading-relaxed text-slate-600">
                        {cat.shortDescription}
                      </p>
                    )}
                    <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-sm font-semibold text-[#0061FE]">
                      Browse {cat.name} <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              totalItems={totalItems}
              rangeStart={rangeStart}
              rangeEnd={rangeEnd}
              onPageChange={(p) => setPage(p)}
              itemLabel="categories"
            />
          </>
        )}
      </section>
    </>
  );
}

type CategoryDetailData = CategorySummary & { products: ProductCardItem[] };

export function CategoryDetailPage() {
  const { slug = '' } = useParams();
  const [category, setCategory] = useState<CategoryDetailData | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchParams, setSearchParams] = useSearchParams();
  const [localQuery, setLocalQuery] = useState(searchParams.get('q') || '');
  const { rawPage, setPage } = useUrlPage();

  useEffect(() => {
    setLocalQuery(searchParams.get('q') || '');
  }, [searchParams]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    apiFetch(`/api/categories/${encodeURIComponent(slug)}`, { cache: 'no-store' })
      .then((res) => (res.ok ? (res.json() as Promise<CategoryDetailData>) : null))
      .then((data) => {
        if (!cancelled) setCategory(data);
      })
      .catch(() => {
        if (!cancelled) setCategory(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [slug]);

  usePageMeta(
    category ? `${category.name} — Water Treatment Products` : 'Category Details',
    category?.shortDescription || 'Browse water treatment products at Auro Water.',
    category ? `/categories/${category.slug}` : undefined
  );

  const filteredCategoryProducts = useMemo(() => {
    const items = category?.products ?? [];
    if (!localQuery.trim()) return items;
    return items.filter((p) => matchesProductQuery(p, localQuery));
  }, [category?.products, localQuery]);

  if (loading) {
    return (
      <div className="mx-auto flex max-w-[1440px] items-center justify-center px-4 py-24 text-sm text-slate-600">
        <Loader2 className="mr-2 h-5 w-5 animate-spin text-[#0061FE]" aria-hidden="true" />
        Loading category products from Neon database...
      </div>
    );
  }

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

  const categoryFaqs = [
    {
      question: `What products are included in ${category.name}?`,
      answer:
        category.description ||
        category.shortDescription ||
        `${category.name} includes ${category.products.length} water treatment products and configurations listed on Auro Water.`,
    },
    {
      question: `How can I select the right ${category.name} unit?`,
      answer: `Compare LPH capacity, model specifications, and variant options on each product page, or submit a product guidance enquiry with your raw water TDS and daily consumption.`,
    },
  ];

  const categoryDetailJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        name: category.name,
        description: category.description || category.shortDescription || category.name,
        url: `${siteConfig.siteUrl}/categories/${category.slug}`,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${siteConfig.siteUrl}/` },
          { '@type': 'ListItem', position: 2, name: 'Categories', item: `${siteConfig.siteUrl}/categories` },
          { '@type': 'ListItem', position: 3, name: category.name, item: `${siteConfig.siteUrl}/categories/${category.slug}` },
        ],
      },
      {
        '@type': 'FAQPage',
        mainEntity: categoryFaqs.map((f) => ({
          '@type': 'Question',
          name: f.question,
          acceptedAnswer: { '@type': 'Answer', text: f.answer },
        })),
      },
    ],
  };

  const {
    pageItems: visibleProducts,
    currentPage,
    totalPages,
    totalItems,
    rangeStart,
    rangeEnd,
  } = paginateItems(filteredCategoryProducts, rawPage, DEFAULT_PAGE_SIZE);

  function updateCategoryQuery(nextQ: string) {
    setLocalQuery(nextQ);
    const params = new URLSearchParams(searchParams);
    if (nextQ.trim()) {
      params.set('q', nextQ);
    } else {
      params.delete('q');
    }
    params.delete('page');
    setSearchParams(params, { replace: true });
  }

  return (
    <>
      <JsonLd data={categoryDetailJsonLd} />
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

      <section className="mx-auto max-w-[1440px] px-4 pt-3 pb-10 sm:px-6 lg:px-8">
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-slate-600">
            {totalItems === 0 ? (
              <>
                Showing <strong className="text-slate-900">0</strong> products in {category.name}.
              </>
            ) : (
              <>
                Showing <strong className="text-slate-900">{rangeStart}–{rangeEnd}</strong> of{' '}
                <strong className="text-slate-900">{totalItems}</strong> products in {category.name}.
              </>
            )}
          </p>

          <div className="relative w-full sm:max-w-xs">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="text"
              aria-label={`Search in ${category.name}`}
              value={localQuery}
              onChange={(e) => updateCategoryQuery(e.target.value)}
              placeholder={`Search in ${category.name}...`}
              className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-8 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0061FE] focus:outline-none focus:ring-2 focus:ring-[#0061FE]/20"
            />
            {localQuery && (
              <button
                type="button"
                onClick={() => updateCategoryQuery('')}
                aria-label="Clear category search"
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
        {visibleProducts.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center text-sm text-slate-600">
            <p>
              {localQuery.trim()
                ? `No products in ${category.name} match "${localQuery.trim()}".`
                : 'No products are currently listed in this category.'}
            </p>
            {localQuery.trim() && (
              <button
                type="button"
                onClick={() => updateCategoryQuery('')}
                className="mt-3 rounded-lg bg-[#0061FE] px-4 py-2 text-xs font-semibold text-white hover:bg-[#004AC4]"
              >
                Clear Search
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {visibleProducts.map((product) => (
                <ProductCard key={product.slug} product={product} />
              ))}
            </div>
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              totalItems={totalItems}
              rangeStart={rangeStart}
              rangeEnd={rangeEnd}
              onPageChange={(p) => setPage(p)}
              itemLabel="products"
            />
          </>
        )}

        <section className="mt-10 rounded-2xl border border-slate-200 bg-slate-50/70 p-6">
          <h2 className="font-display text-lg font-bold text-slate-950">
            {category.name} — Quick Buying Answers
          </h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {categoryFaqs.map((faq) => (
              <div key={faq.question} className="rounded-xl border border-slate-200 bg-white p-4">
                <h3 className="font-display text-sm font-bold text-slate-900">{faq.question}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{faq.answer}</p>
              </div>
            ))}
          </div>
        </section>
      </section>
    </>
  );
}
