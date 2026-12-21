import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Search, X } from 'lucide-react';
import { BrandLoader } from '@/components/BrandLoader';
import { useCatalogue } from '@/context/CatalogueContext';
import { apiFetch } from '@/lib/api';
import { siteConfig } from '@/lib/config';
import { matchesProductQuery } from '@/lib/search';
import type { CategorySummary, ProductCardItem } from '@/lib/types';
import { usePageMeta } from '@/lib/usePageMeta';
import { ProductCard } from '@/components/ProductCard';
import { CategoryCard } from '@/components/CategoryCard';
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
        <div className="mx-auto max-w-[1440px] px-4 pt-2 pb-2 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="mb-2 hidden text-xs text-slate-500 md:block">
            <Link to="/" className="hover:text-[#0369A1]">
              Home
            </Link>
            <span className="mx-2">/</span>
            <span className="font-medium text-slate-900">Categories</span>
          </nav>
          <h1 className="font-display text-lg font-bold tracking-tight text-slate-800 sm:text-3xl sm:text-slate-950">
            Water Treatment Product Categories
          </h1>
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-4 pt-3 pb-12 sm:px-6 lg:px-8">
        {loading ? (
          <BrandLoader label="Loading categories..." />
        ) : error ? (
          <div className="rounded-2xl border border-orange-200 bg-orange-50 p-6 text-center text-sm text-slate-700">
            <p>{error}</p>
            <button
              type="button"
              onClick={() => void reload()}
              className="mt-3 rounded-lg bg-[#0369A1] px-4 py-2 text-xs font-semibold text-white"
            >
              Retry
            </button>
          </div>
        ) : visibleCategories.length === 0 ? (
          <div className="rounded-2xl border border-[#DCE8F5] bg-[#F7FBFF] p-8 text-center text-sm text-slate-600">
            No product categories are currently available.
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-5">
              {visibleCategories.map((cat) => (
                <CategoryCard key={cat.slug} category={cat} headingAs="h2" />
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
  const { categories, products, loading: catalogueLoading } = useCatalogue();
  const [fetchedCategory, setFetchedCategory] = useState<CategoryDetailData | null>(null);
  const [fetchDone, setFetchDone] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();
  const [localQuery, setLocalQuery] = useState(searchParams.get('q') || '');
  const { rawPage, setPage } = useUrlPage();

  useEffect(() => {
    setLocalQuery(searchParams.get('q') || '');
  }, [searchParams]);

  const contextCategoryData = useMemo<CategoryDetailData | null>(() => {
    if (!slug || categories.length === 0) return null;
    const matched = categories.find((c) => c.slug === slug);
    if (!matched) return null;
    if (catalogueLoading && products.length === 0) return null;
    const catProducts = products.filter((p) => p.category.slug === slug);
    if (matched.productCount > 0 && catProducts.length === 0) return null;
    return {
      ...matched,
      products: catProducts,
    };
  }, [slug, categories, products, catalogueLoading]);

  useEffect(() => {
    if (contextCategoryData) {
      setFetchedCategory(null);
      setFetchDone(true);
      return;
    }

    let cancelled = false;
    setFetchedCategory(null);
    setFetchDone(false);
    apiFetch(`/api/categories/${encodeURIComponent(slug)}`)
      .then((res) => (res.ok ? (res.json() as Promise<CategoryDetailData>) : null))
      .then((data) => {
        if (!cancelled) setFetchedCategory(data);
      })
      .catch(() => {
        if (!cancelled) setFetchedCategory(null);
      })
      .finally(() => {
        if (!cancelled) setFetchDone(true);
      });

    return () => {
      cancelled = true;
    };
  }, [slug, contextCategoryData]);

  const category = contextCategoryData ?? fetchedCategory;
  const loading = !category && !fetchDone;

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
      <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-8">
        <BrandLoader label="Loading category products..." />
      </div>
    );
  }

  if (!category) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="font-display text-3xl font-bold text-slate-950">Category Not Found</h1>
        <Link
          to="/categories"
          className="mt-5 inline-flex rounded-lg bg-[#0369A1] px-5 py-2.5 text-sm font-semibold text-white"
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
        <div className="mx-auto max-w-[1440px] px-3 pt-2 pb-2 sm:px-6 lg:px-8">
          <div className="mb-2 flex items-center justify-between gap-2">
            <nav aria-label="Breadcrumb" className="hidden text-xs text-slate-500 md:block">
              <Link to="/" className="hover:text-[#0369A1]">
                Home
              </Link>
              <span className="mx-2">/</span>
              <Link to="/categories" className="hover:text-[#0369A1]">
                Categories
              </Link>
              <span className="mx-2">/</span>
              <span className="font-medium text-slate-900">{category.name}</span>
            </nav>
            <Link
              to="/categories"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-[#172338] transition-colors hover:border-[#0369A1] hover:text-[#0369A1]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Back to Categories</span>
            </Link>
          </div>

          <div className="flex flex-col justify-between gap-3 md:flex-row md:items-end">
            <div className="max-w-3xl">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h1 className="font-display text-lg font-bold tracking-tight text-slate-800 sm:text-3xl sm:text-slate-950">
                  {category.name}
                </h1>
                <span className="rounded-full bg-[#E0F2FE] px-2.5 py-0.5 text-xs font-bold text-[#0369A1] md:hidden">
                  {totalItems} {totalItems === 1 ? 'product' : 'products'}
                </span>
              </div>
              {(category.description || category.shortDescription) && (
                <p className="mt-1 text-xs leading-relaxed text-slate-500 sm:mt-1.5 sm:text-sm sm:text-slate-600">
                  {category.description || category.shortDescription}
                </p>
              )}
            </div>
            <Link
              to={`/products?category=${category.slug}`}
              className="hidden shrink-0 items-center justify-center rounded-lg bg-[#0369A1] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#075985] md:inline-flex"
            >
              Filter This Category
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-3 pt-2 pb-10 sm:px-6 sm:pt-3 lg:px-8">
        <div className="mb-4 flex flex-col gap-2.5 rounded-xl border border-slate-200/80 bg-slate-50/70 p-2.5 sm:mb-5 sm:flex-row sm:items-center sm:justify-between sm:border-0 sm:bg-transparent sm:p-0">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs text-slate-600 sm:text-sm">
              {totalItems === 0 ? (
                <>
                  Showing <strong className="text-slate-800">0</strong> products
                </>
              ) : (
                <>
                  Showing <strong className="text-slate-800">{rangeStart}–{rangeEnd}</strong> of{' '}
                  <strong className="text-slate-800">{totalItems}</strong> products
                </>
              )}
            </p>
            <Link
              to={`/products?category=${category.slug}`}
              className="inline-flex shrink-0 items-center rounded-lg bg-[#0369A1] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#075985] md:hidden"
            >
              Filters
            </Link>
          </div>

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
              className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-8 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#0369A1] focus:outline-none focus:ring-2 focus:ring-[#0369A1]/20"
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
                className="mt-3 rounded-lg bg-[#0369A1] px-4 py-2 text-xs font-semibold text-white hover:bg-[#075985]"
              >
                Clear Search
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4">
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
