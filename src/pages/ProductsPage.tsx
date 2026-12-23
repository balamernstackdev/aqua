import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PackageSearch, RotateCcw } from 'lucide-react';
import { JsonLd } from '@/components/JsonLd';
import {
  DEFAULT_PAGE_SIZE,
  paginateItems,
  parsePageParam,
} from '@/components/Pagination';
import { ActiveFilterChips } from '@/components/products/ActiveFilterChips';
import { MobileFilterDrawer } from '@/components/products/MobileFilterDrawer';
import { ProductFilterSidebar } from '@/components/products/ProductFilterSidebar';
import { ProductGrid } from '@/components/products/ProductGrid';
import { ProductListingBanner } from '@/components/products/ProductListingBanner';
import { ProductPagination } from '@/components/products/ProductPagination';
import { ProductSearchToolbar } from '@/components/products/ProductSearchToolbar';
import { ProductSkeleton } from '@/components/products/ProductSkeleton';
import {
  CAPACITY_BUCKETS,
  getCatalogPriceBounds,
  getCapacityBucketId,
  matchesProductFilters,
  sortProducts,
  type AvailabilityFilterId,
  type CapacityBucketId,
  type ListingSortOption,
  type ListingViewMode,
  type ProductFilterCriteria,
} from '@/components/products/productListingUtils';
import { useCatalogue } from '@/context/CatalogueContext';
import { siteConfig } from '@/lib/config';
import { matchesProductQuery } from '@/lib/search';
import { usePageMeta } from '@/lib/usePageMeta';

const PAGE_SIZE = DEFAULT_PAGE_SIZE;
const VALID_CAPACITY_IDS = new Set<string>(CAPACITY_BUCKETS.map((b) => b.id));
const VALID_AVAILABILITY_IDS = new Set<string>(['in_stock', 'out_of_stock']);
const VALID_SORTS = new Set<string>([
  'featured',
  'price_asc',
  'price_desc',
  'name_asc',
  'name_desc',
  'newest',
]);

function parseListParam<T extends string>(
  raw: string | null,
  validator?: Set<string>
): T[] {
  if (!raw) return [];
  return raw
    .split(',')
    .map((s) => s.trim())
    .filter((s) => Boolean(s) && (!validator || validator.has(s))) as T[];
}

function parseOptionalPrice(raw: string | null): number | null {
  if (raw == null || raw.trim() === '') return null;
  const n = Number(raw);
  return Number.isFinite(n) && n >= 0 ? n : null;
}

