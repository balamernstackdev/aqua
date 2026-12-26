'use client';

import React, { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  FolderOpen,
  MessageCircle,
  Search,
  Send,
  X,
} from 'lucide-react';
import { useCatalogue } from '@/context/CatalogueContext';
import { apiFetch } from '@/lib/api';
import { getWhatsAppHref, INTENDED_USE_OPTIONS } from '@/lib/config';
import { formatInr } from '@/lib/currency';
import { matchesProductQuery } from '@/lib/search';
import type { ProductCardItem } from '@/lib/types';

interface SelectedProductRef {
  id?: number;
  slug?: string;
  name: string;
  categoryName?: string;
  brandName?: string;
  modelNumber?: string | null;
}

interface EnquiryFormProps {
  selectedProduct?: SelectedProductRef | null;
  compact?: boolean;
  sourcePage?: string;
  heading?: string;
  subheading?: string;
}

interface FormState {
  name: string;
  mobileNumber: string;
  cityArea: string;
  intendedUse: string;
  productName: string;
  message: string;
}

export function EnquiryForm({
  selectedProduct = null,
  compact = false,
  sourcePage = '/',
  heading = 'Get Product Guidance',
  subheading = 'Share your water requirement and our team will help you compare suitable systems or spares.',
}: EnquiryFormProps) {
  const { categories, products, loading: catalogueLoading } = useCatalogue();

  const [form, setForm] = useState<FormState>({
    name: '',
    mobileNumber: '',
    cityArea: '',
    intendedUse: INTENDED_USE_OPTIONS[0],
    productName: selectedProduct?.name || '',
    message: '',
  });
  const [pickedProduct, setPickedProduct] = useState<SelectedProductRef | null>(selectedProduct);
  const [selectedCategorySlug, setSelectedCategorySlug] = useState<string>('');
  const [pickerOpen, setPickerOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const pickerRef = useRef<HTMLDivElement>(null);

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [serverMessage, setServerMessage] = useState<string>('');
  const [enquiryRef, setEnquiryRef] = useState<number | null>(null);
  const [honeypotWebsite, setHoneypotWebsite] = useState<string>('');

  const deferredProductQuery = useDeferredValue(form.productName.trim());

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (pickerRef.current && !pickerRef.current.contains(e.target as Node)) {
        setPickerOpen(false);
        setActiveIndex(-1);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const filteredProducts = useMemo(() => {
    let list = products;
    if (selectedCategorySlug) {
      list = list.filter((p) => p.category.slug === selectedCategorySlug);
    }

    const q =
      pickedProduct && form.productName.trim() === pickedProduct.name
        ? ''
        : deferredProductQuery;

    if (q) {
      const lowerQ = q.toLowerCase();
      list = list
        .filter((p) => matchesProductQuery(p, q))
        .sort((a, b) => {
          const aPrefix = a.name.toLowerCase().startsWith(lowerQ) ? 0 : 1;
          const bPrefix = b.name.toLowerCase().startsWith(lowerQ) ? 0 : 1;
          if (aPrefix !== bPrefix) return aPrefix - bPrefix;
          if (a.isFeatured !== b.isFeatured) return a.isFeatured ? -1 : 1;
          return a.name.localeCompare(b.name);
        });
    } else {
      list = [...list].sort((a, b) => {
        if (a.isFeatured !== b.isFeatured) return a.isFeatured ? -1 : 1;
        return a.name.localeCompare(b.name);
      });
    }

    return list;
  }, [products, selectedCategorySlug, deferredProductQuery, pickedProduct, form.productName]);

  const visibleProducts = useMemo(() => filteredProducts.slice(0, 30), [filteredProducts]);

  function handleSelectProduct(product: ProductCardItem) {
    setPickedProduct({
      id: product.id,
      slug: product.slug,
      name: product.name,
      categoryName: product.category.name,
      brandName: product.brand.name,
      modelNumber: product.modelNumber,
    });
    setForm((prev) => ({ ...prev, productName: product.name }));
    setPickerOpen(false);
    setActiveIndex(-1);
  }

  function handleClearProduct() {
    setPickedProduct(null);
    setForm((prev) => ({ ...prev, productName: '' }));
    setActiveIndex(-1);
  }

  function validateClient(): Record<string, string> {
    const errors: Record<string, string> = {};
    if (form.name.trim().length < 2) {
      errors.name = 'Please enter your name (at least 2 characters).';
    }
    const digits = form.mobileNumber.replace(/\D/g, '');
    if (digits.length < 7 || digits.length > 15) {
      errors.mobileNumber = 'Please enter a valid mobile number (7–15 digits).';
    }
    if (form.cityArea.trim().length < 2) {
      errors.cityArea = 'Please enter your city or area.';
    }
    if (!form.intendedUse) {
      errors.intendedUse = 'Please select an intended use.';
    }
    if (form.message.length > 2000) {
      errors.message = 'Message must be 2000 characters or fewer.';
    }
    return errors;
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const clientErrors = validateClient();
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      setStatus('error');
      setServerMessage('Please correct the highlighted fields below.');
      return;
    }

    setFieldErrors({});
    setStatus('submitting');
    setServerMessage('');

    const activeProduct = pickedProduct;

    try {
      const response = await apiFetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name.trim(),
          mobileNumber: form.mobileNumber.trim(),
          cityArea: form.cityArea.trim(),
          intendedUse: form.intendedUse,
          productId: activeProduct?.id ?? null,
          productSlug: activeProduct?.slug ?? null,
          productName: form.productName.trim() || activeProduct?.name || null,
          message: form.message.trim(),
          sourcePage,
          website: honeypotWebsite,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        if (data.fieldErrors) {
          setFieldErrors(data.fieldErrors);
        }
        setStatus('error');
        setServerMessage(data.error || 'Could not submit your enquiry. Please try again.');
        return;
      }

      setStatus('success');
      setEnquiryRef(data.enquiryId ?? null);
      setServerMessage(
        data.message || 'Your enquiry has been saved. The Auro Water team will follow up shortly.'
      );
      setPickedProduct(selectedProduct);
      setSelectedCategorySlug('');
      setPickerOpen(false);
      setForm({
        name: '',
        mobileNumber: '',
        cityArea: '',
        intendedUse: INTENDED_USE_OPTIONS[0],
        productName: selectedProduct?.name || '',
        message: '',
      });
    } catch {
      setStatus('error');
      setServerMessage(
        'Network error while submitting your enquiry. Please check your connection and try again.'
      );
    }
  }

  const activeWhatsappProduct = pickedProduct?.name || form.productName.trim();
  const whatsappHref = getWhatsAppHref(
    activeWhatsappProduct
      ? `Hello Auro Water, I would like details about: ${activeWhatsappProduct}`
      : 'Hello Auro Water, I would like product guidance.'
  );

  return (
    <div
      className={`rounded-2xl border border-slate-200/90 bg-white shadow-card ${
        compact ? 'p-5 sm:p-6' : 'p-6 sm:p-8'
      }`}
    >
      <div className="mb-5">
        <div className="mb-1.5 inline-flex items-center gap-1.5 rounded-full bg-[#E0F2FE] px-2.5 py-0.5 text-xs font-semibold text-[#0369A1]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#009B1C]" />
          Direct Product Enquiry
        </div>
        <h2 className="font-display text-xl font-bold text-slate-900 sm:text-2xl">{heading}</h2>
        <p className="mt-1 text-sm text-slate-600">{subheading}</p>
      </div>

      {status === 'success' && (
        <div
          role="status"
          aria-live="polite"
          className="mb-5 flex items-start gap-3 rounded-xl border border-[#009B1C]/25 bg-[#ECFDF0] p-4 text-sm text-slate-800"
        >
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#009B1C]" aria-hidden="true" />
          <div>
            <p className="font-semibold text-[#007B16]">Enquiry Submitted</p>
            <p className="mt-0.5">{serverMessage}</p>
            {enquiryRef && (
              <p className="mt-1 text-xs font-medium text-slate-600">
                Reference ID: #{enquiryRef}
              </p>
            )}
          </div>
        </div>
      )}

      {status === 'error' && serverMessage && (
        <div
          role="alert"
          className="mb-5 flex items-start gap-3 rounded-xl border border-[#FF4208]/30 bg-orange-50 p-4 text-sm text-slate-800"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#FF4208]" aria-hidden="true" />
          <div>
            <p className="font-semibold text-[#C93000]">Unable to submit enquiry</p>
            <p className="mt-0.5">{serverMessage}</p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {/* Hidden anti-spam honeypot field — never visible to real visitors */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-[9999px] h-0 w-0 overflow-hidden opacity-0"
        >
          <label htmlFor={`enq-website-${sourcePage}`}>Website</label>
          <input
            id={`enq-website-${sourcePage}`}
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            value={honeypotWebsite}
            onChange={(e) => setHoneypotWebsite(e.target.value)}
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor={`enq-name-${sourcePage}`} className="block text-xs font-semibold text-slate-700">
              Full Name <span className="text-[#FF4208]">*</span>
            </label>
            <input
              id={`enq-name-${sourcePage}`}
              name="name"
              type="text"
              required
              autoComplete="name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Your full name"
              aria-invalid={Boolean(fieldErrors.name)}
              className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0369A1] focus:outline-none focus:ring-2 focus:ring-[#0369A1]/20"
            />
            {fieldErrors.name && (
              <p className="mt-1 text-xs font-medium text-[#FF4208]">{fieldErrors.name}</p>
            )}
          </div>

          <div>
            <label htmlFor={`enq-mobile-${sourcePage}`} className="block text-xs font-semibold text-slate-700">
              Mobile Number <span className="text-[#FF4208]">*</span>
            </label>
            <input
              id={`enq-mobile-${sourcePage}`}
              name="mobileNumber"
              type="tel"
              required
              autoComplete="tel"
              value={form.mobileNumber}
              onChange={(e) => setForm({ ...form, mobileNumber: e.target.value })}
              placeholder="e.g. +91 98XXX XXXXX"
              aria-invalid={Boolean(fieldErrors.mobileNumber)}
              className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0369A1] focus:outline-none focus:ring-2 focus:ring-[#0369A1]/20"
            />
            {fieldErrors.mobileNumber && (
              <p className="mt-1 text-xs font-medium text-[#FF4208]">{fieldErrors.mobileNumber}</p>
            )}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor={`enq-city-${sourcePage}`} className="block text-xs font-semibold text-slate-700">
              City / Area <span className="text-[#FF4208]">*</span>
            </label>
            <input
              id={`enq-city-${sourcePage}`}
              name="cityArea"
              type="text"
              required
              autoComplete="address-level2"
              value={form.cityArea}
              onChange={(e) => setForm({ ...form, cityArea: e.target.value })}
              placeholder="City and locality"
              aria-invalid={Boolean(fieldErrors.cityArea)}
              className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0369A1] focus:outline-none focus:ring-2 focus:ring-[#0369A1]/20"
            />
            {fieldErrors.cityArea && (
              <p className="mt-1 text-xs font-medium text-[#FF4208]">{fieldErrors.cityArea}</p>
            )}
          </div>

          <div>
            <label htmlFor={`enq-use-${sourcePage}`} className="block text-xs font-semibold text-slate-700">
              Intended Use <span className="text-[#FF4208]">*</span>
            </label>
            <select
              id={`enq-use-${sourcePage}`}
              name="intendedUse"
              required
              value={form.intendedUse}
              onChange={(e) => setForm({ ...form, intendedUse: e.target.value })}
              aria-invalid={Boolean(fieldErrors.intendedUse)}
              className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0369A1] focus:outline-none focus:ring-2 focus:ring-[#0369A1]/20"
            >
              {INTENDED_USE_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
            {fieldErrors.intendedUse && (
              <p className="mt-1 text-xs font-medium text-[#FF4208]">{fieldErrors.intendedUse}</p>
            )}
          </div>
        </div>

        <div ref={pickerRef} className="relative">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor={`enq-product-${sourcePage}`} className="block text-xs font-semibold text-slate-700">
              Selected Product <span className="font-normal text-[#8B8B8B]">(Optional)</span>
            </label>
            <span className="text-[11px] text-slate-500">
              Filter by category or search product name
            </span>
          </div>

          <div className="mt-1.5 flex flex-col gap-2 sm:flex-row">
            <div className="relative sm:w-52 sm:shrink-0">
              <FolderOpen
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#0369A1]"
                aria-hidden="true"
              />
              <select
                aria-label="Filter product by category"
                value={selectedCategorySlug}
                onChange={(e) => {
                  setSelectedCategorySlug(e.target.value);
                  setPickerOpen(true);
                  setActiveIndex(-1);
                }}
                onFocus={() => setPickerOpen(true)}
                className="block w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-900 focus:border-[#0369A1] focus:outline-none focus:ring-2 focus:ring-[#0369A1]/20"
              >
                <option value="">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat.slug} value={cat.slug}>
                    {cat.name} ({cat.productCount})
                  </option>
                ))}
              </select>
            </div>

            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                id={`enq-product-${sourcePage}`}
                name="productName"
                type="text"
                role="combobox"
                aria-expanded={pickerOpen}
                aria-autocomplete="list"
                aria-controls={`enq-product-list-${sourcePage}`}
                value={form.productName}
                onFocus={() => setPickerOpen(true)}
                onChange={(e) => {
                  const nextVal = e.target.value;
                  setForm((prev) => ({ ...prev, productName: nextVal }));
                  if (pickedProduct && nextVal !== pickedProduct.name) {
                    setPickedProduct(null);
                  }
                  setPickerOpen(true);
                  setActiveIndex(-1);
                }}
                onKeyDown={(e) => {
                  if (!pickerOpen && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
                    setPickerOpen(true);
                    return;
                  }
                  if (!pickerOpen || visibleProducts.length === 0) {
                    if (e.key === 'Escape') setPickerOpen(false);
                    return;
                  }
                  if (e.key === 'ArrowDown') {
                    e.preventDefault();
                    setActiveIndex((prev) => (prev + 1) % visibleProducts.length);
                  } else if (e.key === 'ArrowUp') {
                    e.preventDefault();
                    setActiveIndex((prev) => (prev <= 0 ? visibleProducts.length - 1 : prev - 1));
                  } else if (e.key === 'Enter' && activeIndex >= 0 && visibleProducts[activeIndex]) {
                    e.preventDefault();
                    handleSelectProduct(visibleProducts[activeIndex]);
                  } else if (e.key === 'Escape') {
                    setPickerOpen(false);
                    setActiveIndex(-1);
                  }
                }}
                placeholder="Search product name, model, or capacity (e.g. 250 LPH RO Plant)"
                className="block w-full rounded-lg border border-slate-300 bg-slate-50/70 py-2.5 pl-9 pr-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0369A1] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0369A1]/20"
              />
              {(form.productName || pickedProduct) && (
                <button
                  type="button"
                  onClick={handleClearProduct}
                  aria-label="Clear selected product"
                  title="Clear product"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 transition-colors hover:bg-slate-200/70 hover:text-slate-700"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          {pickedProduct && (
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#0369A1]/25 bg-[#F0F9FF] px-3 py-2 text-xs">
              <div className="flex flex-wrap items-center gap-2 min-w-0">
                <span className="inline-flex items-center gap-1 rounded-full bg-[#0369A1] px-2 py-0.5 text-[10px] font-semibold text-white">
                  <Check className="h-3 w-3" aria-hidden="true" />
                  Selected
                </span>
                {pickedProduct.categoryName && (
                  <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-semibold text-[#0369A1] ring-1 ring-[#0369A1]/20">
                    {pickedProduct.categoryName}
                  </span>
                )}
                <span className="truncate font-semibold text-slate-800">{pickedProduct.name}</span>
                {pickedProduct.brandName && (
                  <span className="text-slate-500">• {pickedProduct.brandName}</span>
                )}
              </div>
              <button
                type="button"
                onClick={handleClearProduct}
                className="shrink-0 font-semibold text-[#0369A1] hover:underline"
              >
                Change
              </button>
            </div>
          )}

          {pickerOpen && (
            <div
              id={`enq-product-list-${sourcePage}`}
              role="listbox"
              aria-label="Matching catalogue products"
              className="mt-1.5 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg"
            >
              <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/90 px-3 py-2 text-[11px] text-slate-600">
                <span>
                  {catalogueLoading && products.length === 0
                    ? 'Loading catalogue products...'
                    : `${filteredProducts.length} ${filteredProducts.length === 1 ? 'product' : 'products'} found${
                        selectedCategorySlug
                          ? ` in ${categories.find((c) => c.slug === selectedCategorySlug)?.name || 'category'}`
                          : ''
                      }`}
                </span>
                <button
                  type="button"
                  onClick={() => setPickerOpen(false)}
                  className="font-semibold text-slate-500 hover:text-slate-800"
                >
                  Close
                </button>
              </div>

              {visibleProducts.length === 0 ? (
                <div className="px-4 py-4 text-xs text-slate-500">
                  {catalogueLoading && products.length === 0
                    ? 'Loading products...'
                    : 'No matching catalogue product found. You can still submit your typed product name directly to our team.'}
                </div>
              ) : (
                <ul className="max-h-64 divide-y divide-slate-100 overflow-y-auto">
                  {visibleProducts.map((product, idx) => {
                    const isSelected = pickedProduct?.slug === product.slug;
                    const isHighlighted = idx === activeIndex;
                    const priceValue = product.unitPrice ?? product.minVariantPrice;

                    return (
                      <li key={product.slug}>
                        <button
                          type="button"
                          role="option"
                          aria-selected={isSelected}
                          onClick={() => handleSelectProduct(product)}
                          className={`flex w-full items-center gap-3 px-3 py-2.5 text-left transition-colors ${
                            isHighlighted
                              ? 'bg-[#E0F2FE]/70'
                              : isSelected
                                ? 'bg-[#F0F9FF]'
                                : 'hover:bg-slate-50'
                          }`}
                        >
                          <img
                            src={product.primaryImage?.url || '/images/cat-domestic.webp'}
                            alt={product.primaryImage?.alt || product.name}
                            className="h-10 w-10 shrink-0 rounded-lg border border-slate-100 bg-white object-contain p-1"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="inline-flex rounded-full bg-[#E0F2FE] px-2 py-0.5 text-[10px] font-semibold text-[#0369A1]">
                                {product.category.name}
                              </span>
                              <span className="text-[11px] font-medium text-slate-500">
                                {product.brand.name}
                                {product.modelNumber ? ` • ${product.modelNumber}` : ''}
                              </span>
                            </div>
                            <p className="mt-0.5 truncate text-xs font-bold text-slate-900 sm:text-sm">
                              {product.name}
                            </p>
                          </div>
                          <div className="shrink-0 text-right">
                            <p className="text-xs font-bold text-[#172338]">
                              {priceValue != null ? formatInr(priceValue) : 'Enquire'}
                            </p>
                            <span className="text-[10px] font-semibold text-[#0369A1]">
                              {isSelected ? 'Selected' : 'Select'}
                            </span>
                          </div>
                        </button>
                      </li>
                    );
                  })}
                  {filteredProducts.length > visibleProducts.length && (
                    <li className="bg-slate-50 px-3 py-2 text-center text-[11px] text-slate-500">
                      Showing top {visibleProducts.length} of {filteredProducts.length} matches — type more characters to narrow down.
                    </li>
                  )}
                </ul>
              )}
            </div>
          )}
        </div>

        <div>
          <label htmlFor={`enq-message-${sourcePage}`} className="block text-xs font-semibold text-slate-700">
            Requirement Details <span className="font-normal text-[#8B8B8B]">(Optional)</span>
          </label>
          <textarea
            id={`enq-message-${sourcePage}`}
            name="message"
            rows={compact ? 2 : 3}
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            placeholder="Mention water source (borewell/municipal), approximate TDS, or spare part size..."
            className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0369A1] focus:outline-none focus:ring-2 focus:ring-[#0369A1]/20"
          />
          {fieldErrors.message && (
            <p className="mt-1 text-xs font-medium text-[#FF4208]">{fieldErrors.message}</p>
          )}
        </div>

        <div className="flex flex-col gap-2.5 pt-1 sm:flex-row sm:items-center">
          <button
            type="submit"
            disabled={status === 'submitting'}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#0369A1] px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#075985] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            <span>{status === 'submitting' ? 'Submitting Enquiry...' : 'Request Product Guidance'}</span>
          </button>

          {whatsappHref && (
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#009B1C]/30 bg-[#ECFDF0] px-4 py-3 text-sm font-semibold text-[#007B16] transition-colors hover:bg-[#009B1C] hover:text-white"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>WhatsApp</span>
            </a>
          )}
        </div>
      </form>
    </div>
  );
}
