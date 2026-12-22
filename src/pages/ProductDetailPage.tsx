import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, HelpCircle, Layers, Shield, Wrench } from 'lucide-react';
import type { ProductCardItem, ProductDetail, ProductVariantOption } from '@/lib/types';
import { useCatalogue } from '@/context/CatalogueContext';
import { getAvailabilityLabel, siteConfig } from '@/lib/config';
import { usePageMeta } from '@/lib/usePageMeta';
import { AddToCartButton } from '@/components/AddToCartButton';
import { BrandLoader } from '@/components/BrandLoader';
import { BrandLogo } from '@/components/BrandLogo';
import { ProductCard } from '@/components/ProductCard';
import { ProductImageZoom } from '@/components/ProductImageZoom';
import { ProductReviewsSection } from '@/components/ProductReviewsSection';
import { WishlistButton } from '@/components/WishlistButton';
import { JsonLd } from '@/components/JsonLd';

function buildPreviewFromSummary(summary: ProductCardItem): ProductDetail {
  return {
    ...summary,
    useCases: summary.useCases || [],
    description: summary.shortDescription || '',
    warrantyDetails: null,
    serviceDetails: null,
    images: summary.primaryImage
      ? [{ id: 1, url: summary.primaryImage.url, alt: summary.primaryImage.alt, isPrimary: true }]
      : [],
    specifications: [],
    variants: [],
    relatedProducts: [],
  };
}

function formatVariantLabel(v: ProductVariantOption): string {
  if (v.variantName && v.variantName.trim()) return v.variantName.trim();
  const entries = Object.entries(v.attributes || {});
  if (entries.length > 0) {
    return entries.map(([k, val]) => `${k}: ${val}`).join(' • ');
  }
  return v.sku || 'Standard';
}

function mapSchemaAvailability(status: string): string {
  switch (status) {
    case 'in_stock':
      return 'https://schema.org/InStock';
    case 'made_to_order':
      return 'https://schema.org/PreOrder';
    case 'out_of_stock':
      return 'https://schema.org/OutOfStock';
    default:
      return 'https://schema.org/LimitedAvailability';
  }
}