export function ProductsPage() {
  usePageMeta(
    'All Water Treatment Products & Spares',
    'Search and filter Auro Water products by category, brand, capacity, price, and application.',
    '/products'
  );

  const { categories, brands, products, loading, error, reload } = useCatalogue();
  const [searchParams, setSearchParams] = useSearchParams();
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [isApplying, setIsApplying] = useState(false);
  const resultsTopRef = useRef<HTMLDivElement | null>(null);

  const [query, setQuery] = useState(() => searchParams.get('q') || '');
  const [debouncedQuery, setDebouncedQuery] = useState(() => searchParams.get('q') || '');
  const [selectedCategories, setSelectedCategories] = useState<string[]>(() =>
    parseListParam(searchParams.get('category'))
  );
  const [selectedBrands, setSelectedBrands] = useState<string[]>(() =>
    parseListParam(searchParams.get('brand'))
  );
  const [selectedCapacities, setSelectedCapacities] = useState<CapacityBucketId[]>(() =>
    parseListParam<CapacityBucketId>(searchParams.get('capacity'), VALID_CAPACITY_IDS)
  );
  const [selectedAvailability, setSelectedAvailability] = useState<AvailabilityFilterId[]>(() =>
    parseListParam<AvailabilityFilterId>(
      searchParams.get('availability'),
      VALID_AVAILABILITY_IDS
    )
  );
  const [featuredOnly, setFeaturedOnly] = useState<boolean>(
    () => searchParams.get('featured') === 'true'
  );
  const [sort, setSort] = useState<ListingSortOption>(() => {
    const s = searchParams.get('sort') || 'featured';
    return (VALID_SORTS.has(s) ? s : 'featured') as ListingSortOption;
  });
  const [viewMode, setViewMode] = useState<ListingViewMode>(() =>
    searchParams.get('view') === 'list' ? 'list' : 'grid'
  );

  const priceBounds = useMemo(() => getCatalogPriceBounds(products), [products]);
  const [priceMinParam, setPriceMinParam] = useState<number | null>(() =>
    parseOptionalPrice(searchParams.get('minPrice'))
  );
  const [priceMaxParam, setPriceMaxParam] = useState<number | null>(() =>
    parseOptionalPrice(searchParams.get('maxPrice'))
  );

  const rawPage = parsePageParam(searchParams.get('page'));

  // Sync local state whenever URL changes (including browser Back/Forward)
  useEffect(() => {
    const qParam = searchParams.get('q') || '';
    const cParam = parseListParam(searchParams.get('category'));
    const bParam = parseListParam(searchParams.get('brand'));
    const capParam = parseListParam<CapacityBucketId>(
      searchParams.get('capacity'),
      VALID_CAPACITY_IDS
    );
    const avParam = parseListParam<AvailabilityFilterId>(
      searchParams.get('availability'),
      VALID_AVAILABILITY_IDS
    );
    const fParam = searchParams.get('featured') === 'true';
    const rawSort = searchParams.get('sort') || 'featured';
    const sortParam = (VALID_SORTS.has(rawSort) ? rawSort : 'featured') as ListingSortOption;
    const viewParam: ListingViewMode = searchParams.get('view') === 'list' ? 'list' : 'grid';

    setQuery(qParam);
    setDebouncedQuery(qParam);
    setSelectedCategories(cParam);
    setSelectedBrands(bParam);
    setSelectedCapacities(capParam);
    setSelectedAvailability(avParam);
    setFeaturedOnly(fParam);
    setSort(sortParam);
    setViewMode(viewParam);
    setPriceMinParam(parseOptionalPrice(searchParams.get('minPrice')));
    setPriceMaxParam(parseOptionalPrice(searchParams.get('maxPrice')));
  }, [searchParams]);

  // Debounce search query updates to URL & filtering
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQuery(query);
      const urlQ = searchParams.get('q') || '';
      if (query.trim() !== urlQ.trim()) {
        syncUrl({ q: query }, false, true);
      }
    }, 200);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  function scrollToResultsTop() {
    if (resultsTopRef.current) {
      const top = resultsTopRef.current.getBoundingClientRect().top + window.scrollY - 120;
      window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function syncUrl(
    next: {
      q?: string;
      cats?: string[];
      brands?: string[];
      caps?: CapacityBucketId[];
      avail?: AvailabilityFilterId[];
      featured?: boolean;
      minPrice?: number | null;
      maxPrice?: number | null;
      srt?: ListingSortOption;
      view?: ListingViewMode;
      page?: number;
    },
    shouldScrollTop = false,
    replace = false
  ) {
    const params = new URLSearchParams();
    const qVal = next.q !== undefined ? next.q : query;
    const cVal = next.cats !== undefined ? next.cats : selectedCategories;
    const bVal = next.brands !== undefined ? next.brands : selectedBrands;
    const capVal = next.caps !== undefined ? next.caps : selectedCapacities;
    const avVal = next.avail !== undefined ? next.avail : selectedAvailability;
    const fVal = next.featured !== undefined ? next.featured : featuredOnly;
    const minP = next.minPrice !== undefined ? next.minPrice : priceMinParam;
    const maxP = next.maxPrice !== undefined ? next.maxPrice : priceMaxParam;
    const sortVal = next.srt !== undefined ? next.srt : sort;
    const viewVal = next.view !== undefined ? next.view : viewMode;
    const pageVal = next.page !== undefined ? next.page : 1;

    if (qVal.trim()) params.set('q', qVal.trim());
    if (cVal.length) params.set('category', cVal.join(','));
    if (bVal.length) params.set('brand', bVal.join(','));
    if (capVal.length) params.set('capacity', capVal.join(','));
    if (avVal.length) params.set('availability', avVal.join(','));
    if (fVal) params.set('featured', 'true');
    if (minP != null && minP > priceBounds.min) params.set('minPrice', String(minP));
    if (maxP != null && priceBounds.hasPrices && maxP < priceBounds.max) {
      params.set('maxPrice', String(maxP));
    }
    if (sortVal && sortVal !== 'featured') params.set('sort', sortVal);
    if (viewVal === 'list') params.set('view', 'list');
    if (pageVal > 1) params.set('page', String(pageVal));

    setSearchParams(params, { replace });
    if (shouldScrollTop) {
      scrollToResultsTop();
    }
  }

  function handlePageChange(nextPage: number) {
    syncUrl({ page: nextPage }, true, false);
  }

  function toggleCategory(slug: string) {
    const next = selectedCategories.includes(slug)
      ? selectedCategories.filter((s) => s !== slug)
      : [...selectedCategories, slug];
    setSelectedCategories(next);
    syncUrl({ cats: next, page: 1 }, false, true);
  }

  function toggleBrand(slug: string) {
    const next = selectedBrands.includes(slug)
      ? selectedBrands.filter((s) => s !== slug)
      : [...selectedBrands, slug];
    setSelectedBrands(next);
    syncUrl({ brands: next, page: 1 }, false, true);
  }

  function toggleCapacity(id: CapacityBucketId) {
    const next = selectedCapacities.includes(id)
      ? selectedCapacities.filter((s) => s !== id)
      : [...selectedCapacities, id];
    setSelectedCapacities(next);
    syncUrl({ caps: next, page: 1 }, false, true);
  }

  function toggleAvailability(id: AvailabilityFilterId) {
    const next = selectedAvailability.includes(id)
      ? selectedAvailability.filter((s) => s !== id)
      : [...selectedAvailability, id];
    setSelectedAvailability(next);
    syncUrl({ avail: next, page: 1 }, false, true);
  }

  function handlePriceChange(nextMin: number, nextMax: number) {
    const clampedMin = nextMin <= priceBounds.min ? null : nextMin;
    const clampedMax = nextMax >= priceBounds.max ? null : nextMax;
    setPriceMinParam(clampedMin);
    setPriceMaxParam(clampedMax);
    syncUrl({ minPrice: clampedMin, maxPrice: clampedMax, page: 1 }, false, true);
  }

  function clearPriceFilter() {
    setPriceMinParam(null);
    setPriceMaxParam(null);
    syncUrl({ minPrice: null, maxPrice: null, page: 1 }, false, true);
  }

  function handleApplyFeedback() {
    setIsApplying(true);
    scrollToResultsTop();
    window.setTimeout(() => setIsApplying(false), 260);
  }

  function resetAll() {
    setQuery('');
    setDebouncedQuery('');
    setSelectedCategories([]);
    setSelectedBrands([]);
    setSelectedCapacities([]);
    setSelectedAvailability([]);
    setFeaturedOnly(false);
    setPriceMinParam(null);
    setPriceMaxParam(null);
    setSort('featured');
    syncUrl(
      {
        q: '',
        cats: [],
        brands: [],
        caps: [],
        avail: [],
        featured: false,
        minPrice: null,
        maxPrice: null,
        srt: 'featured',
        view: viewMode,
        page: 1,
      },
      true,
      true
    );
  }

  const effectivePriceMin =
    priceMinParam != null ? Math.max(priceBounds.min, priceMinParam) : priceBounds.min;
  const effectivePriceMax =
    priceMaxParam != null && priceBounds.hasPrices
      ? Math.min(priceBounds.max, priceMaxParam)
      : priceBounds.max;

  const hasPriceFilter =
    priceBounds.hasPrices &&
    (effectivePriceMin > priceBounds.min || effectivePriceMax < priceBounds.max);

  const filterCriteria: ProductFilterCriteria = useMemo(
    () => ({
      query: debouncedQuery,
      categories: selectedCategories,
      brands: selectedBrands,
      capacities: selectedCapacities,
      availability: selectedAvailability,
      featuredOnly,
      priceMin: hasPriceFilter ? effectivePriceMin : null,
      priceMax: hasPriceFilter ? effectivePriceMax : null,
    }),
    [
      debouncedQuery,
      selectedCategories,
      selectedBrands,
      selectedCapacities,
      selectedAvailability,
      featuredOnly,
      hasPriceFilter,
      effectivePriceMin,
      effectivePriceMax,
    ]
  );

  // Filtered and sorted products
  const filteredProducts = useMemo(() => {
    const matched = products.filter((p) =>
      matchesProductFilters(p, filterCriteria, matchesProductQuery)
    );
    return sortProducts(matched, sort);
  }, [products, filterCriteria, sort]);

  // Dynamic facet counts (evaluated with every other active filter applied)
  const facetCounts = useMemo(() => {
    const categoryCounts: Record<string, number> = {};
    const brandCounts: Record<string, number> = {};
    const capacityCounts: Record<CapacityBucketId, number> = {
      up_to_25: 0,
      '26_100': 0,
      '101_500': 0,
      '501_1000': 0,
      above_1000: 0,
    };
    const availabilityCounts: Record<AvailabilityFilterId, number> = {
      in_stock: 0,
      out_of_stock: 0,
    };

    for (const p of products) {
      if (matchesProductFilters(p, { ...filterCriteria, categories: [] }, matchesProductQuery)) {
        categoryCounts[p.category.slug] = (categoryCounts[p.category.slug] || 0) + 1;
      }
      if (matchesProductFilters(p, { ...filterCriteria, brands: [] }, matchesProductQuery)) {
        brandCounts[p.brand.slug] = (brandCounts[p.brand.slug] || 0) + 1;
      }
      if (matchesProductFilters(p, { ...filterCriteria, capacities: [] }, matchesProductQuery)) {
        const capId = getCapacityBucketId(p);
        if (capId) capacityCounts[capId] += 1;
      }
      if (matchesProductFilters(p, { ...filterCriteria, availability: [] }, matchesProductQuery)) {
        if (p.availabilityStatus === 'in_stock') availabilityCounts.in_stock += 1;
        if (p.availabilityStatus === 'out_of_stock') availabilityCounts.out_of_stock += 1;
      }
    }

    return { categoryCounts, brandCounts, capacityCounts, availabilityCounts };
  }, [products, filterCriteria]);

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
    selectedCapacities.length +
    selectedAvailability.length +
    (featuredOnly ? 1 : 0) +
    (hasPriceFilter ? 1 : 0) +
    (query.trim() ? 1 : 0);

  const bannerTitle = useMemo(() => {
    if (featuredOnly && selectedCategories.length === 0 && selectedBrands.length === 0) {
      return 'Featured Water Treatment Products';
    }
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
  }, [featuredOnly, selectedCategories, selectedBrands, categories, brands]);

  const totalCatalogCount = products.length;

  const sharedSidebarProps = {
    categories,
    categoryCounts: facetCounts.categoryCounts,
    selectedCategories,
    onToggleCategory: toggleCategory,
    brands,
    brandCounts: facetCounts.brandCounts,
    selectedBrands,
    onToggleBrand: toggleBrand,
    capacityCounts: facetCounts.capacityCounts,
    selectedCapacities,
    onToggleCapacity: toggleCapacity,
    priceBounds,
    priceMin: effectivePriceMin,
    priceMax: effectivePriceMax,
    onPriceChange: handlePriceChange,
    availabilityCounts: facetCounts.availabilityCounts,
    selectedAvailability,
    onToggleAvailability: toggleAvailability,
    activeFilterCount,
    matchingCount: totalItems,
    isApplying,
    onClearAll: resetAll,
    onApply: handleApplyFeedback,
  };

  const collectionJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Auro Water Product Catalogue',
    description:
      'Search and filter domestic RO purifiers, commercial and industrial RO plants, water softeners, UF systems, dispensers, and filtration spares.',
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
    <div className="min-h-[60vh] bg-white">
      <JsonLd data={collectionJsonLd} />
      <JsonLd data={breadcrumbJsonLd} />

      {/* 1. Compact Premium Banner */}
      <ProductListingBanner
        title={bannerTitle}
        subtitle={`Filter all ${totalCatalogCount > 0 ? totalCatalogCount.toLocaleString('en-IN') + ' ' : ''}water treatment systems and spares by category, brand, and capacity.`}
        totalCatalogCount={totalCatalogCount}
        matchingCount={totalItems}
        hasActiveFilters={activeFilterCount > 0}
      />

      {/* 2. Two-Column Layout: Sticky Sidebar (~22%) + Content Area (~78%) */}
      <section
        ref={resultsTopRef}
        aria-label="Product catalogue"
        className="mx-auto max-w-[1440px] px-4 py-5 sm:px-6 sm:py-6 lg:px-8"
      >
        <div className="grid items-start gap-5 lg:grid-cols-[minmax(250px,22%)_minmax(0,1fr)] lg:gap-6">
          {/* Desktop Sticky Filter Sidebar */}
          <aside aria-label="Product filters" className="hidden lg:sticky lg:top-40 lg:block">
            <ProductFilterSidebar {...sharedSidebarProps} />
          </aside>

          {/* Right Content Area */}
          <div className="min-w-0 space-y-4">
            {/* Search, Sort & View Mode Toolbar */}
            <ProductSearchToolbar
              query={query}
              onQueryChange={(val) => setQuery(val)}
              onClearQuery={() => {
                setQuery('');
                setDebouncedQuery('');
                syncUrl({ q: '', page: 1 }, false, true);
              }}
              sort={sort}
              onSortChange={(nextSort) => {
                setSort(nextSort);
                syncUrl({ srt: nextSort, page: 1 }, false, true);
              }}
              viewMode={viewMode}
              onViewModeChange={(nextMode) => {
                setViewMode(nextMode);
                syncUrl({ view: nextMode, page: currentPage }, false, true);
              }}
              activeFilterCount={activeFilterCount}
              onOpenMobileFilters={() => setMobileFiltersOpen(true)}
            />

            {/* Results Count + Removable Active Filter Chips */}
            <ActiveFilterChips
              totalItems={totalItems}
              rangeStart={rangeStart}
              rangeEnd={rangeEnd}
              query={query}
              onClearQuery={() => {
                setQuery('');
                setDebouncedQuery('');
                syncUrl({ q: '', page: 1 }, false, true);
              }}
              featuredOnly={featuredOnly}
              onClearFeatured={() => {
                setFeaturedOnly(false);
                syncUrl({ featured: false, page: 1 }, false, true);
              }}
              categories={categories}
              selectedCategories={selectedCategories}
              onToggleCategory={toggleCategory}
              brands={brands}
              selectedBrands={selectedBrands}
              onToggleBrand={toggleBrand}
              selectedCapacities={selectedCapacities}
              onToggleCapacity={toggleCapacity}
              selectedAvailability={selectedAvailability}
              onToggleAvailability={toggleAvailability}
              hasPriceFilter={hasPriceFilter}
              priceMin={effectivePriceMin}
              priceMax={effectivePriceMax}
              onClearPrice={clearPriceFilter}
              onClearAll={resetAll}
            />

            {/* Product Grid / List View / Loading / Error / Empty */}
            {loading || isApplying ? (
              <ProductSkeleton viewMode={viewMode} count={viewMode === 'list' ? 6 : 12} />
            ) : error ? (
              <div className="rounded-2xl border border-orange-200 bg-white px-6 py-14 text-center text-sm text-slate-700 shadow-xs">
                <p className="font-semibold text-[#0B2038]">{error}</p>
                <button
                  type="button"
                  onClick={() => void reload()}
                  className="mt-4 rounded-full bg-gradient-to-r from-[#0056D6] to-[#007BFF] px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:opacity-95"
                >
                  Retry
                </button>
              </div>
            ) : visibleProducts.length === 0 ? (
              <div className="rounded-2xl border border-[#D6E8F5] bg-white px-6 py-16 text-center shadow-[0_8px_24px_-16px_rgba(11,32,56,0.12)]">
                <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EAF7FF] text-[#007BFF]">
                  <PackageSearch className="h-7 w-7" aria-hidden="true" />
                </span>
                <h2 className="mt-4 font-display text-lg font-bold text-[#0B2038]">
                  No products match these filters
                </h2>
                <p className="mx-auto mt-1.5 max-w-md text-sm text-[#64748B]">
                  Try removing one or more filters, expanding your price range, or searching with a
                  broader keyword.
                </p>
                <button
                  type="button"
                  onClick={resetAll}
                  className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#0056D6] via-[#007BFF] to-[#0088CC] px-6 py-2.5 text-sm font-bold text-white shadow-[0_8px_18px_-8px_rgba(0,86,214,0.6)] hover:brightness-105"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  <span>Reset All Filters</span>
                </button>
              </div>
            ) : (
              <>
                <ProductGrid products={visibleProducts} viewMode={viewMode} />

                <ProductPagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  totalItems={totalItems}
                  rangeStart={rangeStart}
                  rangeEnd={rangeEnd}
                  onPageChange={handlePageChange}
                />
              </>
            )}
          </div>
        </div>
      </section>

      {/* Mobile / Tablet Filter Slide-in Drawer */}
      <MobileFilterDrawer
        open={mobileFiltersOpen}
        onClose={() => setMobileFiltersOpen(false)}
        {...sharedSidebarProps}
      />
    </div>
  );
}
