import React, { useEffect, useId, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, FolderOpen, Loader2, Search, Tag, X } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import type { ProductCardItem } from '@/lib/types';

interface SearchBrandHit {
  id: number;
  name: string;
  slug: string;
  logoUrl: string | null;
  logoAlt: string;
  productCount: number;
}

interface SearchCategoryHit {
  id: number;
  name: string;
  slug: string;
  imageUrl: string | null;
  imageAlt: string;
  productCount: number;
}

interface SearchApiResponse {
  query: string;
  totalProducts: number;
  products: ProductCardItem[];
  brands: SearchBrandHit[];
  categories: SearchCategoryHit[];
}

interface HeaderSearchBarProps {
  value: string;
  onChange: (value: string) => void;
  onAfterNavigate?: () => void;
  variant: 'desktop' | 'mobile';
}

export function HeaderSearchBar({
  value,
  onChange,
  onAfterNavigate,
  variant,
}: HeaderSearchBarProps) {
  const navigate = useNavigate();
  const containerRef = useRef<HTMLDivElement>(null);
  const inputId = useId();
  const listboxId = useId();

  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<SearchApiResponse | null>(null);
  const [activeIndex, setActiveIndex] = useState(-1);

  const trimmed = value.trim();

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  // Debounced live search against PostgreSQL backend
  useEffect(() => {
    if (!trimmed) {
      setResults(null);
      setLoading(false);
      setActiveIndex(-1);
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setLoading(true);
      try {
        const res = await apiFetch(
          `/api/products/search?q=${encodeURIComponent(trimmed)}`,
          { signal: controller.signal, cache: 'no-store' }
        );
        if (!res.ok) throw new Error('Search failed');
        const data = (await res.json()) as SearchApiResponse;
        setResults(data);
        setActiveIndex(-1);
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          setResults(null);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }, 180);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [trimmed]);

  const flatNavigationUrls: string[] = results
    ? [
        ...results.brands.map((b) => `/brands/${b.slug}`),
        ...results.categories.map((c) => `/categories/${c.slug}`),
        ...results.products.map((p) => `/products/${p.slug}`),
        ...(results.totalProducts > 0
          ? [`/products?q=${encodeURIComponent(trimmed)}`]
          : []),
      ]
    : [];

  function closeAndNotify() {
    setIsOpen(false);
    setActiveIndex(-1);
    onAfterNavigate?.();
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (activeIndex >= 0 && flatNavigationUrls[activeIndex]) {
      navigate(flatNavigationUrls[activeIndex]);
      closeAndNotify();
      return;
    }
    if (trimmed) {
      navigate(`/products?q=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/products');
    }
    closeAndNotify();
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Escape') {
      setIsOpen(false);
      setActiveIndex(-1);
      return;
    }
    if (!isOpen || flatNavigationUrls.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % flatNavigationUrls.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev <= 0 ? flatNavigationUrls.length - 1 : prev - 1));
    }
  }

  function handleClear() {
    onChange('');
    setResults(null);
    setIsOpen(false);
    setActiveIndex(-1);
  }

  const showDropdown = isOpen && trimmed.length > 0;
  const hasAnyResults =
    Boolean(results) &&
    ((results?.products.length ?? 0) > 0 ||
      (results?.brands.length ?? 0) > 0 ||
      (results?.categories.length ?? 0) > 0);

  let navCursor = 0;

  return (
    <div
      ref={containerRef}
      className={variant === 'desktop' ? 'relative w-full max-w-2xl' : 'relative w-full'}
    >
      <form
        role="search"
        aria-label="Search products or brands"
        onSubmit={handleSubmit}
        className="relative w-full"
      >
        <label htmlFor={inputId} className="sr-only">
          Search products or brands
        </label>
        <Search
          className={`pointer-events-none absolute top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 ${
            variant === 'desktop' ? 'left-4' : 'left-3.5'
          }`}
          aria-hidden="true"
        />
        <input
          id={inputId}
          type="text"
          value={value}
          onChange={(e) => {
            onChange(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => {
            if (trimmed) setIsOpen(true);
          }}
          onKeyDown={handleKeyDown}
          placeholder="Search products or brands"
          autoComplete="off"
          role="combobox"
          aria-expanded={showDropdown}
          aria-controls={showDropdown ? listboxId : undefined}
          aria-autocomplete="list"
          className={
            variant === 'desktop'
              ? 'w-full rounded-full border border-slate-300 bg-slate-50/70 py-2.5 pl-11 pr-28 text-sm text-[#172338] placeholder:text-slate-400 transition-colors focus:border-[#0061FE] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0061FE]/20'
              : 'w-full rounded-full border border-slate-300 bg-slate-50/70 py-2 pl-10 pr-24 text-sm text-[#172338] placeholder:text-slate-400 focus:border-[#0061FE] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0061FE]/20'
          }
        />

        {value.length > 0 && (
          <button
            type="button"
            onClick={handleClear}
            aria-label="Clear search"
            className={`absolute top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 transition-colors hover:bg-slate-200/70 hover:text-slate-700 ${
              variant === 'desktop' ? 'right-[5.25rem]' : 'right-[4.5rem]'
            }`}
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}

        <button
          type="submit"
          className={
            variant === 'desktop'
              ? 'absolute right-1.5 top-1/2 -translate-y-1/2 rounded-full bg-[#172338] px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#0061FE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0061FE] focus-visible:ring-offset-1'
              : 'absolute right-1.5 top-1/2 -translate-y-1/2 rounded-full bg-[#172338] px-3 py-1 text-xs font-semibold text-white hover:bg-[#0061FE]'
          }
        >
          Search
        </button>
      </form>

      {showDropdown && (
        <div
          id={listboxId}
          role="listbox"
          aria-label="Search suggestions"
          className="absolute left-0 right-0 top-full z-50 mt-2 max-h-[75vh] overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-xl"
        >
          {loading && !results ? (
            <div className="flex items-center justify-center gap-2 px-4 py-6 text-sm text-slate-500">
              <Loader2 className="h-4 w-4 animate-spin text-[#0061FE]" aria-hidden="true" />
              <span>Searching Auro Water catalogue...</span>
            </div>
          ) : !hasAnyResults ? (
            <div className="px-4 py-6 text-center">
              <p className="text-sm font-semibold text-slate-800">
                No matching products or brands for &ldquo;{trimmed}&rdquo;
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Try another model number, SKU, brand name, or browse all products.
              </p>
              <Link
                to="/products"
                onClick={closeAndNotify}
                className="mt-3 inline-flex items-center gap-1 rounded-lg bg-[#0061FE] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#004AC4]"
              >
                <span>Browse All Products</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {/* Brands & Categories Quick Jumps */}
              {((results?.brands.length ?? 0) > 0 || (results?.categories.length ?? 0) > 0) && (
                <div className="grid gap-3 bg-slate-50/60 p-3.5 sm:grid-cols-2">
                  {(results?.brands.length ?? 0) > 0 && (
                    <div>
                      <p className="mb-1.5 flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        <Tag className="h-3 w-3 text-[#009B1C]" aria-hidden="true" />
                        <span>Brands</span>
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {results!.brands.map((brand) => {
                          const itemIdx = navCursor++;
                          const isSelected = activeIndex === itemIdx;
                          return (
                            <Link
                              key={brand.slug}
                              to={`/brands/${brand.slug}`}
                              role="option"
                              aria-selected={isSelected}
                              onClick={closeAndNotify}
                              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold transition-colors ${
                                isSelected
                                  ? 'border-[#0061FE] bg-[#EEF4FF] text-[#0061FE]'
                                  : 'border-slate-200 bg-white text-slate-800 hover:border-[#0061FE]/50 hover:text-[#0061FE]'
                              }`}
                            >
                              <span>{brand.name}</span>
                              <span className="text-[11px] font-normal text-slate-400">
                                ({brand.productCount})
                              </span>
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {(results?.categories.length ?? 0) > 0 && (
                    <div>
                      <p className="mb-1.5 flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        <FolderOpen className="h-3 w-3 text-[#0061FE]" aria-hidden="true" />
                        <span>Categories</span>
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {results!.categories.map((cat) => {
                          const itemIdx = navCursor++;
                          const isSelected = activeIndex === itemIdx;
                          return (
                            <Link
                              key={cat.slug}
                              to={`/categories/${cat.slug}`}
                              role="option"
                              aria-selected={isSelected}
                              onClick={closeAndNotify}
                              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold transition-colors ${
                                isSelected
                                  ? 'border-[#0061FE] bg-[#EEF4FF] text-[#0061FE]'
                                  : 'border-slate-200 bg-white text-slate-800 hover:border-[#0061FE]/50 hover:text-[#0061FE]'
                              }`}
                            >
                              <span>{cat.name}</span>
                              <span className="text-[11px] font-normal text-slate-400">
                                ({cat.productCount})
                              </span>
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Matching Products */}
              {(results?.products.length ?? 0) > 0 && (
                <div className="p-2">
                  <div className="flex items-center justify-between px-2.5 py-1">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      Products ({results!.totalProducts})
                    </span>
                    {loading && (
                      <Loader2 className="h-3.5 w-3.5 animate-spin text-[#0061FE]" aria-hidden="true" />
                    )}
                  </div>
                  <ul className="mt-1 space-y-0.5">
                    {results!.products.map((product) => {
                      const itemIdx = navCursor++;
                      const isSelected = activeIndex === itemIdx;
                      const displayPrice =
                        product.minVariantPrice ?? product.unitPrice;
                      return (
                        <li key={product.slug}>
                          <Link
                            to={`/products/${product.slug}`}
                            role="option"
                            aria-selected={isSelected}
                            onClick={closeAndNotify}
                            className={`flex items-center gap-3 rounded-xl px-2.5 py-2 transition-colors ${
                              isSelected
                                ? 'bg-[#EEF4FF] text-[#0061FE]'
                                : 'hover:bg-slate-50'
                            }`}
                          >
                            <img
                              src={product.primaryImage?.url || '/images/cat-domestic.jpg'}
                              alt={product.primaryImage?.alt || product.name}
                              className="h-11 w-11 shrink-0 rounded-lg border border-slate-100 bg-white object-contain p-0.5"
                            />
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm font-semibold text-slate-900">
                                {product.name}
                              </p>
                              <p className="truncate text-xs text-slate-500">
                                {product.brand.name} · {product.category.name}
                                {(product.modelNumber || product.sku) &&
                                  ` · ${product.modelNumber || product.sku}`}
                              </p>
                            </div>
                            {displayPrice != null && (
                              <span className="shrink-0 text-xs font-bold text-slate-900">
                                ₹{displayPrice.toLocaleString('en-IN')}
                              </span>
                            )}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}

              {/* Footer: View all matching results */}
              {(results?.totalProducts ?? 0) > 0 && (() => {
                const itemIdx = navCursor++;
                const isSelected = activeIndex === itemIdx;
                return (
                  <div className="bg-slate-50/70 p-2.5">
                    <Link
                      to={`/products?q=${encodeURIComponent(trimmed)}`}
                      role="option"
                      aria-selected={isSelected}
                      onClick={closeAndNotify}
                      className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold transition-colors ${
                        isSelected
                          ? 'bg-[#0061FE] text-white'
                          : 'bg-[#EEF4FF] text-[#0061FE] hover:bg-[#0061FE] hover:text-white'
                      }`}
                    >
                      <span>
                        View all {results!.totalProducts} matching{' '}
                        {results!.totalProducts === 1 ? 'product' : 'products'} for &ldquo;{trimmed}&rdquo;
                      </span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                );
              })()}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
