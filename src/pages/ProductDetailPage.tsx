import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Banknote, CheckCircle2, MessageSquare, Shield, Wrench } from 'lucide-react';
import { getProductBySlugLocal } from '@/lib/catalogueData';
import { getAvailabilityLabel, siteConfig } from '@/lib/config';
import { usePageMeta } from '@/lib/usePageMeta';
import { AddToCartButton } from '@/components/AddToCartButton';
import { BrandLogo } from '@/components/BrandLogo';
import { EnquiryForm } from '@/components/EnquiryForm';
import { ProductCard } from '@/components/ProductCard';
import { JsonLd } from '@/components/JsonLd';

export function ProductDetailPage() {
  const { slug = '' } = useParams();
  const product = getProductBySlugLocal(slug);
  const [selectedImgIdx, setSelectedImgIdx] = useState(0);

  usePageMeta(
    product ? `${product.name} — ${product.category.name}` : 'Product Not Found',
    product?.shortDescription || 'View product specifications and enquiry options at Auro Water.',
    product ? `/products/${product.slug}` : undefined
  );

  // Group specifications by spec.group for clean structured sections
  const groupedSpecs = useMemo(() => {
    if (!product) return [];
    const groups = new Map<string, Array<{ key: string; value: string }>>();

    // Always include core General identifiers first
    const general: Array<{ key: string; value: string }> = [];
    if (product.sku) general.push({ key: 'Product Code / SKU', value: product.sku });
    if (product.modelNumber) general.push({ key: 'Model', value: product.modelNumber });
    general.push({ key: 'Brand', value: product.brand.name });
    general.push({ key: 'Category', value: product.category.name });
    general.push({
      key: 'Availability',
      value: getAvailabilityLabel(product.availabilityStatus).label,
    });
    groups.set('General', general);

    for (const spec of product.specifications) {
      const grp = spec.group || 'General';
      if (!groups.has(grp)) groups.set(grp, []);
      groups.get(grp)!.push({ key: spec.key, value: spec.value });
    }

    return Array.from(groups.entries());
  }, [product]);

  if (!product) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="font-display text-3xl font-bold text-slate-950">Product Not Found</h1>
        <p className="mt-2 text-sm text-slate-600">
          The requested product could not be found in the Auro Water catalogue.
        </p>
        <Link
          to="/products"
          className="mt-6 inline-flex rounded-lg bg-[#0061FE] px-5 py-2.5 text-sm font-semibold text-white"
        >
          Browse All Products
        </Link>
      </div>
    );
  }

  const availability = getAvailabilityLabel(product.availabilityStatus);
  const galleryImages =
    product.images.length > 0
      ? product.images
      : [{ id: 1, url: '/images/cat-domestic.jpg', alt: product.name, isPrimary: true }];
  const activeImage = galleryImages[selectedImgIdx] || galleryImages[0];

  const productJsonLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description || product.shortDescription || product.name,
    category: product.category.name,
    brand: { '@type': 'Brand', name: product.brand.name },
    ...(product.sku ? { sku: product.sku } : {}),
    ...(product.modelNumber ? { mpn: product.modelNumber } : {}),
    url: `${siteConfig.siteUrl}/products/${product.slug}`,
  };

  return (
    <>
      <JsonLd data={productJsonLd} />

      {/* Breadcrumb Bar */}
      <div className="border-b border-slate-200 bg-slate-50/70">
        <div className="mx-auto max-w-[1440px] px-4 py-3.5 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
            <Link to="/" className="hover:text-[#0061FE]">
              Home
            </Link>
            <span>/</span>
            <Link to="/products" className="hover:text-[#0061FE]">
              Products
            </Link>
            <span>/</span>
            <Link to={`/categories/${product.category.slug}`} className="hover:text-[#0061FE]">
              {product.category.name}
            </Link>
            <span>/</span>
            <span className="font-medium text-slate-900">{product.name}</span>
          </nav>
        </div>
      </div>

      {/* Main Split Product Layout (Sticky Left Gallery + Scrollable Right Details) */}
      <article className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid items-start gap-10 lg:grid-cols-12">
          {/* LEFT: Sticky Image Gallery + Primary CTAs */}
          <div className="lg:sticky lg:top-24 lg:col-span-5">
            <div className="flex flex-col-reverse gap-3 sm:flex-row">
              {/* Vertical Thumbnail Strip */}
              <div className="flex gap-2.5 sm:w-20 sm:flex-col">
                {galleryImages.map((img, idx) => (
                  <button
                    key={img.id}
                    type="button"
                    onClick={() => setSelectedImgIdx(idx)}
                    aria-label={`View image ${idx + 1} of ${product.name}`}
                    className={`h-16 w-16 shrink-0 overflow-hidden rounded-xl border bg-white p-1 transition-all sm:h-20 sm:w-20 ${
                      idx === selectedImgIdx
                        ? 'border-[#0061FE] ring-2 ring-[#0061FE]/20'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <img src={img.url} alt={img.alt} className="h-full w-full object-contain" />
                  </button>
                ))}
              </div>

              {/* Main Image Frame */}
              <div className="relative flex-1 overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                {product.sku && (
                  <span className="absolute left-4 top-4 z-10 rounded-md bg-slate-100 px-2.5 py-1 font-mono text-xs font-semibold text-slate-700">
                    {product.sku}
                  </span>
                )}
                <img
                  src={activeImage.url}
                  alt={activeImage.alt}
                  className="aspect-[4/3] w-full rounded-xl object-contain"
                />
              </div>
            </div>

            {/* Action Buttons Below Gallery */}
            <div className="mt-5 space-y-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
              <AddToCartButton
                variant="full"
                product={{
                  slug: product.slug,
                  name: product.name,
                  sku: product.sku,
                  categoryName: product.category.name,
                  brandName: product.brand.name,
                  imageUrl: activeImage.url,
                  imageAlt: activeImage.alt,
                }}
              />

              <a
                href="#product-enquiry"
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-[#009B1C] bg-white px-5 py-3 text-sm font-semibold text-[#007B16] transition-colors hover:bg-[#009B1C] hover:text-white"
              >
                <MessageSquare className="h-4 w-4" aria-hidden="true" />
                <span>Enquire About This Product</span>
              </a>

              <div className="flex items-center justify-center gap-2 pt-1 text-xs font-medium text-slate-600">
                <Banknote className="h-4 w-4 text-[#009B1C]" aria-hidden="true" />
                <span>Cash on Delivery (COD) available at checkout</span>
              </div>
            </div>
          </div>

          {/* RIGHT: Product Header, Highlights, Overview, Grouped Specifications & Enquiry */}
          <div className="space-y-8 lg:col-span-7">
            {/* Title, Brand & Availability Header */}
            <div className="border-b border-slate-200 pb-6">
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  to={`/brands/${product.brand.slug}`}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-800 hover:border-[#0061FE]"
                >
                  <BrandLogo slug={product.brand.slug} name={product.brand.name} size="sm" />
                  <span>{product.brand.name}</span>
                </Link>
                <Link
                  to={`/categories/${product.category.slug}`}
                  className="rounded-full bg-[#EEF4FF] px-3 py-1 text-xs font-semibold text-[#0061FE]"
                >
                  {product.category.name}
                </Link>
                <span className="rounded-full bg-[#ECFDF0] px-3 py-1 text-xs font-semibold text-[#007B16]">
                  {availability.label}
                </span>
              </div>

              <h1 className="mt-4 font-display text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
                {product.name}
              </h1>

              {product.modelNumber && (
                <p className="mt-1 text-sm font-medium text-[#8B8B8B]">
                  Model: <span className="text-slate-700">{product.modelNumber}</span>
                  {product.sku ? ` • Code: ${product.sku}` : ''}
                </p>
              )}

              <div className="mt-4 flex flex-wrap items-baseline gap-2">
                <span className="font-display text-xl font-bold text-slate-900">
                  Price confirmed on enquiry / checkout
                </span>
                <span className="text-xs font-medium text-[#8B8B8B]">
                  (GST invoice &amp; COD supported)
                </span>
              </div>
            </div>

            {/* Highlights Row (2-column label + bullet list) */}
            {(product.useCases.length > 0 || product.specifications.length > 0) && (
              <section className="grid gap-3 border-b border-slate-200 pb-6 sm:grid-cols-12">
                <h2 className="text-sm font-semibold text-[#8B8B8B] sm:col-span-3">Highlights</h2>
                <ul className="space-y-2 text-sm text-slate-800 sm:col-span-9">
                  {product.specifications.map((spec) => (
                    <li key={spec.id} className="flex items-start gap-2">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0061FE]" />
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

            {/* Overview / Note Row */}
            {(product.description || product.shortDescription) && (
              <section className="grid gap-3 border-b border-slate-200 pb-6 sm:grid-cols-12">
                <h2 className="text-sm font-semibold text-[#8B8B8B] sm:col-span-3">Overview</h2>
                <div className="space-y-2 text-sm leading-relaxed text-slate-700 sm:col-span-9">
                  {product.shortDescription && (
                    <p className="font-medium text-slate-900">{product.shortDescription}</p>
                  )}
                  {product.description && <p className="whitespace-pre-line">{product.description}</p>}
                </div>
              </section>
            )}

            {/* Warranty & Service Row (Optional) */}
            {(product.warrantyDetails || product.serviceDetails) && (
              <section className="grid gap-4 sm:grid-cols-2">
                {product.warrantyDetails && (
                  <div className="rounded-xl border border-slate-200 bg-white p-4">
                    <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                      <Shield className="h-4 w-4 text-[#0061FE]" />
                      <span>Warranty Details</span>
                    </div>
                    <p className="mt-1.5 text-sm text-slate-600">{product.warrantyDetails}</p>
                  </div>
                )}
                {product.serviceDetails && (
                  <div className="rounded-xl border border-slate-200 bg-white p-4">
                    <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                      <Wrench className="h-4 w-4 text-[#009B1C]" />
                      <span>Service &amp; Installation</span>
                    </div>
                    <p className="mt-1.5 text-sm text-slate-600">{product.serviceDetails}</p>
                  </div>
                )}
              </section>
            )}

            {/* Grouped Specifications Table Card */}
            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
              <div className="border-b border-slate-200 bg-slate-50/80 px-6 py-4">
                <h2 className="font-display text-xl font-bold text-slate-950">Specifications</h2>
              </div>

              <div className="divide-y divide-slate-200">
                {groupedSpecs.map(([groupName, rows]) => (
                  <div key={groupName} className="px-6 py-5">
                    <h3 className="mb-3 font-display text-base font-bold text-slate-900">
                      {groupName}
                    </h3>
                    <dl className="divide-y divide-slate-100">
                      {rows.map((row) => (
                        <div
                          key={`${groupName}-${row.key}`}
                          className="grid gap-1 py-2.5 text-sm sm:grid-cols-12 sm:gap-4"
                        >
                          <dt className="font-medium text-[#8B8B8B] sm:col-span-4">{row.key}</dt>
                          <dd className="font-medium text-slate-900 sm:col-span-8">{row.value}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                ))}
              </div>
            </section>

            {/* Product Enquiry Form */}
            <div id="product-enquiry" className="scroll-mt-24">
              <EnquiryForm
                compact
                selectedProduct={{ id: product.id, slug: product.slug, name: product.name }}
                sourcePage={`/products/${product.slug}`}
                heading="Enquire About This Product"
                subheading="Confirm pricing, exact configuration, and availability for your location."
              />
            </div>
          </div>
        </div>

        {/* Related Products */}
        {product.relatedProducts.length > 0 && (
          <section className="mt-16 border-t border-slate-200 pt-12">
            <div className="mb-6 flex items-end justify-between gap-4">
              <h2 className="font-display text-2xl font-bold text-slate-950">
                More in {product.category.name}
              </h2>
              <Link
                to={`/categories/${product.category.slug}`}
                className="text-sm font-semibold text-[#0061FE] hover:underline"
              >
                View all &rarr;
              </Link>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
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