export function ProductDetailPage() {
  const { slug = '' } = useParams();
  const navigate = useNavigate();
  const { getCachedProductDetail, getProductSummary, fetchProductDetail } = useCatalogue();

  const initialCached = slug ? getCachedProductDetail(slug) : null;
  const initialSummary = !initialCached && slug ? getProductSummary(slug) : null;

  const [product, setProduct] = useState<ProductDetail | null>(
    () => initialCached || (initialSummary ? buildPreviewFromSummary(initialSummary) : null)
  );
  const [loading, setLoading] = useState<boolean>(
    () => !initialCached && !initialSummary
  );
  const [error, setError] = useState<string | null>(null);
  const [selectedImgIdx, setSelectedImgIdx] = useState(0);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(null);
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(() => {
    if (!initialCached?.variants?.length) return 0;
    const defIdx = initialCached.variants.findIndex((v) => v.isDefault);
    return defIdx >= 0 ? defIdx : 0;
  });
  const [selectedAttrs, setSelectedAttrs] = useState<Record<string, string>>(() => {
    if (!initialCached?.variants?.length) return {};
    const defIdx = initialCached.variants.findIndex((v) => v.isDefault);
    const idx = defIdx >= 0 ? defIdx : 0;
    return { ...(initialCached.variants[idx]?.attributes || {}) };
  });

  useEffect(() => {
    let cancelled = false;
    const cached = getCachedProductDetail(slug);
    const summary = !cached ? getProductSummary(slug) : null;

    setError(null);
    setSelectedImgIdx(0);
    setOpenFaqIdx(null);

    if (cached) {
      setProduct(cached);
      setLoading(false);
      if (cached.variants && cached.variants.length > 0) {
        const defIdx = cached.variants.findIndex((v) => v.isDefault);
        const idx = defIdx >= 0 ? defIdx : 0;
        setSelectedVariantIdx(idx);
        setSelectedAttrs({ ...(cached.variants[idx]?.attributes || {}) });
      } else {
        setSelectedVariantIdx(0);
        setSelectedAttrs({});
      }
      return;
    }

    if (summary) {
      setProduct(buildPreviewFromSummary(summary));
      setLoading(false);
    } else {
      setProduct(null);
      setLoading(true);
    }
    setSelectedVariantIdx(0);
    setSelectedAttrs({});

    fetchProductDetail(slug)
      .then((data) => {
        if (!cancelled) {
          setProduct(data);
          if (data?.variants && data.variants.length > 0) {
            const defIdx = data.variants.findIndex((v) => v.isDefault);
            const idx = defIdx >= 0 ? defIdx : 0;
            setSelectedVariantIdx(idx);
            setSelectedAttrs({ ...(data.variants[idx]?.attributes || {}) });
          }
        }
      })
      .catch((err) => {
        if (!cancelled && !summary) {
          setError(err instanceof Error ? err.message : 'Unable to fetch product details.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [slug, getCachedProductDetail, getProductSummary, fetchProductDetail]);

  const variants = product?.variants || [];

  const variantAttributes = useMemo(() => {
    if (variants.length === 0) return [];
    const attrMap = new Map<string, string[]>();
    for (const v of variants) {
      for (const [k, val] of Object.entries(v.attributes || {})) {
        if (!attrMap.has(k)) attrMap.set(k, []);
        const list = attrMap.get(k)!;
        if (!list.includes(val)) list.push(val);
      }
    }
    return Array.from(attrMap.entries());
  }, [variants]);

  const activeVariant = useMemo(() => {
    if (variants.length === 0) return null;
    if (variantAttributes.length > 0) {
      const exact = variants.find((v) => {
        const entries = Object.entries(v.attributes || {});
        return entries.length > 0 && entries.every(([k, val]) => selectedAttrs[k] === val);
      });
      if (exact) return exact;
    }
    return variants[selectedVariantIdx] || variants[0];
  }, [variants, variantAttributes, selectedAttrs, selectedVariantIdx]);

  function handleAttributeChange(attrName: string, nextVal: string) {
    if (variants.length === 0) return;
    const candidate = { ...selectedAttrs, [attrName]: nextVal };
    const exactIdx = variants.findIndex((v) =>
      Object.entries(v.attributes || {}).every(([k, val]) => candidate[k] === val)
    );
    if (exactIdx >= 0) {
      setSelectedAttrs(candidate);
      setSelectedVariantIdx(exactIdx);
      return;
    }
    const fallbackIdx = variants.findIndex((v) => v.attributes?.[attrName] === nextVal);
    if (fallbackIdx >= 0) {
      setSelectedAttrs({ ...(variants[fallbackIdx].attributes || {}) });
      setSelectedVariantIdx(fallbackIdx);
    }
  }

  const effectiveSpecs = useMemo(() => {
    if (!product) return [];
    if (!activeVariant) return product.specifications;
    const attrEntries = Object.entries(activeVariant.attributes || {});
    if (attrEntries.length === 0) return product.specifications;
    return product.specifications.map((spec) => {
      const normalizedKey = spec.key.replace(/\s*-\s*$/, '').trim().toUpperCase();
      for (const [attrName, attrVal] of attrEntries) {
        if (normalizedKey === attrName.replace(/\s*-\s*$/, '').trim().toUpperCase()) {
          return { ...spec, value: attrVal };
        }
      }
      return spec;
    });
  }, [product, activeVariant]);

  const activePrice = activeVariant
    ? activeVariant.unitPrice ?? activeVariant.price ?? product?.unitPrice ?? null
    : product?.unitPrice ?? null;
  const activeSku = activeVariant?.sku || product?.sku || null;
  const activeAvailabilityStatus =
    activeVariant?.availabilityStatus || product?.availabilityStatus || 'enquire';
  const activeVariantLabel = activeVariant ? formatVariantLabel(activeVariant) : null;

  const primaryImageUrl = product?.images?.[0]?.url || '/images/cat-domestic.webp';

  usePageMeta(
    product
      ? product.metaTitle || `${product.name} — ${product.category.name}`
      : 'Product Details',
    product?.metaDescription ||
    product?.shortDescription ||
    'View product specifications, configurations, and Cash on Delivery checkout options at Auro Water.',
    product ? `/products/${product.slug}` : undefined,
    { ogType: 'product', ogImage: primaryImageUrl }
  );

  const groupedSpecs = useMemo(() => {
    if (!product) return [];
    const groups = new Map<string, Array<{ key: string; value: string }>>();

    const general: Array<{ key: string; value: string }> = [];
    if (activeSku) general.push({ key: 'Product Code / SKU', value: activeSku });
    if (product.modelNumber) general.push({ key: 'Model', value: product.modelNumber });
    if (activeVariantLabel) general.push({ key: 'Selected Variant', value: activeVariantLabel });
    general.push({ key: 'Brand', value: product.brand.name });
    general.push({ key: 'Category', value: product.category.name });
    general.push({
      key: 'Availability',
      value: getAvailabilityLabel(activeAvailabilityStatus).label,
    });
    groups.set('General', general);

    for (const spec of effectiveSpecs) {
      const grp = spec.group || 'General';
      if (!groups.has(grp)) groups.set(grp, []);
      groups.get(grp)!.push({ key: spec.key, value: spec.value });
    }

    return Array.from(groups.entries());
  }, [product, activeSku, activeVariantLabel, activeAvailabilityStatus, effectiveSpecs]);

  // AEO: Combine admin-supplied product FAQs with factual auto-derived FAQs from verified product fields
  const productFaqs = useMemo(() => {
    if (!product) return [];
    const custom = Array.isArray(product.faqItems) ? product.faqItems : [];
    if (custom.length > 0) return custom;

    const derived: Array<{ question: string; answer: string }> = [];
    derived.push({
      question: `What is ${product.name} used for?`,
      answer:
        product.shortDescription ||
        `${product.name} is a ${product.category.name} product from ${product.brand.name}${product.useCases.length > 0 ? `, suited for ${product.useCases.join(', ')}` : ''
        }.`,
    });

    if (variants.length > 0) {
      derived.push({
        question: `What variants or configurations are available for ${product.name}?`,
        answer: `${product.name} is available in ${variants.length} configurations: ${variants
          .map((v) => `${formatVariantLabel(v)}${v.sku ? ` (SKU ${v.sku})` : ''}`)
          .join('; ')}.`,
      });
    }

    derived.push({
      question: `How can I order ${product.name} or confirm installation & warranty details?`,
      answer: `You can add ${product.name} directly to your cart and order via Cash on Delivery or online payment${activePrice != null ? ` (listed at ₹${activePrice.toLocaleString('en-IN')})` : ''
        }, or submit a product guidance enquiry to confirm site plumbing, spares compatibility, and warranty terms.`,
    });

    return derived;
  }, [product, variants, activePrice]);

  if (loading) {
    return (
      <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-8">
        <BrandLoader label="Loading product details..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-slate-950">Unable to load product</h1>
        <p className="mt-2 text-sm text-slate-600">{error}</p>
        <Link
          to="/products"
          className="mt-6 inline-flex rounded-lg bg-[#0369A1] px-5 py-2.5 text-sm font-semibold text-white"
        >
          Back to Products
        </Link>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="font-display text-3xl font-bold text-slate-950">Product Not Found</h1>
        <p className="mt-2 text-sm text-slate-600">
          The requested product could not be found in the Auro Water catalogue.
        </p>
        <Link
          to="/products"
          className="mt-6 inline-flex rounded-lg bg-[#0369A1] px-5 py-2.5 text-sm font-semibold text-white"
        >
          Browse All Products
        </Link>
      </div>
    );
  }

  const availability = getAvailabilityLabel(activeAvailabilityStatus);
  const galleryImages =
    product.images.length > 0
      ? product.images
      : [{ id: 1, url: '/images/cat-domestic.webp', alt: product.name, isPrimary: true }];
  const activeImage = galleryImages[selectedImgIdx] || galleryImages[0];

  const pricedVariants = variants
    .map((v) => v.unitPrice ?? v.price)
    .filter((p): p is number => typeof p === 'number' && p > 0);

  const offersJsonLd =
    pricedVariants.length > 1
      ? {
        '@type': 'AggregateOffer',
        priceCurrency: 'INR',
        lowPrice: Math.min(...pricedVariants),
        highPrice: Math.max(...pricedVariants),
        offerCount: pricedVariants.length,
        availability: mapSchemaAvailability(activeAvailabilityStatus),
      }
      : activePrice != null
        ? {
          '@type': 'Offer',
          priceCurrency: 'INR',
          price: activePrice,
          availability: mapSchemaAvailability(activeAvailabilityStatus),
          url: `${siteConfig.siteUrl}/products/${product.slug}`,
        }
        : undefined;

  const additionalProperties = [
    ...effectiveSpecs.slice(0, 20).map((s) => ({
      '@type': 'PropertyValue',
      name: s.key,
      value: s.value,
    })),
    ...(Array.isArray(product.geoKeyFacts)
      ? product.geoKeyFacts.slice(0, 10).map((fact, idx) => ({
        '@type': 'PropertyValue',
        name: `Key Fact ${idx + 1}`,
        value: fact,
      }))
      : []),
  ];

  const productJsonLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.geoSummary || product.description || product.shortDescription || product.name,
    category: product.category.name,
    image: galleryImages.map((img) =>
      img.url.startsWith('http') ? img.url : `${siteConfig.siteUrl}${img.url}`
    ),
    brand: { '@type': 'Brand', name: product.brand.name },
    ...(activeSku ? { sku: activeSku } : {}),
    ...(product.modelNumber ? { mpn: product.modelNumber } : {}),
    ...(offersJsonLd ? { offers: offersJsonLd } : {}),
    ...(product.geoRegions ? { areaServed: product.geoRegions } : {}),
    ...(additionalProperties.length > 0 ? { additionalProperty: additionalProperties } : {}),
    url: `${siteConfig.siteUrl}/products/${product.slug}`,
  };

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${siteConfig.siteUrl}/` },
      { '@type': 'ListItem', position: 2, name: 'Products', item: `${siteConfig.siteUrl}/products` },
      {
        '@type': 'ListItem',
        position: 3,
        name: product.category.name,
        item: `${siteConfig.siteUrl}/categories/${product.category.slug}`,
      },
      {
        '@type': 'ListItem',
        position: 4,
        name: product.name,
        item: `${siteConfig.siteUrl}/products/${product.slug}`,
      },
    ],
  };

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: productFaqs.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: { '@type': 'Answer', text: f.answer },
    })),
  };

  return (
    <>
      <JsonLd data={productJsonLd} />
      <JsonLd data={breadcrumbJsonLd} />
      <JsonLd data={faqJsonLd} />

      <div className="mx-auto max-w-[1440px] px-4 pt-2 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-white px-3.5 py-2.5 sm:px-4 sm:py-3">
          <nav aria-label="Breadcrumb" className="hidden flex-wrap items-center gap-1.5 text-xs text-slate-500 md:flex">
            <Link to="/" className="hover:text-[#0369A1]">
              Home
            </Link>
            <span>/</span>
            <Link to="/products" className="hover:text-[#0369A1]">
              Products
            </Link>
            <span>/</span>
            <Link to={`/categories/${product.category.slug}`} className="hover:text-[#0369A1]">
              {product.category.name}
            </Link>
            <span>/</span>
            <span className="font-medium text-slate-900">{product.name}</span>
          </nav>

          <button
            type="button"
            onClick={() => {
              const historyIdx = (window.history.state as { idx?: number } | null)?.idx;
              if (typeof historyIdx === 'number' && historyIdx > 0) {
                navigate(-1);
              } else {
                navigate('/products');
              }
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#172338] transition-colors hover:border-[#0369A1] hover:text-[#0369A1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Listing</span>
          </button>

          <Link
            to={`/categories/${product.category.slug}`}
            className="truncate text-xs font-semibold text-[#0369A1] hover:underline md:hidden"
          >
            {product.category.name}
          </Link>
        </div>
      </div>

      <article className="mx-auto max-w-[1440px] px-4 pt-4 pb-6 sm:px-6 sm:pt-5 sm:pb-8 lg:px-8">
        <div className="grid items-start gap-8 lg:grid-cols-12 lg:gap-10">
          {/* LEFT: Sticky Image Gallery + Cart & Wishlist Actions */}
          <div className="min-w-0 lg:sticky lg:top-44 lg:z-30 lg:col-span-5">
            <div className="flex flex-col-reverse gap-3 sm:flex-row">
              <div className="flex gap-2.5 overflow-x-auto pb-1 sm:w-20 sm:flex-col sm:overflow-visible sm:pb-0">
                {galleryImages.map((img, idx) => (
                  <button
                    key={img.id}
                    type="button"
                    onClick={() => setSelectedImgIdx(idx)}
                    aria-label={`View image ${idx + 1} of ${product.name}`}
                    className={`h-16 w-16 shrink-0 overflow-hidden rounded-xl border bg-white p-1 transition-all sm:h-20 sm:w-20 ${idx === selectedImgIdx
                        ? 'border-[#0369A1] ring-2 ring-[#0369A1]/20'
                        : 'border-slate-200 hover:border-slate-300'
                      }`}
                  >
                    <img src={img.url} alt={img.alt} className="h-full w-full object-contain" />
                  </button>
                ))}
              </div>

              <div className="relative min-w-0 flex-1">
                <ProductImageZoom src={activeImage.url} alt={activeImage.alt} />
                <div className="absolute right-3 top-3 z-20">
                  <WishlistButton
                    variant="icon"
                    product={{
                      slug: product.slug,
                      name: product.name,
                      sku: activeSku,
                      categoryName: product.category.name,
                      brandName: product.brand.name,
                      imageUrl: activeImage.url,
                      imageAlt: activeImage.alt,
                      unitPrice: activePrice,
                    }}
                  />
                </div>
              </div>
            </div>

            <div className="mt-5 space-y-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
              {activeVariantLabel && (
                <div className="rounded-lg border border-[#0369A1]/20 bg-[#E0F2FE]/70 px-3 py-2 text-xs text-[#075985]">
                  Selected Configuration: <strong>{activeVariantLabel}</strong>
                </div>
              )}

              <AddToCartButton
                variant="full"
                product={{
                  slug: product.slug,
                  name: product.name,
                  sku: activeSku,
                  variantId: activeVariant?.id ?? null,
                  variantSku: activeVariant?.sku ?? null,
                  variantLabel: activeVariantLabel,
                  categoryName: product.category.name,
                  brandName: product.brand.name,
                  imageUrl: activeImage.url,
                  imageAlt: activeImage.alt,
                  unitPrice: activePrice,
                }}
              />
            </div>
          </div>

          {/* RIGHT: Product Header, Variants, AEO Quick Summary, Highlights, Overview & Specs */}
          <div className="min-w-0 space-y-6 sm:space-y-8 lg:col-span-7">
            <div className="border-b border-slate-200 pb-6">
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  to={`/brands/${product.brand.slug}`}
                  className="inline-flex items-center gap-2 rounded-full bg-slate-100 py-1 pl-2 pr-3 text-xs font-semibold text-slate-800 transition-colors hover:bg-[#E0F2FE] hover:text-[#0369A1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1] focus-visible:ring-offset-2"
                >
                  <BrandLogo
                    slug={product.brand.slug}
                    name={product.brand.name}
                    size="xs"
                    bordered={false}
                  />
                  <span>{product.brand.name}</span>
                </Link>
                <Link
                  to={`/categories/${product.category.slug}`}
                  className="rounded-full bg-[#E0F2FE] px-3 py-1 text-xs font-semibold text-[#0369A1]"
                >
                  {product.category.name}
                </Link>
                <span className="rounded-full bg-[#ECFDF0] px-3 py-1 text-xs font-semibold text-[#007B16]">
                  {availability.label}
                </span>
              </div>

              <h1 className="mt-3.5 break-words font-display text-lg font-bold tracking-tight text-slate-800 sm:mt-4 sm:text-3xl sm:text-slate-950">
                {product.name}
              </h1>

              {(product.modelNumber || activeSku) && (
                <p className="mt-1 text-xs font-medium text-slate-500 sm:text-sm sm:text-[#8B8B8B]">
                  {product.modelNumber ? (
                    <>
                      Model: <span className="text-slate-600 sm:text-slate-700">{product.modelNumber}</span>
                    </>
                  ) : null}
                  {product.modelNumber && activeSku ? ' • ' : ''}
                  {activeSku ? `Code / SKU: ${activeSku}` : ''}
                </p>
              )}

              <div className="mt-3 flex flex-wrap items-baseline gap-2 sm:mt-4">
                {activePrice != null ? (
                  <>
                    <span className="font-display text-xl font-bold text-[#334155] sm:text-2xl sm:text-[#172338]">
                      ₹{activePrice.toLocaleString('en-IN')}
                    </span>
                    <span className="text-xs font-medium text-[#007B16]">
                      (Inclusive of GST)
                    </span>
                  </>
                ) : (
                  <>
                    <span className="font-display text-xl font-bold text-slate-900">
                      Price confirmed on enquiry / checkout
                    </span>
                    <span className="text-xs font-medium text-[#8B8B8B]">(COD supported)</span>
                  </>
                )}
              </div>

              {/* Interactive Variant Selector */}
              {variants.length > 0 && (
                <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-700">
                    <Layers className="h-4 w-4 text-[#0369A1]" aria-hidden="true" />
                    <span>Select Configuration / Variant ({variants.length})</span>
                  </div>
                  {variantAttributes.length > 0 ? (
                    <div className="mt-3 grid gap-3 sm:grid-cols-2">
                      {variantAttributes.map(([attrName, options]) => {
                        const fieldId = `variant-${attrName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
                        return (
                          <div key={attrName}>
                            <label
                              htmlFor={fieldId}
                              className="block text-xs font-semibold uppercase tracking-wide text-slate-600"
                            >
                              {attrName.replace(/\s*-\s*$/, '')}
                            </label>
                            <select
                              id={fieldId}
                              value={selectedAttrs[attrName] ?? options[0]}
                              onChange={(e) => handleAttributeChange(attrName, e.target.value)}
                              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-900 shadow-sm focus:border-[#0369A1] focus:outline-none focus:ring-2 focus:ring-[#0369A1]/20"
                            >
                              {options.map((opt) => (
                                <option key={opt} value={opt}>
                                  {opt}
                                </option>
                              ))}
                            </select>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                      {variants.map((v, idx) => {
                        const isSelected = idx === selectedVariantIdx;
                        const label = formatVariantLabel(v);
                        const vPrice = v.unitPrice ?? v.price;
                        return (
                          <button
                            key={v.sku || idx}
                            type="button"
                            onClick={() => setSelectedVariantIdx(idx)}
                            aria-pressed={isSelected}
                            className={`flex flex-col items-start rounded-xl border p-3 text-left transition-all ${isSelected
                                ? 'border-[#0369A1] bg-white ring-2 ring-[#0369A1]/20 shadow-sm'
                                : 'border-slate-200 bg-white hover:border-[#0369A1]/40'
                              }`}
                          >
                            <div className="flex w-full items-center justify-between gap-2">
                              <span className="font-display text-sm font-bold text-slate-900">{label}</span>
                              {vPrice != null && vPrice > 0 && (
                                <span className="text-xs font-bold text-[#0369A1]">
                                  ₹{vPrice.toLocaleString('en-IN')}
                                </span>
                              )}
                            </div>
                            {v.sku && (
                              <span className="mt-1 font-mono text-[11px] text-slate-500">SKU: {v.sku}</span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* AEO & GEO Quick Answer Summary */}
            <section
              aria-label="Quick product summary"
              className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5"
            >
              <h2 className="font-display text-sm font-bold uppercase tracking-wider text-[#0369A1]">
                At a Glance
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-700 sm:text-slate-800">
                {product.geoSummary ||
                  product.shortDescription ||
                  `${product.name} by ${product.brand.name} is categorized under ${product.category.name}.`}
              </p>
              {Array.isArray(product.geoKeyFacts) && product.geoKeyFacts.length > 0 && (
                <ul className="mt-3 space-y-1.5 border-t border-[#0369A1]/10 pt-3 text-xs text-slate-700">
                  {product.geoKeyFacts.map((fact, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#009B1C]" aria-hidden="true" />
                      <span>{fact}</span>
                    </li>
                  ))}
                </ul>
              )}
              <dl className="mt-3 grid gap-3 border-t border-[#0369A1]/10 pt-3 text-xs sm:grid-cols-3">
                <div>
                  <dt className="font-semibold text-slate-500">Category</dt>
                  <dd className="mt-0.5 font-semibold text-slate-900">{product.category.name}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-slate-500">Brand</dt>
                  <dd className="mt-0.5 font-semibold text-slate-900">{product.brand.name}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-slate-500">
                    {product.geoRegions ? 'Service Regions' : 'Primary Applications'}
                  </dt>
                  <dd className="mt-0.5 font-semibold text-slate-900">
                    {product.geoRegions ||
                      (product.useCases.length > 0 ? product.useCases.slice(0, 3).join(', ') : product.category.name)}
                  </dd>
                </div>
              </dl>
            </section>

            {(product.useCases.length > 0 || product.specifications.length > 0) && (
              <section className="grid gap-3 border-b border-slate-200 pb-6 sm:grid-cols-12">
                <h2 className="text-sm font-semibold text-[#8B8B8B] sm:col-span-3">Highlights</h2>
                <ul className="space-y-2 text-sm text-slate-800 sm:col-span-9">
                  {effectiveSpecs.map((spec) => (
                    <li key={spec.id} className="flex items-start gap-2">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0369A1]" />
                      <span>
                        <strong className="font-semibold text-slate-900">{spec.key}:</strong>{' '}
                        {spec.value}
                      </span>
                    </li>
                  ))}
                  {product.useCases.map((uc) => (
                    <li key={uc} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#009B1C]" />
                      <span>Suitable for {uc}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {(product.description || product.shortDescription) && (
              <section className="grid gap-3 border-b border-slate-200 pb-6 sm:grid-cols-12">
                <h2 className="text-sm font-semibold text-[#8B8B8B] sm:col-span-3">Overview</h2>
                <div className="space-y-2 text-sm leading-relaxed text-slate-700 sm:col-span-9">
                  {product.shortDescription && (
                    <p className="font-medium text-slate-900">{product.shortDescription}</p>
                  )}
                  {product.description && (
                    <p className="whitespace-pre-line">{product.description}</p>
                  )}
                </div>
              </section>
            )}

            {(product.warrantyDetails || product.serviceDetails) && (
              <section className="grid gap-4 sm:grid-cols-2">
                {product.warrantyDetails && (
                  <div className="rounded-xl border border-slate-200 bg-white p-4">
                    <div className="flex items-center gap-2 text-sm font-medium text-slate-800">
                      <Shield className="h-4 w-4 text-[#0369A1]" />
                      <span>Warranty Details</span>
                    </div>
                    <p className="mt-1.5 text-sm text-slate-600">{product.warrantyDetails}</p>
                  </div>
                )}
                {product.serviceDetails && (
                  <div className="rounded-xl border border-slate-200 bg-white p-4">
                    <div className="flex items-center gap-2 text-sm font-medium text-slate-800">
                      <Wrench className="h-4 w-4 text-[#009B1C]" />
                      <span>Service &amp; Installation</span>
                    </div>
                    <p className="mt-1.5 text-sm text-slate-600">{product.serviceDetails}</p>
                  </div>
                )}
              </section>
            )}

            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
              <div className="border-b border-slate-200 bg-slate-50/80 px-4 py-3 sm:px-6 sm:py-4">
                <h2 className="font-display text-base font-medium text-slate-800 sm:text-xl sm:text-slate-900">Specifications</h2>
              </div>

              <div className="divide-y divide-slate-200">
                {groupedSpecs.map(([groupName, rows]) => (
                  <div key={groupName} className="px-4 py-4 sm:px-6 sm:py-5">
                    <h3 className="mb-3 font-display text-base font-medium text-slate-800">
                      {groupName}
                    </h3>
                    <dl className="divide-y divide-slate-100">
                      {rows.map((row) => (
                        <div
                          key={`${groupName}-${row.key}`}
                          className="grid gap-1 py-2.5 text-sm sm:grid-cols-12 sm:gap-4"
                        >
                          <dt className="break-words font-medium text-[#8B8B8B] sm:col-span-4">{row.key}</dt>
                          <dd className="break-words font-medium text-slate-900 sm:col-span-8">{row.value}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                ))}
              </div>
            </section>

            {/* AEO: Product Questions & Direct Answers */}
            <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
              <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-[#0369A1]">
                <HelpCircle className="h-4 w-4" aria-hidden="true" />
                <span>Product Questions &amp; Answers</span>
              </div>
              <h2 className="mt-1.5 font-display text-lg font-medium leading-snug text-slate-800 sm:text-xl">
                Frequently Asked Questions about {product.name}
              </h2>
              <div className="mt-4 space-y-2.5 sm:space-y-3">
                {productFaqs.map((faq, idx) => {
                  const isFaqOpen = openFaqIdx === idx;
                  return (
                    <div
                      key={faq.question}
                      className={`rounded-xl border transition-colors ${
                        isFaqOpen
                          ? 'border-[#0369A1]/40 bg-[#F8FBFF]'
                          : 'border-slate-200 bg-slate-50/60 hover:border-[#0369A1]/30'
                      }`}
                    >
                      <button
                        type="button"
                        aria-expanded={isFaqOpen}
                        onClick={() => setOpenFaqIdx((prev) => (prev === idx ? null : idx))}
                        className="flex w-full items-center justify-between gap-4 p-3.5 text-left text-sm font-normal leading-snug text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1] focus-visible:ring-inset sm:p-4"
                      >
                        <span>{faq.question}</span>
                        <span
                          aria-hidden="true"
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-sm font-normal transition-transform ${
                            isFaqOpen
                              ? 'rotate-45 bg-[#E0F2FE] text-[#0369A1]'
                              : 'bg-white text-slate-600'
                          }`}
                        >
                          +
                        </span>
                      </button>
                      {isFaqOpen && (
                        <p className="px-4 pb-4 text-sm leading-relaxed text-slate-600">
                          {faq.answer}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        </div>

        <ProductReviewsSection productSlug={product.slug} productName={product.name} />

        {product.relatedProducts.length > 0 && (
          <section className="mt-10 border-t border-slate-200 pt-8 sm:mt-16 sm:pt-12">
            <div className="mb-4 flex items-center justify-between gap-3 sm:mb-6 sm:items-end">
              <h2 className="font-display text-lg font-bold text-slate-800 sm:text-2xl sm:text-slate-950">
                More in {product.category.name}
              </h2>
              <Link
                to={`/categories/${product.category.slug}`}
                className="shrink-0 whitespace-nowrap text-xs font-semibold text-[#0369A1] hover:underline sm:text-sm"
              >
                View all &rarr;
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-2.5 sm:gap-6 lg:grid-cols-4">
              {product.relatedProducts.map((rel) => (
                <ProductCard key={rel.slug} product={rel} />
              ))}
            </div>
          </section>
        )}
      </article>
    </>
  );
}
