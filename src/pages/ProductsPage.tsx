import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Filter,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { catalogueStore } from '@/lib/catalogueData';
import { usePageMeta } from '@/lib/usePageMeta';
import { ProductCard } from '@/components/ProductCard';

const AVAILABILITY_OPTIONS = [
  { value: 'in_stock', label: 'Available' },
  { value: 'made_to_order', label: 'Made to Order' },
  { value: 'enquire', label: 'Confirm on Enquiry' },
];

const SEGMENT_OPTIONS = [
  { value: 'domestic', label: 'Domestic / Home' },
  { value: 'commercial', label: 'Commercial (25–500 LPH)' },
  { value: 'industrial', label: 'Industrial (1000+ LPH)' },
  { value: 'spares', label: 'Spares & Filters' },
];

const PAGE_SIZE = 12;

export function ProductsPage() {
  usePageMeta(
    'All Water Treatment Products & Spares',
    'Search and filter Auro Water products by category, brand, availability, capacity, and application.',
    '/products'
  );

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
  const [selectedAvailability, setSelectedAvailability] = useState<string[]>(() => {
    const a = searchParams.get('availability');
    return a ? a.split(',').filter(Boolean) : [];
  });
  const [selectedSegment, setSelectedSegment] = useState<string>(searchParams.get('segment') || '');
  const [featuredOnly, setFeaturedOnly] = useState<boolean>(searchParams.get('featured') === 'true');
  const [sort, setSort] = useState<string>(searchParams.get('sort') || 'featured');
  const [visibleCount, setVisibleCount] = useState<number>(PAGE_SIZE);

  function syncUrl(next: {
    q?: string;
    cats?: string[];
    brands?: string[];
    avail?: string[];
    seg?: string;
    feat?: boolean;
    srt?: string;
  }) {
    const params = new URLSearchParams();
    const qVal = next.q !== undefined ? next.q : query;
    const cVal = next.cats !== undefined ? next.cats : selectedCategories;
    const bVal = next.brands !== undefined ? next.brands : selectedBrands;
    const aVal = next.avail !== undefined ? next.avail : selectedAvailability;
    const sVal = next.seg !== undefined ? next.seg : selectedSegment;
    const fVal = next.feat !== undefined ? next.feat : featuredOnly;
    const sortVal = next.srt !== undefined ? next.srt : sort;

    if (qVal.trim()) params.set('q', qVal.trim());
    if (cVal.length) params.set('category', cVal.join(','));
    if (bVal.length) params.set('brand', bVal.join(','));
    if (aVal.length) params.set('availability', aVal.join(','));
    if (sVal) params.set('segment', sVal);
    if (fVal) params.set('featured', 'true');
    if (sortVal && sortVal !== 'featured') params.set('sort', sortVal);

    setSearchParams(params, { replace: true });
    setVisibleCount(PAGE_SIZE);
  }

  function toggleCategory(slug: string) {
    const next = selectedCategories.includes(slug)
      ? selectedCategories.filter((s) => s !== slug)
      : [...selectedCategories, slug];
    setSelectedCategories(next);
    syncUrl({ cats: next });
  }

  function toggleBrand(slug: string) {
    const next = selectedBrands.includes(slug)
      ? selectedBrands.filter((s) => s !== slug)
      : [...selectedBrands, slug];
    setSelectedBrands(next);
    syncUrl({ brands: next });
  }

  function toggleAvailability(val: string) {
    const next = selectedAvailability.includes(val)
      ? selectedAvailability.filter((s) => s !== val)
      : [...selectedAvailability, val];
    setSelectedAvailability(next);
    syncUrl({ avail: next });
  }

  function resetAll() {
    setQuery('');
    setSelectedCategories([]);
    setSelectedBrands([]);
    setSelectedAvailability([]);
    setSelectedSegment('');
    setFeaturedOnly(false);
    setSort('featured');
    setVisibleCount(PAGE_SIZE);
    setSearchParams({}, { replace: true });
  }

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();

    const list = catalogueStore.products.filter((p) => {
      if (selectedCategories.length > 0 && !selectedCategories.includes(p.category.slug)) {
        return false;
      }
      if (selectedBrands.length > 0 && !selectedBrands.includes(p.brand.slug)) {
        return false;
      }
      if (selectedAvailability.length > 0 && !selectedAvailability.includes(p.availabilityStatus)) {
        return false;
      }
      if (featuredOnly && !p.isFeatured) {
        return false;
      }
      if (selectedSegment) {
        const hay = `${p.name} ${p.category.slug} ${p.useCases.join(' ')}`.toLowerCase();
        if (selectedSegment === 'domestic' && !hay.includes('domestic') && !hay.includes('home') && !hay.includes('kitchen')) {
          return false;
        }
        if (selectedSegment === 'commercial' && !hay.includes('commercial') && !hay.includes('office') && !hay.includes('25 lph') && !hay.includes('50 lph') && !hay.includes('100 lph') && !hay.includes('250 lph') && !hay.includes('500 lph')) {
          return false;
        }
        if (selectedSegment === 'industrial' && !hay.includes('industrial') && !hay.includes('1000 lph') && !hay.includes('2000 lph') && !hay.includes('5000 lph') && !hay.includes('8000 lph')) {
          return false;
        }
        if (selectedSegment === 'spares' && !p.category.slug.includes('spares')) {
          return false;
        }
      }
      if (q) {
        const specText = p.specifications.map((s) => `${s.key} ${s.value}`).join(' ');
        const fullHay = `${p.name} ${p.sku || ''} ${p.modelNumber || ''} ${p.shortDescription || ''} ${p.category.name} ${p.brand.name} ${p.useCases.join(' ')} ${specText}`.toLowerCase();
        if (!fullHay.includes(q)) return false;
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
  }, [query, selectedCategories, selectedBrands, selectedAvailability, selectedSegment, featuredOnly, sort]);

  const visibleProducts = filteredProducts.slice(0, visibleCount);
  const hasMore = visibleCount < filteredProducts.length;
  const activeFilterCount =
    selectedCategories.length +
    selectedBrands.length +
    selectedAvailability.length +
    (selectedSegment ? 1 : 0) +
    (featuredOnly ? 1 : 0) +
    (query.trim() ? 1 : 0);

  const FilterPanel = (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-slate-200 pb-3">
        <div className="flex items-center gap-2 font-display text-sm font-bold text-slate-900">
          <Filter className="h-4 w-4 text-[#0061FE]" />
          <span>Filters</span>
          {activeFilterCount > 0 && (
            <span className="rounded-full bg-[#0061FE] px-2 py-0.5 text-[11px] font-bold text-white">
              {activeFilterCount}
            </span>
          )}
        </div>
        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={resetAll}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#0061FE] hover:underline"
          >
            <RotateCcw className="h-3 w-3" />
            Clear all
          </button>
        )}
      </div>

      {/* Application / Segment Quick Filter */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
          Application &amp; Capacity
        </h3>
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {SEGMENT_OPTIONS.map((seg) => {
            const active = selectedSegment === seg.value;
            return (
              <button
                key={seg.value}
                type="button"
                onClick={() => {
                  const next = active ? '' : seg.value;
                  setSelectedSegment(next);
                  syncUrl({ seg: next });
                }}
                className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? 'border-[#0061FE] bg-[#0061FE] text-white'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-[#0061FE]/50'
                }`}
              >
                {seg.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Categories */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Categories</h3>
        <div className="mt-2.5 space-y-2">
          {catalogueStore.categories.map((cat) => (
            <label
              key={cat.slug}
              className="flex cursor-pointer items-center justify-between gap-2 text-sm text-slate-700 hover:text-slate-950"
            >
              <span className="flex items-center gap-2.5">
                <input
                  type="checkbox"
                  checked={selectedCategories.includes(cat.slug)}
                  onChange={() => toggleCategory(cat.slug)}
                  className="h-4 w-4 rounded border-slate-300 text-[#0061FE] focus:ring-[#0061FE]"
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
          {catalogueStore.brands.map((brand) => (
            <label
              key={brand.slug}
              className="flex cursor-pointer items-center justify-between gap-2 text-sm text-slate-700 hover:text-slate-950"
            >
              <span className="flex items-center gap-2.5">
                <input
                  type="checkbox"
                  checked={selectedBrands.includes(brand.slug)}
                  onChange={() => toggleBrand(brand.slug)}
                  className="h-4 w-4 rounded border-slate-300 text-[#0061FE] focus:ring-[#0061FE]"
                />
                <span className="leading-snug">{brand.name}</span>
              </span>
              <span className="text-xs text-[#8B8B8B]">({brand.productCount})</span>
            </label>
          ))}
        </div>
      </div>

      {/* Availability */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Availability</h3>
        <div className="mt-2.5 space-y-2">
          {AVAILABILITY_OPTIONS.map((opt) => (
            <label
              key={opt.value}
              className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-700 hover:text-slate-950"
            >
              <input
                type="checkbox"
                checked={selectedAvailability.includes(opt.value)}
                onChange={() => toggleAvailability(opt.value)}
                className="h-4 w-4 rounded border-slate-300 text-[#009B1C] focus:ring-[#009B1C]"
              />
              <span>{opt.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Featured Toggle */}
      <div className="border-t border-slate-200 pt-4">
        <label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-slate-800">
          <input
            type="checkbox"
            checked={featuredOnly}
            onChange={(e) => {
              setFeaturedOnly(e.target.checked);
              syncUrl({ feat: e.target.checked });
            }}
            className="h-4 w-4 rounded border-slate-300 text-[#0061FE] focus:ring-[#0061FE]"
          />
          <span>Featured products only</span>
        </label>
      </div>
    </div>
  );

  return (
    <>
      <section className="border-b border-slate-200 bg-slate-50/70">
        <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="mb-2 text-xs text-slate-500">
            <Link to="/" className="hover:text-[#0061FE]">
              Home
            </Link>
            <span className="mx-2">/</span>
            <span className="font-medium text-slate-900">Products</span>
          </nav>
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
            Auro Water Product Catalogue
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Filter all {catalogueStore.products.length} water treatment systems and spares by
            category, brand, capacity, and availability.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Desktop Left Filter Sidebar */}
          <aside className="hidden lg:col-span-3 lg:block">
            <div className="sticky top-24 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              {FilterPanel}
            </div>
          </aside>

          {/* Right: Search, Sort, Active Chips, and Product Grid */}
          <div className="space-y-5 lg:col-span-9">
            {/* Search & Sort Bar */}
            <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-slate-50/80 p-3.5 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    syncUrl({ q: e.target.value });
                  }}
                  placeholder="Search products, model, SKU, LPH capacity, or spare part..."
                  className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0061FE] focus:outline-none focus:ring-2 focus:ring-[#0061FE]/20"
                />
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-800 lg:hidden"
                >
                  <SlidersHorizontal className="h-4 w-4 text-[#0061FE]" />
                  <span>Filters</span>
                  {activeFilterCount > 0 && (
                    <span className="rounded-full bg-[#0061FE] px-1.5 text-xs text-white">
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
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm font-medium text-slate-800 focus:border-[#0061FE] focus:outline-none"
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
                Showing <strong className="text-slate-900">{visibleProducts.length}</strong> of{' '}
                <strong className="text-slate-900">{filteredProducts.length}</strong> matching
                products
              </span>

              {activeFilterCount > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  {selectedCategories.map((slug) => {
                    const cat = catalogueStore.categories.find((c) => c.slug === slug);
                    return (
                      <button
                        key={slug}
                        type="button"
                        onClick={() => toggleCategory(slug)}
                        className="inline-flex items-center gap-1 rounded-full bg-[#EEF4FF] px-2.5 py-1 font-semibold text-[#0061FE]"
                      >
                        <span>{cat?.name || slug}</span>
                        <X className="h-3 w-3" />
                      </button>
                    );
                  })}
                  {selectedBrands.map((slug) => {
                    const brand = catalogueStore.brands.find((b) => b.slug === slug);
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
                  {selectedSegment && (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedSegment('');
                        syncUrl({ seg: '' });
                      }}
                      className="inline-flex items-center gap-1 rounded-full bg-slate-200 px-2.5 py-1 font-semibold text-slate-800"
                    >
                      <span>{SEGMENT_OPTIONS.find((s) => s.value === selectedSegment)?.label}</span>
                      <X className="h-3 w-3" />
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Product Grid */}
            {visibleProducts.length === 0 ? (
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
                  className="mt-4 rounded-lg bg-[#0061FE] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#004AC4]"
                >
                  Reset All Filters
                </button>
              </div>
            ) : (
              <>
                <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  {visibleProducts.map((product) => (
                    <ProductCard key={product.slug} product={product} />
                  ))}
                </div>

                {hasMore && (
                  <div className="flex justify-center pt-3">
                    <button
                      type="button"
                      onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                      className="rounded-lg border border-[#0061FE] bg-white px-6 py-3 text-sm font-semibold text-[#0061FE] transition-colors hover:bg-[#0061FE] hover:text-white"
                    >
                      Load More Products ({filteredProducts.length - visibleProducts.length}{' '}
                      remaining)
                    </button>
                  </div>
                )}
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
              className="mt-6 w-full rounded-lg bg-[#0061FE] py-2.5 text-sm font-semibold text-white"
            >
              Show {filteredProducts.length} Products
            </button>
          </div>
        </div>
      )}
    </>
  );
}
