import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { HelpCircle, Layers } from 'lucide-react';
import type { ProductCardItem, ProductDetail } from '@/lib/types';
import { useCatalogue } from '@/context/CatalogueContext';
import { siteConfig } from '@/lib/config';
import { formatInr } from '@/lib/currency';
import { usePageMeta } from '@/lib/usePageMeta';
import { JsonLd } from '@/components/JsonLd';
import { ProductReviewsSection } from '@/components/ProductReviewsSection';
import { MobileStickyCart } from '@/components/product-detail/MobileStickyCart';
import { PaymentInformation } from '@/components/product-detail/PaymentInformation';
import { ProductBreadcrumb } from '@/components/product-detail/ProductBreadcrumb';
import { ProductDetailsSkeleton } from '@/components/product-detail/ProductDetailsSkeleton';
import { ProductIdentity } from '@/components/product-detail/ProductIdentity';
import { ProductImageGallery } from '@/components/product-detail/ProductImageGallery';
import { ProductInformationTabs } from '@/components/product-detail/ProductInformationTabs';
import { ProductPrice } from '@/components/product-detail/ProductPrice';
import { ProductEmiOptions } from '@/components/product-detail/ProductEmiOptions';
import {
  ProductPurchaseActions,
  useProductAddToCart,
  type PurchaseProductPayload,
} from '@/components/product-detail/ProductPurchaseActions';
import { ProductSpecificationCards } from '@/components/product-detail/ProductSpecificationCards';
import { RelatedProducts } from '@/components/product-detail/RelatedProducts';
import type { GroupedSpecSection } from '@/components/product-detail/TechnicalSpecificationsTable';
import {
  buildProductHighlights,
  buildSpecificationCards,
  extractMaintenanceSpecs,
  formatVariantLabel,
} from '@/components/product-detail/productDetailUtils';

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
  const { getCachedProductDetail, getProductSummary, fetchProductDetail } = useCatalogue();

  const initialCached = slug ? getCachedProductDetail(slug) : null;
  const initialSummary = !initialCached && slug ? getProductSummary(slug) : null;

  const [product, setProduct] = useState<ProductDetail | null>(
    () => initialCached || (initialSummary ? buildPreviewFromSummary(initialSummary) : null)
  );
  const [loading, setLoading] = useState<boolean>(() => !initialCached && !initialSummary);
  const [error, setError] = useState<string | null>(null);
  const [selectedImgIdx, setSelectedImgIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(null);
  const purchaseActionsRef = useRef<HTMLDivElement>(null);
  const [showMobileSticky, setShowMobileSticky] = useState(false);

  useEffect(() => {
    const el = purchaseActionsRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      ([entry]) => {
        setShowMobileSticky(!entry.isIntersecting && entry.boundingClientRect.bottom < 80);
      },
      { threshold: 0.05 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [product?.slug, loading]);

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
    setQuantity(1);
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

  const positivePrice = (val: number | null | undefined): number | null =>
    typeof val === 'number' && Number.isFinite(val) && val > 0 ? val : null;

  const activePrice = activeVariant
    ? positivePrice(activeVariant.unitPrice) ??
      positivePrice(activeVariant.price) ??
      positivePrice(product?.unitPrice) ??
      null
    : positivePrice(product?.unitPrice) ?? null;
  const activeSku = activeVariant?.sku || product?.sku || null;
  const activeAvailabilityStatus =
    activeVariant?.availabilityStatus || product?.availabilityStatus || 'enquire';
  const activeVariantLabel = activeVariant ? formatVariantLabel(activeVariant) : null;
  const isUnavailable = activeAvailabilityStatus === 'out_of_stock';
  const maxQuantity =
    activeVariant?.stockQuantity && activeVariant.stockQuantity > 0
      ? Math.min(500, activeVariant.stockQuantity)
      : 500;

  useEffect(() => {
    setQuantity((prev) => Math.min(prev, maxQuantity));
  }, [maxQuantity]);

  const galleryImages = useMemo(() => {
    if (!product) return [];
    return product.images.length > 0
      ? product.images
      : [{ id: 1, url: '/images/cat-domestic.webp', alt: product.name, isPrimary: true }];
  }, [product]);

  const activeImage = galleryImages[selectedImgIdx] || galleryImages[0];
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

  const specCards = useMemo(
    () => (product ? buildSpecificationCards(product, effectiveSpecs) : []),
    [product, effectiveSpecs]
  );

  const productHighlights = useMemo(
    () => (product ? buildProductHighlights(product, effectiveSpecs) : []),
    [product, effectiveSpecs]
  );

  const maintenanceSpecs = useMemo(
    () => extractMaintenanceSpecs(effectiveSpecs),
    [effectiveSpecs]
  );

  const groupedSpecs = useMemo<GroupedSpecSection[]>(() => {
    if (!product) return [];
    const groups = new Map<string, Array<{ key: string; value: string }>>();

    const general: Array<{ key: string; value: string }> = [];
    if (activeSku) general.push({ key: 'Product Code / SKU', value: activeSku });
    if (product.modelNumber) general.push({ key: 'Model', value: product.modelNumber });
    if (activeVariantLabel) general.push({ key: 'Selected Variant', value: activeVariantLabel });
    general.push({ key: 'Brand', value: product.brand.name });
    general.push({ key: 'Category', value: product.category.name });
    groups.set('General', general);

    for (const spec of effectiveSpecs) {
      const grp = spec.group || 'Technical Details';
      if (!groups.has(grp)) groups.set(grp, []);
      groups.get(grp)!.push({ key: spec.key, value: spec.value });
    }

    return Array.from(groups.entries()).map(([groupName, rows]) => ({
      groupName,
      rows,
    }));
  }, [product, activeSku, activeVariantLabel, effectiveSpecs]);

  const productFaqs = useMemo(() => {
    if (!product) return [];
    const custom = Array.isArray(product.faqItems) ? product.faqItems : [];
    if (custom.length > 0) return custom;

    const derived: Array<{ question: string; answer: string }> = [];
    derived.push({
      question: `What is ${product.name} used for?`,
      answer:
        product.shortDescription ||
        `${product.name} is a ${product.category.name} product from ${product.brand.name}${
          product.useCases.length > 0 ? `, suited for ${product.useCases.join(', ')}` : ''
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
      answer: `You can add ${product.name} directly to your cart and order via Cash on Delivery or online payment${
        activePrice != null ? ` (listed at ${formatInr(activePrice)})` : ''
      }, or submit a product guidance enquiry to confirm site plumbing, spares compatibility, and warranty terms.`,
    });

    return derived;
  }, [product, variants, activePrice]);

  const purchasePayload = useMemo<PurchaseProductPayload | null>(() => {
    if (!product || !activeImage) return null;
    return {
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
    };
  }, [product, activeImage, activeSku, activeVariant, activeVariantLabel, activePrice]);

  const { cartState, handleAddToCart } = useProductAddToCart(
    purchasePayload,
    quantity,
    isUnavailable
  );

  if (loading) {
    return <ProductDetailsSkeleton />;
  }

  if (error) {
    return (
      <div className="min-h-[60vh] bg-white px-4 py-20">
        <div className="mx-auto max-w-xl rounded-[20px] border border-[#D6E8F5] bg-white p-8 text-center shadow-sm">
          <h1 className="font-display text-2xl font-extrabold text-[#0B2038]">
            Unable to load product
          </h1>
          <p className="mt-2 text-sm text-[#64748B]">{error}</p>
          <Link
            to="/products"
            className="mt-6 inline-flex rounded-xl bg-gradient-to-r from-[#007BFF] to-[#0056D6] px-5 py-2.5 text-sm font-bold text-white shadow-sm"
          >
            Back to Products
          </Link>
        </div>
      </div>
    );
  }

  if (!product || !purchasePayload) {
    return (
      <div className="min-h-[60vh] bg-white px-4 py-20">
        <div className="mx-auto max-w-xl rounded-[20px] border border-[#D6E8F5] bg-white p-8 text-center shadow-sm">
          <h1 className="font-display text-3xl font-extrabold text-[#0B2038]">
            Product Not Found
          </h1>
          <p className="mt-2 text-sm text-[#64748B]">
            The requested product could not be found in the {siteConfig.companyName} catalogue.
          </p>
          <Link
            to="/products"
            className="mt-6 inline-flex rounded-xl bg-gradient-to-r from-[#007BFF] to-[#0056D6] px-5 py-2.5 text-sm font-bold text-white shadow-sm"
          >
            Browse All Products
          </Link>
        </div>
      </div>
    );
  }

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
    description:
      product.geoSummary || product.description || product.shortDescription || product.name,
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

  const isHeavyUnit = useMemo(() => {
    if (!product) return false;
    const slugLower = (product.category?.slug || '').toLowerCase();
    const nameLower = (product.category?.name || '').toLowerCase();
    const pNameLower = (product.name || '').toLowerCase();
    return (
      slugLower.includes('commercial') ||
      slugLower.includes('industrial') ||
      slugLower.includes('dispenser') ||
      nameLower.includes('commercial') ||
      nameLower.includes('industrial') ||
      nameLower.includes('dispenser') ||
      /\b(\d{3,4})\s*lph\b/.test(pNameLower)
    );
  }, [product]);

  return (
    <div className="min-h-screen bg-white pb-16 lg:pb-14">
      <JsonLd data={productJsonLd} />
      <JsonLd data={breadcrumbJsonLd} />
      <JsonLd data={faqJsonLd} />

      {/* Compact Breadcrumb Navigation Bar */}
      <ProductBreadcrumb
        categoryName={product.category.name}
        categorySlug={product.category.slug}
      />

      <article className="mx-auto max-w-[1440px] px-4 pt-4 sm:px-6 sm:pt-6 lg:px-8">
        {/* TOP HERO ROW: 45.5% 3D Showroom / 54.5% Identity, Price, EMI, Key Specs & Purchase */}
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,45.5fr)_minmax(0,54.5fr)] lg:gap-8">
          {/* Left Section (45.5%) */}
          <div className="min-w-0">
            <ProductImageGallery
              images={galleryImages}
              productName={product.name}
              selectedIndex={selectedImgIdx}
              onSelectIndex={setSelectedImgIdx}
              isHeavyUnit={isHeavyUnit}
              wishlistProduct={{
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

          {/* Right Section (54.5%) */}
          <div className="min-w-0">
            <ProductIdentity
              brand={product.brand}
              category={product.category}
              name={product.name}
              modelNumber={product.modelNumber}
              sku={activeSku}
            />

            <ProductPrice price={activePrice} />

            {/* Razorpay EMI & Affordability Plans (for eligible products >= ₹3,000) */}
            <ProductEmiOptions price={activePrice} />

            {/* Interactive Variant Selector (when product has configurations) */}
            {variants.length > 0 && (
              <div className="pdp-fade-up mt-3.5 rounded-[12px] border border-[#D6E8F5] bg-white p-3.5 shadow-[0_4px_14px_-12px_rgba(0,86,214,0.18)]">
                <div className="flex items-center justify-between gap-2">
                  <div className="pdp-label flex items-center gap-1.5 font-semibold uppercase tracking-wider text-[#0056D6]">
                    <Layers className="h-3.5 w-3.5 text-[#007BFF]" aria-hidden="true" />
                    <span>Select Configuration ({variants.length})</span>
                  </div>
                  {activeVariantLabel && (
                    <span className="pdp-label truncate font-semibold text-[#0B2038]">
                      {activeVariantLabel}
                    </span>
                  )}
                </div>

                {variantAttributes.length > 0 ? (
                  <div className="mt-2.5 grid gap-2.5 sm:grid-cols-2">
                    {variantAttributes.map(([attrName, options]) => {
                      const fieldId = `variant-${attrName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
                      return (
                        <div key={attrName}>
                          <label
                            htmlFor={fieldId}
                            className="pdp-label block font-semibold uppercase tracking-wide text-[#64748B]"
                          >
                            {attrName.replace(/\s*-\s*$/, '')}
                          </label>
                          <select
                            id={fieldId}
                            value={selectedAttrs[attrName] ?? options[0]}
                            onChange={(e) => handleAttributeChange(attrName, e.target.value)}
                            className="mt-1 h-[38px] w-full rounded-[10px] border border-[#D6E8F5] bg-[#F8FBFF] px-3 text-[13px] font-semibold text-[#0B2038] transition-colors focus:border-[#007BFF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#007BFF]/20"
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
                  <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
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
                          className={`flex flex-col items-start rounded-[10px] border p-2.5 text-left transition-all ${
                            isSelected
                              ? 'border-[#007BFF] bg-[#EAF7FF]/60 ring-1 ring-[#007BFF]/25 shadow-xs'
                              : 'border-[#D6E8F5] bg-white hover:border-[#7DD3FC]'
                          }`}
                        >
                          <div className="flex w-full items-center justify-between gap-2">
                            <span className="font-display text-[13px] font-semibold text-[#0B2038]">
                              {label}
                            </span>
                            {vPrice != null && vPrice > 0 && (
                              <span className="text-[12px] font-semibold text-[#0056D6]">
                                {formatInr(vPrice)}
                              </span>
                            )}
                          </div>
                          {v.sku && (
                            <span className="mt-0.5 font-mono text-[11px] text-[#64748B]">
                              SKU: {v.sku}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Clean 2x2 Key Specifications Grid (Dynamic per Category, NO truncation) */}
            <ProductSpecificationCards specs={specCards} />

            {/* Quantity Selector + Add to Cart + Get Guidance */}
            <ProductPurchaseActions
              product={purchasePayload}
              quantity={quantity}
              maxQuantity={maxQuantity}
              isUnavailable={isUnavailable}
              onQuantityChange={setQuantity}
              onAddToCart={handleAddToCart}
              cartState={cartState}
              containerRef={purchaseActionsRef}
            />
          </div>
        </div>

        {/* Full-Width Service Information Strip below both columns */}
        <PaymentInformation />

        {/* Modern Underline Product Information Tabs */}
        <ProductInformationTabs
          productName={product.name}
          productSlug={product.slug}
          categoryName={product.category.name}
          brandName={product.brand.name}
          shortDescription={product.shortDescription}
          description={product.description}
          geoSummary={product.geoSummary}
          geoKeyFacts={product.geoKeyFacts}
          highlights={productHighlights}
          useCases={product.useCases}
          warrantyDetails={product.warrantyDetails}
          serviceDetails={product.serviceDetails}
          groupedSpecs={groupedSpecs}
          maintenanceSpecs={maintenanceSpecs}
        />

        {/* Product FAQs (Preserved AEO Accordion) */}
        {productFaqs.length > 0 && (
          <section className="mt-5 rounded-[14px] border border-[#D6E8F5] bg-white p-4 shadow-[0_6px_20px_-16px_rgba(0,86,214,0.18)] sm:mt-6 sm:p-5">
            <div className="pdp-label flex items-center gap-1.5 font-semibold uppercase tracking-wider text-[#007BFF]">
              <HelpCircle className="h-4 w-4" aria-hidden="true" />
              <span>Product Questions &amp; Answers</span>
            </div>
            <h2 className="pdp-section-heading mt-1 font-display tracking-tight text-[#0B2038]">
              Frequently Asked Questions about {product.name}
            </h2>
            <div className="mt-3 space-y-2">
              {productFaqs.map((faq, idx) => {
                const isFaqOpen = openFaqIdx === idx;
                return (
                  <div
                    key={faq.question}
                    className={`rounded-[10px] border transition-colors ${
                      isFaqOpen
                        ? 'border-[#7DD3FC] bg-[#F5FBFF]'
                        : 'border-[#D6E8F5] bg-white hover:border-[#7DD3FC]'
                    }`}
                  >
                    <button
                      type="button"
                      aria-expanded={isFaqOpen}
                      onClick={() => setOpenFaqIdx((prev) => (prev === idx ? null : idx))}
                      className="flex w-full items-center justify-between gap-4 px-3.5 py-3 text-left text-[13.5px] font-semibold leading-snug text-[#0B2038] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#007BFF] sm:px-4"
                    >
                      <span>{faq.question}</span>
                      <span
                        aria-hidden="true"
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-sm font-bold transition-transform duration-200 ${
                          isFaqOpen
                            ? 'rotate-45 bg-[#007BFF] text-white'
                            : 'bg-[#EAF7FF] text-[#0056D6]'
                        }`}
                      >
                        +
                      </span>
                    </button>
                    {isFaqOpen && (
                      <p className="pdp-body pdp-tab-enter px-3.5 pb-3.5 text-[#475569] sm:px-4">
                        {faq.answer}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Preserved Customer Reviews Section */}
        <ProductReviewsSection productSlug={product.slug} productName={product.name} />

        {/* Related Products Section */}
        <RelatedProducts
          products={product.relatedProducts}
          categoryName={product.category.name}
          categorySlug={product.category.slug}
        />
      </article>

      {/* Mobile Sticky Purchase Bar (only shown after scrolling past main purchase buttons) */}
      {showMobileSticky && (
        <MobileStickyCart
          price={activePrice}
          isUnavailable={isUnavailable}
          cartState={cartState}
          onAddToCart={handleAddToCart}
        />
      )}
    </div>
  );
}
