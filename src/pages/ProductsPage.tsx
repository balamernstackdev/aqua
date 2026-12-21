import React, { useDeferredValue, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Filter,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { BrandLoader } from '@/components/BrandLoader';
import { useCatalogue } from '@/context/CatalogueContext';
import { siteConfig } from '@/lib/config';
import { matchesProductQuery } from '@/lib/search';
import { usePageMeta } from '@/lib/usePageMeta';
import { ProductCard } from '@/components/ProductCard';
import {
  DEFAULT_PAGE_SIZE,
  Pagination,
  paginateItems,
  parsePageParam,
} from '@/components/Pagination';
import { JsonLd } from '@/components/JsonLd';

const PAGE_SIZE = DEFAULT_PAGE_SIZE;

export function ProductsPage() {
  usePageMeta(
    'All Water Treatment Products & Spares',
    'Search and filter Auro Water products by category, brand, capacity, and application.',
    '/products'
  );

  const { categories, brands, products, loading, error, reload } = useCatalogue();
  const [searchParams, setSearchParams] = useSearchParams();
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [selectedCategories, setSelectedCategories] = useState<string[]>(() => {
    const c = searchParams.get('category');
    return c ? c.split(',').filter(Boolean) : [];
  });
  const [selectedBrands, setSelectedBrands] = useState<string[]>(() => {
    const b = searchParams.get('brand');
    return b ? b.split(',').filter(Boolean) : [];
  });
  const [sort, setSort] = useState<string>(searchParams.get('sort') || 'featured');
  const rawPage = parsePageParam(searchParams.get('page'));

  useEffect(() => {
    const qParam = searchParams.get('q') || '';
    const cParam = searchParams.get('category');
    const bParam = searchParams.get('brand');
    const sortParam = searchParams.get('sort') || 'featured';

    setQuery(qParam);
    setSelectedCategories(cParam ? cParam.split(',').filter(Boolean) : []);
    setSelectedBrands(bParam ? bParam.split(',').filter(Boolean) : []);
    setSort(sortParam);
  }, [searchParams]);

  function scrollToResultsTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function syncUrl(
    next: {
      q?: string;
      cats?: string[];
      brands?: string[];
      srt?: string;
    },
    shouldScrollTop = false
  ) {
    const params = new URLSearchParams();
    const qVal = next.q !== undefined ? next.q : query;
    const cVal = next.cats !== undefined ? next.cats : selectedCategories;
    const bVal = next.brands !== undefined ? next.brands : selectedBrands;
    const sortVal = next.srt !== undefined ? next.srt : sort;

    if (qVal.trim()) params.set('q', qVal.trim());
    if (cVal.length) params.set('category', cVal.join(','));
    if (bVal.length) params.set('brand', bVal.join(','));
    if (sortVal && sortVal !== 'featured') params.set('sort', sortVal);

    setSearchParams(params, { replace: true });
    if (shouldScrollTop) {
      scrollToResultsTop();
    }
  }

  function handlePageChange(nextPage: number) {
    const params = new URLSearchParams(searchParams);
    if (nextPage <= 1) {
      params.delete('page');
    } else {
      params.set('page', String(nextPage));
    }
    setSearchParams(params);
    scrollToResultsTop();
  }

  function toggleCategory(slug: string) {
    const next = selectedCategories.includes(slug)
      ? selectedCategories.filter((s) => s !== slug)
      : [...selectedCategories, slug];
    setSelectedCategories(next);
    syncUrl({ cats: next }, true);
  }

  function toggleBrand(slug: string) {
    const next = selectedBrands.includes(slug)
      ? selectedBrands.filter((s) => s !== slug)
      : [...selectedBrands, slug];
    setSelectedBrands(next);
    syncUrl({ brands: next }, true);
  }

  function resetAll() {
    setQuery('');
    setSelectedCategories([]);
    setSelectedBrands([]);
    setSort('featured');
    setSearchParams({}, { replace: true });
    scrollToResultsTop();
  }

  const deferredQuery = useDeferredValue(query);

  const filteredProducts = useMemo(() => {
    const list = products.filter((p) => {
      if (selectedCategories.length > 0 && !selectedCategories.includes(p.category.slug)) {
        return false;
      }
      if (selectedBrands.length > 0 && !selectedBrands.includes(p.brand.slug)) {
        return false;
      }
      if (deferredQuery.trim() && !matchesProductQuery(p, deferredQuery)) {
        return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sort === 'name_asc') return a.name.localeCompare(b.name);
      if (sort === 'name_desc') return b.name.localeCompare(a.name);
      if (sort === 'newest') return b.id - a.id;
      if (a.isFeatured !== b.isFeatured) return a.isFeatured ? -1 : 1;
      return a.name.localeCompare(b.name);
    });
  }, [products, deferredQuery, selectedCategories, selectedBrands, sort]);

  const {
    pageItems: visibleProducts,
    currentPage,
    totalPages,
    totalItems,
    rangeStart,
    rangeEnd,
  } = useMemo(
    () => paginateItems(filteredProducts, rawPage, PAGE_SIZE),
    [filteredProducts, rawPage]
  );
  const activeFilterCount =
    selectedCategories.length +
    selectedBrands.length +
    (query.trim() ? 1 : 0);

  const selectedCategoryTitle = useMemo(() => {
    if (selectedCategories.length === 1) {
      const found = categories.find((c) => c.slug === selectedCategories[0]);
      return found?.name || 'Filtered Category';
    }
    if (selectedCategories.length > 1) {
      return `Selected Categories (${selectedCategories.length})`;
    }
    if (selectedBrands.length === 1) {
      const foundBrand = brands.find((b) => b.slug === selectedBrands[0]);
      return foundBrand ? `${foundBrand.name} Products` : 'Filtered Brand';
    }
    return 'All Water Treatment Products';
  }, [selectedCategories, selectedBrands, categories, brands]);

  const FilterPanel = (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-slate-200 pb-3">
        <div className="flex items-center gap-2 font-display text-sm font-bold text-slate-900">
          <Filter className="h-4 w-4 text-[#0369A1]" />
          <span>Filters</span>
          {activeFilterCount > 0 && (
            <span className="rounded-full bg-[#0369A1] px-2 py-0.5 text-[11px] font-bold text-white">
              {activeFilterCount}
            </span>
          )}
        </div>
        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={resetAll}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#0369A1] hover:underline"
          >
            <RotateCcw className="h-3 w-3" />
            Clear all
          </button>
        )}
      </div>

      {/* Categories */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Categories</h3>
        <div className="mt-2.5 space-y-2">
          {categories.map((cat) => (
            <label
              key={cat.slug}
              className="flex cursor-pointer items-center justify-between gap-2 text-sm text-slate-700 hover:text-slate-950"
            >
              <span className="flex items-center gap-2.5">
                <input
                  type="checkbox"
                  checked={selectedCategories.includes(cat.slug)}
                  onChange={() => toggleCategory(cat.slug)}
                  className="h-4 w-4 rounded border-slate-300 text-[#0369A1] focus:ring-[#0369A1]"
                />
                <span className="leading-snug">{cat.name}</span>
              </span>
              <span className="text-xs text-[#8B8B8B]">({cat.productCount})</span>
            </label>
          ))}
        </div>
      </div>

      {/* Brands */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Brands</h3>
        <div className="mt-2.5 space-y-2">
          {brands.map((brand) => (
            <label
              key={brand.slug}
              className="flex cursor-pointer items-center justify-between gap-2 text-sm text-slate-700 hover:text-slate-950"
            >
              <span className="flex items-center gap-2.5">
                <input
                  type="checkbox"
                  checked={selectedBrands.includes(brand.slug)}
                  onChange={() => toggleBrand(brand.slug)}
                  className="h-4 w-4 rounded border-slate-300 text-[#0369A1] focus:ring-[#0369A1]"
                />
                <span className="leading-snug">{brand.name}</span>
              </span>
              <span className="text-xs text-[#8B8B8B]">({brand.productCount})</span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );

  const collectionJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Auro Water Product Catalogue',
    description: 'Search and filter domestic RO purifiers, commercial and industrial RO plants, water softeners, UF systems, dispensers, and filtration spares.',
    url: `${siteConfig.siteUrl}/products`,
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: totalItems,
      itemListElement: visibleProducts.map((p, idx) => ({
        '@type': 'ListItem',
        position: rangeStart + idx,
        name: p.name,
        url: `${siteConfig.siteUrl}/products/${p.slug}`,
      })),
    },
  };

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${siteConfig.siteUrl}/` },
      { '@type': 'ListItem', position: 2, name: 'Products', item: `${siteConfig.siteUrl}/products` },
    ],
  };

  return (
    <>
      <JsonLd data={collectionJsonLd} />
      <JsonLd data={breadcrumbJsonLd} />
      <section className="bg-white">
        <div className="mx-auto max-w-[1440px] px-3 pt-2 pb-2 sm:px-6 lg:px-8">
          <div className="mb-2 flex items-center justify-between gap-2">
            <nav aria-label="Breadcrumb" className="hidden text-xs text-slate-500 md:block">
              <Link to="/" className="hover:text-[#0369A1]">
                Home
              </Link>
              <span className="mx-2">/</span>
              <span className="font-medium text-slate-900">Products</span>
            </nav>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-[#172338] transition-colors hover:border-[#0369A1] hover:text-[#0369A1]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Back to Home</span>
            </Link>
          </div>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h1 className="font-display text-lg font-bold tracking-tight text-slate-800 sm:text-3xl sm:text-slate-950">
              {selectedCategoryTitle}
            </h1>
            <span className="rounded-full bg-[#E0F2FE] px-2.5 py-0.5 text-xs font-bold text-[#0369A1]">
              {totalItems} {totalItems === 1 ? 'product' : 'products'}
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500 sm:text-sm sm:text-slate-600">
            Filter all {products.length} water treatment systems and spares by category, brand, and
            capacity.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-3 pt-3 pb-8 sm:px-6 lg:px-8">
        <div className="grid items-start gap-8 lg:grid-cols-12">
          {/* Desktop Left Filter Sidebar */}
          <aside className="hidden lg:sticky lg:top-44 lg:col-span-3 lg:block">
            <div className="max-h-[calc(100vh-12rem)] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              {FilterPanel}
            </div>
          </aside>

          {/* Right: Search, Sort, Active Chips, and Product Grid */}
          <div className="min-w-0 space-y-5 lg:col-span-9">
            {/* Search & Sort Bar */}
            <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-slate-50/80 p-3 sm:p-3.5 md:flex-row md:items-center">
              <div className="relative flex-1">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  aria-label="Search products"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    syncUrl({ q: e.target.value });
                  }}
                  placeholder="Search products, model, SKU, LPH capacity, or spare part..."
                  className={`w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0369A1] focus:outline-none focus:ring-2 focus:ring-[#0369A1]/20 ${query ? 'pr-9' : 'pr-4'
                    }`}
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery('');
                      syncUrl({ q: '' });
                    }}
                    aria-label="Clear search query"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2 md:flex md:flex-nowrap md:items-center">
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(true)}
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 hover:border-[#0369A1] sm:text-slate-800 lg:hidden"
                >
                  <SlidersHorizontal className="h-4 w-4 text-[#0369A1]" />
                  <span>Filter</span>
                  {activeFilterCount > 0 && (
                    <span className="rounded-full bg-[#0369A1] px-1.5 text-xs text-white">
                      {activeFilterCount}
                    </span>
                  )}
                </button>

                <select
                  aria-label="Sort products"
                  value={sort}
                  onChange={(e) => {
                    setSort(e.target.value);
                    syncUrl({ srt: e.target.value });
                  }}
                  className="min-h-[44px] min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 focus:border-[#0369A1] focus:outline-none sm:text-slate-800 md:flex-none"
                >
                  <option value="featured">Sort: Featured</option>
                  <option value="name_asc">Name: A to Z</option>
                  <option value="name_desc">Name: Z to A</option>
                  <option value="newest">Newest Added</option>
                </select>
              </div>
            </div>

            {/* Active Filter Chips + Count */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
              <span>
                {totalItems === 0 ? (
                  <>
                    Showing <strong className="text-slate-900">0</strong> of{' '}
                    <strong className="text-slate-900">0</strong> matching products
                  </>
                ) : (
                  <>
                    Showing <strong className="text-slate-900">{rangeStart}–{rangeEnd}</strong> of{' '}
                    <strong className="text-slate-900">{totalItems}</strong> matching products
                  </>
                )}
              </span>

              {activeFilterCount > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  {query.trim() && (
                    <button
                      type="button"
                      onClick={() => {
                        setQuery('');
                        syncUrl({ q: '' });
                      }}
                      className="inline-flex items-center gap-1 rounded-full bg-slate-200/80 px-2.5 py-1 font-semibold text-slate-800 hover:bg-slate-300/80"
                    >
                      <span>Search: &ldquo;{query.trim()}&rdquo;</span>
                      <X className="h-3 w-3" />
                    </button>
                  )}
                  {selectedCategories.map((slug) => {
                    const cat = categories.find((c) => c.slug === slug);
                    return (
                      <button
                        key={slug}
                        type="button"
                        onClick={() => toggleCategory(slug)}
                        className="inline-flex items-center gap-1 rounded-full bg-[#E0F2FE] px-2.5 py-1 font-semibold text-[#0369A1]"
                      >
                        <span>{cat?.name || slug}</span>
                        <X className="h-3 w-3" />
                      </button>
                    );
                  })}
                  {selectedBrands.map((slug) => {
                    const brand = brands.find((b) => b.slug === slug);
                    return (
                      <button
                        key={slug}
                        type="button"
                        onClick={() => toggleBrand(slug)}
                        className="inline-flex items-center gap-1 rounded-full bg-[#ECFDF0] px-2.5 py-1 font-semibold text-[#007B16]"
                      >
                        <span>{brand?.name || slug}</span>
                        <X className="h-3 w-3" />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Product Grid */}
            {loading ? (
              <BrandLoader label="Loading products..." />
            ) : error ? (
              <div className="rounded-2xl border border-orange-200 bg-orange-50 px-6 py-14 text-center text-sm text-slate-700">
                <p className="font-semibold">{error}</p>
                <button
                  type="button"
                  onClick={() => void reload()}
                  className="mt-4 rounded-lg bg-[#0369A1] px-5 py-2.5 text-sm font-semibold text-white"
                >
                  Retry
                </button>
              </div>
            ) : visibleProducts.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">
                <p className="font-display text-lg font-bold text-slate-900">
                  No products match these filters
                </p>
                <p className="mt-1.5 text-sm text-slate-600">
                  Try clearing one or more filters or broadening your search query.
                </p>
                <button
                  type="button"
                  onClick={resetAll}
                  className="mt-4 rounded-lg bg-[#0369A1] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#075985]"
                >
                  Reset All Filters
                </button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-2.5 sm:gap-5 xl:grid-cols-3">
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
                  onPageChange={handlePageChange}
                  itemLabel="matching products"
                />
              </>
            )}
          </div>
        </div>
      </section>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="relative ml-auto flex h-full w-full max-w-xs flex-col overflow-y-auto bg-white p-5 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <span className="font-display text-base font-bold text-slate-900">
                Filter Products
              </span>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
                aria-label="Close filters"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {FilterPanel}
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(false)}
              className="mt-6 w-full rounded-lg bg-[#0369A1] py-2.5 text-sm font-semibold text-white"
            >
              Show {filteredProducts.length} Products
            </button>
          </div>
        </div>
      )}
    </>
  );
}
