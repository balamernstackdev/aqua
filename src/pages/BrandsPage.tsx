import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Search, X } from 'lucide-react';
import { BrandLoader } from '@/components/BrandLoader';
import { useCatalogue } from '@/context/CatalogueContext';
import { apiFetch } from '@/lib/api';
import { siteConfig } from '@/lib/config';
import { matchesProductQuery, matchesTokens } from '@/lib/search';
import type { BrandSummary, ProductCardItem } from '@/lib/types';
import { usePageMeta } from '@/lib/usePageMeta';
import { ProductCard } from '@/components/ProductCard';
import { BrandCard } from '@/components/BrandCard';
import { BrandLogo } from '@/components/BrandLogo';
import { DEFAULT_PAGE_SIZE, Pagination, paginateItems, useUrlPage } from '@/components/Pagination';
import { JsonLd } from '@/components/JsonLd';

export function BrandsPage() {
  usePageMeta('Catalogue Brands', 'Browse brands listed in the Auro Water catalogue.', '/brands');
  const { brands, loading, error, reload } = useCatalogue();
  const [searchParams, setSearchParams] = useSearchParams();
  const [brandQuery, setBrandQuery] = useState(searchParams.get('q') || '');
  const [selectedLetter, setSelectedLetter] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<'alpha' | 'popular'>('alpha');
  const { rawPage, setPage } = useUrlPage();

  useEffect(() => {
    setBrandQuery(searchParams.get('q') || '');
  }, [searchParams]);

  const availableLetters = useMemo(() => {
    const set = new Set<string>();
    for (const b of brands) {
      const ch = b.name.trim().charAt(0).toUpperCase();
      if (ch) set.add(/[A-Z]/.test(ch) ? ch : '#');
    }
    return Array.from(set).sort();
  }, [brands]);

  const filteredBrands = useMemo(() => {
    let list = brands;
    if (brandQuery.trim()) {
      list = list.filter((b) =>
        matchesTokens(`${b.name} ${b.description || ''}`, brandQuery)
      );
    }
    if (selectedLetter !== 'ALL') {
      list = list.filter((b) => {
        const ch = b.name.trim().charAt(0).toUpperCase();
        const key = /[A-Z]/.test(ch) ? ch : '#';
        return key === selectedLetter;
      });
    }
    const copy = [...list];
    if (sortBy === 'popular') {
      copy.sort((a, b) => b.productCount - a.productCount || a.name.localeCompare(b.name));
    } else {
      copy.sort((a, b) => a.name.localeCompare(b.name));
    }
    return copy;
  }, [brands, brandQuery, selectedLetter, sortBy]);

  const {
    pageItems: visibleBrands,
    currentPage,
    totalPages,
    totalItems,
    rangeStart,
    rangeEnd,
  } = paginateItems(filteredBrands, rawPage, DEFAULT_PAGE_SIZE);

  function updateBrandListQuery(nextQ: string) {
    setBrandQuery(nextQ);
    const params = new URLSearchParams(searchParams);
    if (nextQ.trim()) {
      params.set('q', nextQ);
    } else {
      params.delete('q');
    }
    params.delete('page');
    setSearchParams(params, { replace: true });
  }

  function handleSelectLetter(letter: string) {
    setSelectedLetter(letter);
    setPage(1);
  }

  const brandsJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Auro Water Catalogue Brands',
    url: `${siteConfig.siteUrl}/brands`,
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: brands.length,
      itemListElement: brands.map((b, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: b.name,
        url: `${siteConfig.siteUrl}/brands/${b.slug}`,
      })),
    },
  };

  return (
    <>
      <JsonLd data={brandsJsonLd} />
      <section className="bg-white">
        <div className="mx-auto max-w-[1440px] px-3 pt-2 pb-1.5 sm:px-6 sm:pb-2 lg:px-8">
          <nav aria-label="Breadcrumb" className="mb-2 hidden text-xs text-slate-500 md:block">
            <Link to="/" className="hover:text-[#0369A1]">
              Home
            </Link>
            <span className="mx-2">/</span>
            <span className="font-medium text-slate-900">Brands</span>
          </nav>
          <div className="flex items-baseline justify-between gap-2">
            <h1 className="font-display text-lg font-bold tracking-tight text-slate-800 sm:text-3xl sm:text-slate-950">
              Catalogue Brands
            </h1>
            <span className="rounded-full bg-[#E0F2FE] px-2.5 py-0.5 text-xs font-bold text-[#0369A1] sm:hidden">
              {totalItems} brands
            </span>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-3 pt-2 pb-10 sm:px-6 sm:pt-3 lg:px-8">
        {loading ? (
          <BrandLoader label="Loading brands..." />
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
        ) : (
          <>
            <div className="mb-4 space-y-2.5 rounded-2xl border border-slate-200 bg-white p-3 shadow-[0_1px_3px_rgba(15,23,42,0.04)] sm:mb-5 sm:space-y-3 sm:p-4">
              <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs text-slate-500 sm:text-sm sm:text-slate-600">
                    {totalItems === 0 ? (
                      <>Showing <strong className="text-slate-800">0</strong> brands</>
                    ) : (
                      <>
                        Showing <strong className="text-slate-800">{rangeStart}–{rangeEnd}</strong> of{' '}
                        <strong className="text-slate-800">{totalItems}</strong> brands
                      </>
                    )}
                  </p>

                  <select
                    aria-label="Sort brands"
                    value={sortBy}
                    onChange={(e) => {
                      setSortBy(e.target.value as 'alpha' | 'popular');
                      setPage(1);
                    }}
                    className="rounded-xl border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 focus:border-[#0369A1] focus:outline-none lg:hidden"
                  >
                    <option value="alpha">Sort: A–Z</option>
                    <option value="popular">Sort: Popular</option>
                  </select>
                </div>

                <div className="flex items-center gap-2.5">
                  <div className="relative w-full lg:w-64">
                    <Search
                      className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                      aria-hidden="true"
                    />
                    <input
                      type="text"
                      aria-label="Search brands"
                      value={brandQuery}
                      onChange={(e) => updateBrandListQuery(e.target.value)}
                      placeholder="Search brands..."
                      className="w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-8 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#0369A1] focus:outline-none focus:ring-2 focus:ring-[#0369A1]/20"
                    />
                    {brandQuery && (
                      <button
                        type="button"
                        onClick={() => updateBrandListQuery('')}
                        aria-label="Clear brand search"
                        className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                      >
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>

                  <select
                    aria-label="Sort brands"
                    value={sortBy}
                    onChange={(e) => {
                      setSortBy(e.target.value as 'alpha' | 'popular');
                      setPage(1);
                    }}
                    className="hidden rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 focus:border-[#0369A1] focus:outline-none lg:block"
                  >
                    <option value="alpha">Sort: A to Z</option>
                    <option value="popular">Sort: Most Products</option>
                  </select>
                </div>
              </div>

              {availableLetters.length > 0 && (
                <div className="no-scrollbar -mx-1 flex items-center gap-1.5 overflow-x-auto border-t border-slate-100 px-1 pt-2.5 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pt-3">
                  <button
                    type="button"
                    onClick={() => handleSelectLetter('ALL')}
                    className={`shrink-0 rounded-lg px-2.5 py-1 text-xs font-bold transition ${selectedLetter === 'ALL'
                      ? 'bg-[#0369A1] text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
                      }`}
                  >
                    All
                  </button>
                  {availableLetters.map((letter) => (
                    <button
                      key={letter}
                      type="button"
                      onClick={() => handleSelectLetter(letter)}
                      className={`min-w-[28px] shrink-0 rounded-lg px-2 py-1 text-xs font-bold transition ${selectedLetter === letter
                        ? 'bg-[#0369A1] text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
                        }`}
                    >
                      {letter}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {filteredBrands.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center text-sm text-slate-600">
                <p>No matching brands found.</p>
                <button
                  type="button"
                  onClick={() => {
                    updateBrandListQuery('');
                    setSelectedLetter('ALL');
                  }}
                  className="mt-3 rounded-lg bg-[#0369A1] px-4 py-2 text-xs font-semibold text-white hover:bg-[#075985]"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
                  {visibleBrands.map((brand) => (
                    <BrandCard key={brand.slug} brand={brand} variant="card" />
                  ))}
                </div>
                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  totalItems={totalItems}
                  rangeStart={rangeStart}
                  rangeEnd={rangeEnd}
                  onPageChange={(p) => setPage(p)}
                  itemLabel="brands"
                />
              </>
            )}
          </>
        )}
      </section>
    </>
  );
}

type BrandDetailData = BrandSummary & { products: ProductCardItem[] };

export function BrandDetailPage() {
  const { slug = '' } = useParams();
  const { brands, products, loading: catalogueLoading } = useCatalogue();
  const [fetchedBrand, setFetchedBrand] = useState<BrandDetailData | null>(null);
  const [fetchDone, setFetchDone] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();
  const [localQuery, setLocalQuery] = useState(searchParams.get('q') || '');
  const { rawPage, setPage } = useUrlPage();

  useEffect(() => {
    setLocalQuery(searchParams.get('q') || '');
  }, [searchParams]);

  const contextBrandData = useMemo<BrandDetailData | null>(() => {
    if (!slug || brands.length === 0) return null;
    const matched = brands.find((b) => b.slug === slug);
    if (!matched) return null;
    if (catalogueLoading && products.length === 0) return null;
    const brandProducts = products.filter((p) => p.brand.slug === slug);
    if (matched.productCount > 0 && brandProducts.length === 0) return null;
    return {
      ...matched,
      products: brandProducts,
    };
  }, [slug, brands, products, catalogueLoading]);

  useEffect(() => {
    if (contextBrandData) {
      setFetchedBrand(null);
      setFetchDone(true);
      return;
    }

    let cancelled = false;
    setFetchedBrand(null);
    setFetchDone(false);
    apiFetch(`/api/brands/${encodeURIComponent(slug)}`)
      .then((res) => (res.ok ? (res.json() as Promise<BrandDetailData>) : null))
      .then((data) => {
        if (!cancelled) setFetchedBrand(data);
      })
      .catch(() => {
        if (!cancelled) setFetchedBrand(null);
      })
      .finally(() => {
        if (!cancelled) setFetchDone(true);
      });

    return () => {
      cancelled = true;
    };
  }, [slug, contextBrandData]);

  const brand = contextBrandData ?? fetchedBrand;
  const loading = !brand && !fetchDone;

  usePageMeta(
    brand ? `${brand.name} — Water Treatment Products` : 'Brand Details',
    brand?.description || 'Explore products by brand at Auro Water.',
    brand ? `/brands/${brand.slug}` : undefined
  );

  const filteredBrandProducts = useMemo(() => {
    const items = brand?.products ?? [];
    if (!localQuery.trim()) return items;
    return items.filter((p) => matchesProductQuery(p, localQuery));
  }, [brand?.products, localQuery]);

  if (loading) {
    return (
      <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-8">
        <BrandLoader label="Loading brand products..." />
      </div>
    );
  }

  if (!brand) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="font-display text-3xl font-bold text-slate-950">Brand Not Found</h1>
        <Link
          to="/brands"
          className="mt-5 inline-flex rounded-lg bg-[#0369A1] px-5 py-2.5 text-sm font-semibold text-white"
        >
          View All Brands
        </Link>
      </div>
    );
  }

  const brandJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        name: `${brand.name} Water Treatment Products`,
        description: brand.description || `Explore ${brand.name} products on Auro Water.`,
        url: `${siteConfig.siteUrl}/brands/${brand.slug}`,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${siteConfig.siteUrl}/` },
          { '@type': 'ListItem', position: 2, name: 'Brands', item: `${siteConfig.siteUrl}/brands` },
          { '@type': 'ListItem', position: 3, name: brand.name, item: `${siteConfig.siteUrl}/brands/${brand.slug}` },
        ],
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
  } = paginateItems(filteredBrandProducts, rawPage, DEFAULT_PAGE_SIZE);

  function updateBrandProductQuery(nextQ: string) {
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
      <JsonLd data={brandJsonLd} />
      <section className="bg-white">
        <div className="mx-auto max-w-[1440px] px-3 pt-2 pb-2 sm:px-6 lg:px-8">
          <div className="mb-2 flex items-center justify-between gap-2">
            <nav aria-label="Breadcrumb" className="hidden text-xs text-slate-500 md:block">
              <Link to="/" className="hover:text-[#0369A1]">
                Home
              </Link>
              <span className="mx-2">/</span>
              <Link to="/brands" className="hover:text-[#0369A1]">
                Brands
              </Link>
              <span className="mx-2">/</span>
              <span className="font-medium text-slate-900">{brand.name}</span>
            </nav>
            <Link
              to="/brands"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-[#172338] transition-colors hover:border-[#0369A1] hover:text-[#0369A1]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Back to Brands</span>
            </Link>
          </div>
          <div className="flex items-center gap-3">
            <BrandLogo
              slug={brand.slug}
              name={brand.name}
              logoUrl={brand.logoUrl}
              logoAlt={brand.logoAlt}
              size="md"
            />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h1 className="font-display text-lg font-bold tracking-tight text-slate-800 sm:text-3xl sm:text-slate-950">
                  {brand.name}
                </h1>
                <span className="rounded-full bg-[#E0F2FE] px-2.5 py-0.5 text-xs font-bold text-[#0369A1] md:hidden">
                  {totalItems} {totalItems === 1 ? 'product' : 'products'}
                </span>
              </div>
              {brand.description && (
                <p className="mt-1 max-w-3xl text-xs leading-relaxed text-slate-500 sm:text-sm sm:text-slate-600">
                  {brand.description}
                </p>
              )}
            </div>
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
              to={`/products?brand=${brand.slug}`}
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
              aria-label={`Search ${brand.name} products`}
              value={localQuery}
              onChange={(e) => updateBrandProductQuery(e.target.value)}
              placeholder={`Search ${brand.name} products...`}
              className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-8 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#0369A1] focus:outline-none focus:ring-2 focus:ring-[#0369A1]/20"
            />
            {localQuery && (
              <button
                type="button"
                onClick={() => updateBrandProductQuery('')}
                aria-label="Clear brand product search"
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
                ? `No ${brand.name} products match "${localQuery.trim()}".`
                : 'No products are currently listed under this brand.'}
            </p>
            {localQuery.trim() && (
              <button
                type="button"
                onClick={() => updateBrandProductQuery('')}
                className="mt-3 rounded-lg bg-[#0369A1] px-4 py-2 text-xs font-semibold text-white hover:bg-[#075985]"
              >
                Clear Search
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 items-stretch gap-[6px] min-[360px]:gap-2 min-[431px]:gap-2.5 md:grid-cols-3 md:gap-3 lg:grid-cols-4 lg:gap-4 xl:gap-5">
              {visibleProducts.map((product, idx) => (
                <ProductCard key={product.slug} product={product} index={idx} />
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
            About {brand.name} in the Auro Water Catalogue
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Auro Water lists {brand.products.length} verified product models under{' '}
            <strong>{brand.name}</strong>. Select any item above to view technical specifications,
            available configurations, Cash on Delivery (COD) checkout, or request sizing guidance.
          </p>
        </section>
      </section>
    </>
  );
}
