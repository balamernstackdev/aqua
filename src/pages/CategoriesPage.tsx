import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { PackageSearch, RotateCcw } from 'lucide-react';
import { BrandLoader } from '@/components/BrandLoader';
import { CategoryCard } from '@/components/CategoryCard';
import { JsonLd } from '@/components/JsonLd';
import {
  DEFAULT_PAGE_SIZE,
  Pagination,
  paginateItems,
  parsePageParam,
  useUrlPage,
} from '@/components/Pagination';
import { CategoryBanner } from '@/components/categories/CategoryBanner';
import { CategoryFilterDrawer } from '@/components/categories/CategoryFilterDrawer';
import { CategorySearchToolbar } from '@/components/categories/CategorySearchToolbar';
import { ActiveFilterChips } from '@/components/products/ActiveFilterChips';
import { ProductGrid } from '@/components/products/ProductGrid';
import { ProductPagination } from '@/components/products/ProductPagination';
import { ProductSkeleton } from '@/components/products/ProductSkeleton';
import {
  CAPACITY_BUCKETS,
  extractStorageCapacity,
  extractTechnologies,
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
import { apiFetch } from '@/lib/api';
import { siteConfig } from '@/lib/config';
import { matchesProductQuery } from '@/lib/search';
import type { CategorySummary, ProductCardItem } from '@/lib/types';
import { usePageMeta } from '@/lib/usePageMeta';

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

function parseListParam<T extends string>(raw: string | null, validator?: Set<string>): T[] {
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
  const { categories, brands, products, loading: catalogueLoading } = useCatalogue();
  const [fetchedCategory, setFetchedCategory] = useState<CategoryDetailData | null>(null);
  const [fetchDone, setFetchDone] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);
  const resultsTopRef = useRef<HTMLDivElement | null>(null);

  const [localQuery, setLocalQuery] = useState(() => searchParams.get('q') || '');
  const [debouncedQuery, setDebouncedQuery] = useState(() => searchParams.get('q') || '');
  const [selectedBrands, setSelectedBrands] = useState<string[]>(() =>
    parseListParam(searchParams.get('brand'))
  );
  const [selectedCapacities, setSelectedCapacities] = useState<CapacityBucketId[]>(() =>
    parseListParam<CapacityBucketId>(searchParams.get('capacity'), VALID_CAPACITY_IDS)
  );
  const [selectedTechnologies, setSelectedTechnologies] = useState<string[]>(() =>
    parseListParam(searchParams.get('tech'))
  );
  const [selectedStorages, setSelectedStorages] = useState<string[]>(() =>
    parseListParam(searchParams.get('storage'))
  );
  const [selectedAvailability, setSelectedAvailability] = useState<AvailabilityFilterId[]>(() =>
    parseListParam<AvailabilityFilterId>(searchParams.get('availability'), VALID_AVAILABILITY_IDS)
  );
  const [priceMinParam, setPriceMinParam] = useState<number | null>(() =>
    parseOptionalPrice(searchParams.get('minPrice'))
  );
  const [priceMaxParam, setPriceMaxParam] = useState<number | null>(() =>
    parseOptionalPrice(searchParams.get('maxPrice'))
  );
  const [sort, setSort] = useState<ListingSortOption>(() => {
    const s = searchParams.get('sort') || 'featured';
    return (VALID_SORTS.has(s) ? s : 'featured') as ListingSortOption;
  });
  const [viewMode, setViewMode] = useState<ListingViewMode>(() =>
    searchParams.get('view') === 'list' ? 'list' : 'grid'
  );
  const rawPage = parsePageParam(searchParams.get('page'));

  useEffect(() => {
    setLocalQuery(searchParams.get('q') || '');
    setDebouncedQuery(searchParams.get('q') || '');
    setSelectedBrands(parseListParam(searchParams.get('brand')));
    setSelectedCapacities(
      parseListParam<CapacityBucketId>(searchParams.get('capacity'), VALID_CAPACITY_IDS)
    );
    setSelectedTechnologies(parseListParam(searchParams.get('tech')));
    setSelectedStorages(parseListParam(searchParams.get('storage')));
    setSelectedAvailability(
      parseListParam<AvailabilityFilterId>(searchParams.get('availability'), VALID_AVAILABILITY_IDS)
    );
    setPriceMinParam(parseOptionalPrice(searchParams.get('minPrice')));
    setPriceMaxParam(parseOptionalPrice(searchParams.get('maxPrice')));
    const rawSort = searchParams.get('sort') || 'featured';
    setSort((VALID_SORTS.has(rawSort) ? rawSort : 'featured') as ListingSortOption);
    setViewMode(searchParams.get('view') === 'list' ? 'list' : 'grid');
  }, [searchParams]);

  // Debounce category search
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQuery(localQuery);
      const urlQ = searchParams.get('q') || '';
      if (localQuery.trim() !== urlQ.trim()) {
        syncUrl({ q: localQuery, page: 1 }, false, true);
      }
    }, 200);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [localQuery]);

  const contextCategoryData = useMemo<CategoryDetailData | null>(() => {
    if (!slug || categories.length === 0) return null;
    const matched = categories.find((c) => c.slug === slug);
    if (!matched) return null;
    if (catalogueLoading && products.length === 0) return null;
    const catProducts = products.filter((p) => p.category.slug === slug);
    if (matched.productCount > 0 && catProducts.length === 0) return null;
    return { ...matched, products: catProducts };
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
  const categoryProducts = useMemo(() => category?.products ?? [], [category?.products]);
  const priceBounds = useMemo(() => getCatalogPriceBounds(categoryProducts), [categoryProducts]);

  usePageMeta(
    category ? `${category.name} — Water Treatment Products` : 'Category Details',
    category?.shortDescription || 'Browse water treatment products at Auro Water.',
    category ? `/categories/${category.slug}` : undefined
  );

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
      brands?: string[];
      caps?: CapacityBucketId[];
      tech?: string[];
      storage?: string[];
      avail?: AvailabilityFilterId[];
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
    const qVal = next.q !== undefined ? next.q : localQuery;
    const bVal = next.brands !== undefined ? next.brands : selectedBrands;
    const capVal = next.caps !== undefined ? next.caps : selectedCapacities;
    const tVal = next.tech !== undefined ? next.tech : selectedTechnologies;
    const sVal = next.storage !== undefined ? next.storage : selectedStorages;
    const aVal = next.avail !== undefined ? next.avail : selectedAvailability;
    const minP = next.minPrice !== undefined ? next.minPrice : priceMinParam;
    const maxP = next.maxPrice !== undefined ? next.maxPrice : priceMaxParam;
    const sortVal = next.srt !== undefined ? next.srt : sort;
    const viewVal = next.view !== undefined ? next.view : viewMode;
    const pageVal = next.page !== undefined ? next.page : 1;

    if (qVal.trim()) params.set('q', qVal.trim());
    if (bVal.length) params.set('brand', bVal.join(','));
    if (capVal.length) params.set('capacity', capVal.join(','));
    if (tVal.length) params.set('tech', tVal.join(','));
    if (sVal.length) params.set('storage', sVal.join(','));
    if (aVal.length) params.set('availability', aVal.join(','));
    if (minP != null && minP > priceBounds.min) params.set('minPrice', String(minP));
    if (maxP != null && priceBounds.hasPrices && maxP < priceBounds.max) {
      params.set('maxPrice', String(maxP));
    }
    if (sortVal && sortVal !== 'featured') params.set('sort', sortVal);
    if (viewVal === 'list') params.set('view', 'list');
    if (pageVal > 1) params.set('page', String(pageVal));

    setSearchParams(params, { replace });
    if (shouldScrollTop) scrollToResultsTop();
  }

  function toggleBrand(brandSlug: string) {
    const next = selectedBrands.includes(brandSlug)
      ? selectedBrands.filter((s) => s !== brandSlug)
      : [...selectedBrands, brandSlug];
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

  function toggleTechnology(tech: string) {
    const next = selectedTechnologies.includes(tech)
      ? selectedTechnologies.filter((s) => s !== tech)
      : [...selectedTechnologies, tech];
    setSelectedTechnologies(next);
    syncUrl({ tech: next, page: 1 }, false, true);
  }

  function toggleStorage(val: string) {
    const next = selectedStorages.includes(val)
      ? selectedStorages.filter((s) => s !== val)
      : [...selectedStorages, val];
    setSelectedStorages(next);
    syncUrl({ storage: next, page: 1 }, false, true);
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

  function resetAllFilters() {
    setLocalQuery('');
    setDebouncedQuery('');
    setSelectedBrands([]);
    setSelectedCapacities([]);
    setSelectedTechnologies([]);
    setSelectedStorages([]);
    setSelectedAvailability([]);
    setPriceMinParam(null);
    setPriceMaxParam(null);
    setSort('featured');
    syncUrl(
      {
        q: '',
        brands: [],
        caps: [],
        tech: [],
        storage: [],
        avail: [],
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

  const criteria: ProductFilterCriteria = useMemo(
    () => ({
      query: debouncedQuery,
      categories: [],
      brands: selectedBrands,
      capacities: selectedCapacities,
      availability: selectedAvailability,
      featuredOnly: false,
      priceMin: hasPriceFilter ? effectivePriceMin : null,
      priceMax: hasPriceFilter ? effectivePriceMax : null,
    }),
    [
      debouncedQuery,
      selectedBrands,
      selectedCapacities,
      selectedAvailability,
      hasPriceFilter,
      effectivePriceMin,
      effectivePriceMax,
    ]
  );

  const filteredCategoryProducts = useMemo(() => {
    const matched = categoryProducts.filter((p) => {
      if (!matchesProductFilters(p, criteria, matchesProductQuery)) return false;
      if (selectedTechnologies.length > 0) {
        const techs = extractTechnologies(p);
        if (!selectedTechnologies.some((t) => techs.includes(t))) return false;
      }
      if (selectedStorages.length > 0) {
        const st = extractStorageCapacity(p);
        if (!st || !selectedStorages.includes(st)) return false;
      }
      return true;
    });
    return sortProducts(matched, sort);
  }, [categoryProducts, criteria, selectedTechnologies, selectedStorages, sort]);

  // Dynamic facet counts strictly within THIS category
  const facets = useMemo(() => {
    const brandMap = new Map<string, { label: string; count: number }>();
    const techMap = new Map<string, number>();
    const storageMap = new Map<string, number>();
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

    for (const p of categoryProducts) {
      const bEntry = brandMap.get(p.brand.slug);
      if (bEntry) bEntry.count += 1;
      else brandMap.set(p.brand.slug, { label: p.brand.name, count: 1 });

      const capId = getCapacityBucketId(p);
      if (capId) capacityCounts[capId] += 1;

      for (const t of extractTechnologies(p)) {
        techMap.set(t, (techMap.get(t) || 0) + 1);
      }

      const st = extractStorageCapacity(p);
      if (st) storageMap.set(st, (storageMap.get(st) || 0) + 1);

      if (p.availabilityStatus === 'in_stock') availabilityCounts.in_stock += 1;
      if (p.availabilityStatus === 'out_of_stock') availabilityCounts.out_of_stock += 1;
    }

    const brandOptions = Array.from(brandMap.entries())
      .map(([value, data]) => ({ value, label: data.label, count: data.count }))
      .sort((a, b) => a.label.localeCompare(b.label));

    const technologyOptions = Array.from(techMap.entries())
      .map(([value, count]) => ({ value, label: value, count }))
      .sort((a, b) => b.count - a.count);

    const storageOptions = Array.from(storageMap.entries())
      .map(([value, count]) => ({ value, label: value, count }))
      .sort((a, b) => parseFloat(a.value) - parseFloat(b.value));

    return { brandOptions, technologyOptions, storageOptions, capacityCounts, availabilityCounts };
  }, [categoryProducts]);

  const activeFilterCount =
    selectedBrands.length +
    selectedCapacities.length +
    selectedTechnologies.length +
    selectedStorages.length +
    selectedAvailability.length +
    (hasPriceFilter ? 1 : 0) +
    (localQuery.trim() ? 1 : 0);

  if (loading) {
    return (
      <div className="min-h-[60vh] bg-white">
        <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8">
          <div className="h-[156px] w-full animate-pulse rounded-[16px] bg-[#E5F5FF]" />
          <div className="mt-5 h-16 w-full animate-pulse rounded-2xl bg-white" />
          <div className="mt-5">
            <ProductSkeleton viewMode="grid" columns={4} count={8} />
          </div>
        </div>
      </div>
    );
  }

  if (!category) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="font-display text-3xl font-bold text-[#0B2038]">Category Not Found</h1>
        <Link
          to="/categories"
          className="mt-5 inline-flex rounded-full bg-gradient-to-r from-[#0056D6] to-[#007BFF] px-5 py-2.5 text-sm font-semibold text-white"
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

  return (
    <div className="min-h-[60vh] bg-white">
      <JsonLd data={categoryDetailJsonLd} />

      {/* 1. Dynamic Compact Category Banner */}
      <CategoryBanner
        name={category.name}
        description={category.description || category.shortDescription}
        products={categoryProducts}
        fallbackImageUrl={category.imageUrl}
        totalCount={categoryProducts.length}
      />

      {/* 2. Toolbar, Active Chips, Product Grid/List & Pagination */}
      <section
        ref={resultsTopRef}
        aria-label={`${category.name} products`}
        className="mx-auto max-w-[1440px] px-4 py-4 sm:px-6 sm:py-5 lg:px-8"
      >
        <div className="space-y-4">
          <CategorySearchToolbar
            categoryName={category.name}
            rangeStart={rangeStart}
            rangeEnd={rangeEnd}
            totalItems={totalItems}
            query={localQuery}
            onQueryChange={(val) => setLocalQuery(val)}
            onClearQuery={() => {
              setLocalQuery('');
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
            onOpenFilterDrawer={() => setFilterDrawerOpen(true)}
          />

          {/* Removable Active Filter Chips (only shown when filters are active) */}
          {activeFilterCount > 0 && (
            <div className="space-y-2">
              <ActiveFilterChips
                totalItems={totalItems}
                rangeStart={rangeStart}
                rangeEnd={rangeEnd}
                query={localQuery}
                onClearQuery={() => {
                  setLocalQuery('');
                  setDebouncedQuery('');
                  syncUrl({ q: '', page: 1 }, false, true);
                }}
                featuredOnly={false}
                onClearFeatured={() => {}}
                categories={categories}
                selectedCategories={[]}
                onToggleCategory={() => {}}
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
                onClearPrice={() => {
                  setPriceMinParam(null);
                  setPriceMaxParam(null);
                  syncUrl({ minPrice: null, maxPrice: null, page: 1 }, false, true);
                }}
                onClearAll={resetAllFilters}
              />

              {(selectedTechnologies.length > 0 || selectedStorages.length > 0) && (
                <div className="flex flex-wrap items-center gap-1.5">
                  {selectedTechnologies.map((tech) => (
                    <button
                      key={tech}
                      type="button"
                      onClick={() => toggleTechnology(tech)}
                      className="inline-flex items-center gap-1 rounded-full border border-[#7DD3FC]/70 bg-[#EAF7FF] px-2.5 py-1 text-xs font-semibold text-[#0056D6] hover:bg-[#D6F3FF]"
                    >
                      <span>Tech: {tech}</span>
                      <span aria-hidden="true">×</span>
                    </button>
                  ))}
                  {selectedStorages.map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => toggleStorage(st)}
                      className="inline-flex items-center gap-1 rounded-full border border-[#7DD3FC]/70 bg-[#EAF7FF] px-2.5 py-1 text-xs font-semibold text-[#0056D6] hover:bg-[#D6F3FF]"
                    >
                      <span>Storage: {st}</span>
                      <span aria-hidden="true">×</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Product Grid / List / Empty State */}
          {visibleProducts.length === 0 ? (
            <div className="rounded-2xl border border-[#D6E8F5] bg-white px-6 py-14 text-center shadow-[0_8px_24px_-16px_rgba(11,32,56,0.12)]">
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EAF7FF] text-[#007BFF]">
                <PackageSearch className="h-6 w-6" aria-hidden="true" />
              </span>
              <p className="mt-3 font-display text-lg font-bold text-[#0B2038]">
                {activeFilterCount > 0
                  ? `No products in ${category.name} match these filters`
                  : 'No products are currently listed in this category.'}
              </p>
              {activeFilterCount > 0 && (
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#0056D6] via-[#007BFF] to-[#0088CC] px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:brightness-105"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  <span>Reset Filters</span>
                </button>
              )}
            </div>
          ) : (
            <>
              <ProductGrid
                products={visibleProducts}
                viewMode={viewMode}
                columns={4}
                cardVariant="category"
              />

              <ProductPagination
                currentPage={currentPage}
                totalPages={totalPages}
                totalItems={totalItems}
                rangeStart={rangeStart}
                rangeEnd={rangeEnd}
                onPageChange={(p) => syncUrl({ page: p }, true, false)}
              />
            </>
          )}

          {/* Preserved Category Quick Buying Answers */}
          <section className="mt-5 rounded-xl border border-[#D6E8F5] bg-white p-3.5 shadow-[0_6px_20px_-16px_rgba(11,32,56,0.12)] sm:mt-8 sm:rounded-2xl sm:p-6">
            <h2 className="font-display text-[15.5px] font-bold leading-snug text-[#0B2038] sm:text-lg">
              {category.name} — Quick Buying Answers
            </h2>
            <div className="mt-3 grid gap-2.5 sm:mt-4 sm:gap-4 md:grid-cols-2">
              {categoryFaqs.map((faq) => (
                <div
                  key={faq.question}
                  className="rounded-lg border border-[#D6E8F5] bg-[#F5F9FC]/60 p-3 sm:rounded-xl sm:p-4"
                >
                  <h3 className="font-display text-[13px] font-bold leading-snug text-[#0B2038] sm:text-sm">
                    {faq.question}
                  </h3>
                  <p className="mt-1 text-[12px] leading-relaxed text-[#64748B] sm:mt-1.5 sm:text-xs">
                    {faq.answer}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </section>

      {/* Slide-in Category Filter Drawer */}
      <CategoryFilterDrawer
        open={filterDrawerOpen}
        categoryName={category.name}
        onClose={() => setFilterDrawerOpen(false)}
        brandOptions={facets.brandOptions}
        selectedBrands={selectedBrands}
        onToggleBrand={toggleBrand}
        capacityCounts={facets.capacityCounts}
        selectedCapacities={selectedCapacities}
        onToggleCapacity={toggleCapacity}
        technologyOptions={facets.technologyOptions}
        selectedTechnologies={selectedTechnologies}
        onToggleTechnology={toggleTechnology}
        storageOptions={facets.storageOptions}
        selectedStorages={selectedStorages}
        onToggleStorage={toggleStorage}
        priceBounds={priceBounds}
        priceMin={effectivePriceMin}
        priceMax={effectivePriceMax}
        onPriceChange={handlePriceChange}
        availabilityCounts={facets.availabilityCounts}
        selectedAvailability={selectedAvailability}
        onToggleAvailability={toggleAvailability}
        activeFilterCount={activeFilterCount}
        matchingCount={totalItems}
        onClearAll={resetAllFilters}
      />
    </div>
  );
}
