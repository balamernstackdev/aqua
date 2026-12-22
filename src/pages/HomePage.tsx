import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  CreditCard,
  Droplets,
  Filter,
  HelpCircle,
  Home,
  Phone,
  ShieldCheck,
  Tag,
  Wrench,
} from 'lucide-react';
import { AddToCartButton } from '@/components/AddToCartButton';
import { BrandLoader } from '@/components/BrandLoader';
import { HeroSlider } from '@/components/HeroSlider';
import { HomeBrandStrip } from '@/components/HomeBrandStrip';
import { HomeProductFinder } from '@/components/HomeProductFinder';
import { HomeTestimonialsSection } from '@/components/HomeTestimonialsSection';
import { BackToTopButton } from '@/components/HomeScrollControls';
import { JsonLd } from '@/components/JsonLd';
import { WishlistButton } from '@/components/WishlistButton';
import { useCatalogue } from '@/context/CatalogueContext';
import { getAvailabilityLabel, HOMEPAGE_FAQS, siteConfig } from '@/lib/config';
import type { ProductCardItem } from '@/lib/types';
import { usePageMeta } from '@/lib/usePageMeta';

export function HomePage() {
  usePageMeta(
    'Auro Water | Better Water, Made Simple — RO Purifiers, Commercial Plants & Spares',
    'Browse Auro Water’s structured catalogue of domestic RO purifiers, commercial and industrial RO plants, water dispensers, softeners, and genuine filtration spares.',
    '/'
  );

  const { categories, brands, products, loading, error, reload, prefetchProductDetail } =
    useCatalogue();

  // Balanced, non-repeating popular products across domestic, commercial, and dispensers
  const popularProducts = useMemo(() => {
    if (products.length === 0) return [];
    const bucketSlugs = [
      'domestic-ro-systems',
      'commercial-industrial-ro',
      'water-dispensers',
    ];

    const picked: ProductCardItem[] = [];
    const used = new Set<string>();

    const pickFromBucket = (slug: string, count: number) => {
      const candidates = products
        .filter((p) => p.category.slug === slug && !used.has(p.slug))
        .sort((a, b) => {
          const featDiff = Number(b.isFeatured) - Number(a.isFeatured);
          if (featDiff !== 0) return featDiff;
          return (
            Number(b.availabilityStatus === 'in_stock') -
            Number(a.availabilityStatus === 'in_stock')
          );
        });

      for (const item of candidates.slice(0, count)) {
        picked.push(item);
        used.add(item.slug);
      }
    };

    pickFromBucket('domestic-ro-systems', 3);
    pickFromBucket('commercial-industrial-ro', 3);
    pickFromBucket('water-dispensers', 2);

    if (picked.length < 8) {
      for (const slug of bucketSlugs) {
        if (picked.length >= 8) break;
        pickFromBucket(slug, 8 - picked.length);
      }
    }
    if (picked.length < 8) {
      for (const p of products) {
        if (picked.length >= 8) break;
        if (!used.has(p.slug)) {
          picked.push(p);
          used.add(p.slug);
        }
      }
    }

    return picked.slice(0, 8);
  }, [products]);

  const popularSlugSet = useMemo(
    () => new Set(popularProducts.map((p) => p.slug)),
    [popularProducts]
  );

  // Pass non-overlapping products to the interactive finder when plenty of catalogue items exist
  const finderProducts = useMemo(() => {
    const remaining = products.filter((p) => !popularSlugSet.has(p.slug));
    return remaining.length >= 12 ? remaining : products;
  }, [products, popularSlugSet]);

  const siteUrl = (import.meta.env.VITE_SITE_URL || 'http://localhost:5172').replace(/\/+$/, '');

  const orgAndSiteJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        name: siteConfig.companyName,
        alternateName: 'Auro Water',
        url: siteUrl,
        logo: `${siteUrl}/images/hero-water.webp`,
        email: siteConfig.contactEmail,
        telephone: siteConfig.contactPhone,
        address: {
          '@type': 'PostalAddress',
          streetAddress: siteConfig.businessAddressLine1,
          addressLocality: 'Surveyor Colony, Madurai',
          addressRegion: 'Tamil Nadu',
          postalCode: '625007',
          addressCountry: 'IN',
        },
        description:
          'Water purification and treatment product catalogue covering domestic RO systems, UV/UF purifiers, commercial and industrial RO plants, water softeners, dispensers, and filtration spares.',
      },
      {
        '@type': 'WebSite',
        name: 'Auro Water',
        url: siteUrl,
        potentialAction: {
          '@type': 'SearchAction',
          target: `${siteUrl}/products?q={search_term_string}`,
          'query-input': 'required name=search_term_string',
        },
      },
    ],
  };

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: HOMEPAGE_FAQS.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.answer },
    })),
  };

  return (
    <>
      <JsonLd data={orgAndSiteJsonLd} />
      <JsonLd data={faqJsonLd} />

      {/* 1. HERO BANNER */}
      <HeroSlider />

      {/* 2. AUDIENCE PATHS: For Home & Small Business / For Commercial & Industry */}
      <section
        id="customer-paths"
        aria-label="Choose home or commercial water solutions"
        className="mx-auto max-w-[1440px] px-4 pt-5 sm:px-6 sm:pt-6 lg:px-8"
      >
        <div className="grid gap-4 md:grid-cols-2 lg:gap-5">
          {/* Card 1: For Home & Small Business */}
          <Link
            to="/categories/domestic-ro-systems"
            className="group relative flex items-center justify-between overflow-hidden rounded-2xl border border-[#D4EFE0] bg-[#F2FBF6] p-4 transition-all hover:border-[#059669]/50 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0878D1] sm:p-5"
          >
            <div className="relative z-10 flex max-w-[70%] items-start gap-3.5 sm:max-w-[64%] sm:items-center sm:gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#DDF5E7] text-[#059669]">
                <Home className="h-6 w-6" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h2 className="font-display text-base font-bold text-[#0B1F33] group-hover:text-[#047857] sm:text-lg">
                  For Home &amp; Small Business
                </h2>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
                  Domestic RO purifiers, dispensers, and standard 10&quot; filter spares for homes
                  and workplaces.
                </p>
              </div>
            </div>

            <div className="relative z-10 flex shrink-0 items-center gap-3">
              <img
                src="/images/cat-domestic.webp"
                alt="Domestic water purifier"
                loading="lazy"
                className="hidden h-16 w-20 rounded-xl object-cover shadow-xs sm:block"
              />
              <span
                aria-hidden="true"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#059669]/25 bg-white text-[#059669] shadow-xs transition-transform group-hover:translate-x-0.5 group-hover:bg-[#059669] group-hover:text-white"
              >
                <ArrowRight className="h-4 w-4" />
              </span>
            </div>
          </Link>

          {/* Card 2: For Commercial & Industry */}
          <Link
            to="/categories/commercial-industrial-ro"
            className="group relative flex items-center justify-between overflow-hidden rounded-2xl border border-[#D2E6FA] bg-[#EFF7FF] p-4 transition-all hover:border-[#0878D1]/50 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0878D1] sm:p-5"
          >
            <div className="relative z-10 flex max-w-[70%] items-start gap-3.5 sm:max-w-[64%] sm:items-center sm:gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#DCEEFF] text-[#0878D1]">
                <Building2 className="h-6 w-6" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h2 className="font-display text-base font-bold text-[#0B1F33] group-hover:text-[#0878D1] sm:text-lg">
                  For Commercial &amp; Industry
                </h2>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
                  High-capacity RO systems, spares and membranes for reliable, large-scale water
                  treatment.
                </p>
              </div>
            </div>

            <div className="relative z-10 flex shrink-0 items-center gap-3">
              <img
                src="/images/hero-banner-2.webp"
                alt="Commercial RO plant"
                loading="lazy"
                className="hidden h-16 w-20 rounded-xl object-cover shadow-xs sm:block"
              />
              <span
                aria-hidden="true"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#0878D1]/25 bg-white text-[#0878D1] shadow-xs transition-transform group-hover:translate-x-0.5 group-hover:bg-[#0878D1] group-hover:text-white"
              >
                <ArrowRight className="h-4 w-4" />
              </span>
            </div>
          </Link>
        </div>
      </section>

      {/* 3. SHOP BY CATEGORY */}
      <section
        id="categories-section"
        aria-labelledby="home-categories-heading"
        className="mx-auto max-w-[1440px] px-4 pt-8 sm:px-6 sm:pt-10 lg:px-8"
      >
        <div className="flex items-center justify-between gap-3">
          <h2
            id="home-categories-heading"
            className="font-display text-lg font-bold tracking-tight text-[#0B1F33] sm:text-2xl"
          >
            Shop by Category
          </h2>
          <Link
            to="/categories"
            className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-[#0878D1] transition-colors hover:text-[#0663AE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0878D1] sm:text-sm"
          >
            <span>View All Categories</span>
            <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
          </Link>
        </div>

        {loading ? (
          <BrandLoader label="Loading categories..." compact className="mt-4" />
        ) : error ? (
          <div className="mt-4 rounded-xl border border-orange-200 bg-orange-50 p-5 text-center text-sm text-slate-700">
            <p>{error}</p>
            <button
              type="button"
              onClick={() => void reload()}
              className="mt-3 rounded-lg bg-[#0878D1] px-4 py-2 text-xs font-semibold text-white"
            >
              Retry
            </button>
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {categories.slice(0, 5).map((cat) => (
              <Link
                key={cat.slug}
                to={`/categories/${cat.slug}`}
                className="group flex min-h-[72px] items-center gap-3 rounded-2xl border border-slate-200/90 bg-white px-3 py-2.5 shadow-[0_1px_3px_rgba(11,31,51,0.04)] transition-all hover:-translate-y-0.5 hover:border-[#0878D1]/45 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0878D1]"
              >
                <img
                  src={cat.imageUrl || '/images/cat-domestic.webp'}
                  alt={cat.imageAlt || cat.name}
                  loading="lazy"
                  className="h-12 w-12 shrink-0 rounded-xl bg-slate-50 object-contain p-0.5"
                />
                <span className="line-clamp-2 font-display text-xs font-bold leading-snug text-[#0B1F33] group-hover:text-[#0878D1] sm:text-[13px]">
                  {cat.name}
                </span>
              </Link>
            ))}

            <Link
              to="/brands"
              className="group flex min-h-[72px] items-center gap-3 rounded-2xl border border-slate-200/90 bg-white px-3 py-2.5 shadow-[0_1px_3px_rgba(11,31,51,0.04)] transition-all hover:-translate-y-0.5 hover:border-[#059669]/45 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0878D1]"
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#ECFDF5] text-[#059669]">
                <Tag className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="font-display text-xs font-bold leading-snug text-[#0B1F33] group-hover:text-[#059669] sm:text-[13px]">
                Brands
              </span>
            </Link>
          </div>
        )}
      </section>

      {/* 4. POPULAR PRODUCTS */}
      <section
        id="popular-products"
        aria-labelledby="home-popular-heading"
        className="mx-auto max-w-[1440px] px-4 pt-8 sm:px-6 sm:pt-10 lg:px-8"
      >
        <div className="flex items-center justify-between gap-3">
          <h2
            id="home-popular-heading"
            className="font-display text-lg font-bold tracking-tight text-[#0B1F33] sm:text-2xl"
          >
            Popular Products
          </h2>
          <Link
            to="/products"
            className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-[#0878D1] transition-colors hover:text-[#0663AE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0878D1] sm:text-sm"
          >
            <span>View All Products</span>
            <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
          </Link>
        </div>

        {loading ? (
          <BrandLoader label="Loading popular products..." compact className="mt-4" />
        ) : error ? (
          <div className="mt-4 rounded-xl border border-orange-200 bg-orange-50 p-5 text-center text-sm text-slate-700">
            <p>{error}</p>
            <button
              type="button"
              onClick={() => void reload()}
              className="mt-3 rounded-lg bg-[#0878D1] px-4 py-2 text-xs font-semibold text-white"
            >
              Retry
            </button>
          </div>
        ) : popularProducts.length === 0 ? (
          <div className="mt-4 rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
            No products are currently available.
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            {popularProducts.map((product) => {
              const availability = getAvailabilityLabel(product.availabilityStatus);
              const price = product.unitPrice ?? product.minVariantPrice ?? null;
              const availTone =
                availability.tone === 'green'
                  ? 'bg-[#ECFDF5] text-[#047857]'
                  : availability.tone === 'blue'
                    ? 'bg-[#EBF5FF] text-[#0878D1]'
                    : availability.tone === 'amber'
                      ? 'bg-amber-50 text-amber-800'
                      : 'bg-slate-100 text-slate-600';

              return (
                <article
                  key={product.slug}
                  onMouseEnter={() => prefetchProductDetail(product.slug)}
                  onFocus={() => prefetchProductDetail(product.slug)}
                  className="group relative flex gap-3.5 rounded-2xl border border-slate-200/90 bg-white p-3.5 shadow-[0_1px_3px_rgba(11,31,51,0.04)] transition-all hover:-translate-y-0.5 hover:border-[#0878D1]/40 hover:shadow-md"
                >
                  {/* Product Image */}
                  <Link
                    to={`/products/${product.slug}`}
                    className="relative flex h-28 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-100 bg-white p-1.5"
                  >
                    <img
                      src={product.primaryImage?.url || '/images/cat-domestic.webp'}
                      alt={product.primaryImage?.alt || product.name}
                      loading="lazy"
                      className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
                    />
                  </Link>

                  {/* Product Details & Cart Action */}
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-1.5">
                      <h3 className="line-clamp-2 font-display text-sm font-bold leading-snug text-[#0B1F33] group-hover:text-[#0878D1]">
                        <Link to={`/products/${product.slug}`}>{product.name}</Link>
                      </h3>
                      <div className="shrink-0">
                        <WishlistButton
                          variant="icon"
                          product={{
                            slug: product.slug,
                            name: product.name,
                            sku: product.sku,
                            categoryName: product.category.name,
                            brandName: product.brand.name,
                            imageUrl: product.primaryImage?.url || '/images/cat-domestic.webp',
                            imageAlt: product.primaryImage?.alt || product.name,
                            unitPrice: price,
                          }}
                        />
                      </div>
                    </div>

                    {product.shortDescription && (
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-500">
                        {product.shortDescription}
                      </p>
                    )}

                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      {price != null && (
                        <span className="font-display text-sm font-bold text-[#0B1F33]">
                          {product.unitPrice != null
                            ? `₹${product.unitPrice.toLocaleString('en-IN')}`
                            : `From ₹${price.toLocaleString('en-IN')}`}
                        </span>
                      )}
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${availTone}`}
                      >
                        {availability.label}
                      </span>
                    </div>

                    <div className="mt-auto pt-2.5">
                      <AddToCartButton
                        variant="compact"
                        product={{
                          slug: product.slug,
                          name: product.name,
                          sku: product.sku,
                          categoryName: product.category.name,
                          brandName: product.brand.name,
                          imageUrl: product.primaryImage?.url || '/images/cat-domestic.webp',
                          imageAlt: product.primaryImage?.alt || product.name,
                          unitPrice: price,
                        }}
                      />
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* 5. SERVICE AND TRUST STRIP (Strictly confirmed project & business facts) */}
      <section
        id="service-support"
        aria-label="Auro Water service and ordering highlights"
        className="mx-auto max-w-[1440px] px-4 pt-8 sm:px-6 sm:pt-10 lg:px-8"
      >
        <div className="grid grid-cols-1 divide-y divide-slate-200/80 rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_3px_rgba(11,31,51,0.04)] sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
          {[
            {
              title: 'COD & Online Checkout',
              subtitle: 'Cash on Delivery & Razorpay payments',
              icon: CreditCard,
            },
            {
              title: 'Installation & Support',
              subtitle: 'Site scope confirmed on order or enquiry',
              icon: Wrench,
            },
            {
              title: 'Genuine Branded Range',
              subtitle: 'Domestic purifiers, commercial RO & spares',
              icon: ShieldCheck,
            },
            {
              title: 'Homes to Industry',
              subtitle: 'Solutions from 12 LPH up to 8000 LPH',
              icon: Droplets,
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="flex items-center gap-3.5 px-5 py-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#ECFDF5] text-[#059669]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="font-display text-sm font-bold text-[#0B1F33]">{item.title}</p>
                  <p className="text-xs text-slate-500">{item.subtitle}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 6. INTERACTIVE PRODUCT GUIDANCE FINDER */}
      <HomeProductFinder products={finderProducts} categories={categories} loading={loading} />

      {/* 7. BRAND SHOWCASE */}
      {!loading && brands.length > 0 && <HomeBrandStrip brands={brands} />}

      {/* 7B. CUSTOMER TESTIMONIALS */}
      <HomeTestimonialsSection />

      {/* 8. BUYING GUIDE & FAQs */}
      <section
        id="buying-guide"
        aria-labelledby="buying-guide-heading"
        className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 sm:py-10 lg:px-8"
      >
        <div className="max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-wider text-[#059669]">Buying Guide</p>
          <h2
            id="buying-guide-heading"
            className="mt-1 font-display text-lg font-bold tracking-tight text-[#0B1F33] sm:text-2xl"
          >
            How to Choose the Right Water Treatment System
          </h2>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[
            {
              title: '1. Check Source Water & TDS',
              body: 'Borewell or high-TDS water typically requires RO. Low-TDS municipal water is often better served by UV or UF purifiers.',
              icon: Filter,
              iconBoxClass: 'bg-[#EBF5FF] text-[#0878D1]',
            },
            {
              title: '2. Match LPH Capacity',
              body: 'Homes generally use 12–15 LPH domestic units. Offices and schools use 25–500 LPH, while industrial sites scale from 1000 to 8000+ LPH.',
              icon: Droplets,
              iconBoxClass: 'bg-[#ECFDF5] text-[#059669]',
            },
            {
              title: '3. Plan Pre-Treatment',
              body: 'Sand filters, carbon vessels, iron removal filters, or softeners help protect RO membranes from scaling and fouling.',
              icon: ShieldCheck,
              iconBoxClass: 'bg-[#EBF5FF] text-[#0878D1]',
            },
            {
              title: '4. Confirm Spares & Service',
              body: 'Verify standard consumable sizes (10/20-inch cartridges, 1812/4040/8040 membranes) so routine maintenance stays straightforward.',
              icon: CheckCircle2,
              iconBoxClass: 'bg-[#ECFDF5] text-[#059669]',
            },
          ].map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.title}
                className="h-full rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs sm:p-5"
              >
                <div className="mb-2.5 flex items-center gap-3">
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${step.iconBoxClass}`}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <h3 className="font-display text-sm font-bold text-[#0B1F33]">{step.title}</h3>
                </div>
                <p className="text-xs leading-relaxed text-slate-600 sm:text-sm">{step.body}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section
        id="faq"
        aria-labelledby="faq-heading"
        className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 sm:py-10 lg:px-8"
      >
        <div className="grid gap-6 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-4">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0878D1]">
              <HelpCircle className="h-4 w-4" aria-hidden="true" />
              <span>FAQs</span>
            </div>
            <h2
              id="faq-heading"
              className="mt-1.5 font-display text-lg font-bold tracking-tight text-[#0B1F33] sm:text-2xl"
            >
              Frequently Asked Questions
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Straightforward answers on selecting purifiers, commercial RO sizing, replacement
              spares, and order confirmation.
            </p>
            <Link
              to="/help"
              className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0878D1] hover:underline"
            >
              <span>Visit Help Centre</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="space-y-3 lg:col-span-8">
            {HOMEPAGE_FAQS.map((faq) => (
              <details
                key={faq.question}
                className="group rounded-2xl border border-slate-200 bg-white transition-colors hover:border-[#0878D1]/40 open:border-[#0878D1]/45 open:shadow-xs"
              >
                <summary className="flex min-h-[52px] cursor-pointer list-none items-center justify-between gap-4 rounded-2xl px-4 py-3.5 font-display text-sm font-bold text-[#0B1F33] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0878D1] sm:px-5 sm:py-4 sm:text-base">
                  <span>{faq.question}</span>
                  <span
                    aria-hidden="true"
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-100 text-base font-semibold text-slate-600 transition-transform group-open:rotate-45 group-open:bg-[#EBF5FF] group-open:text-[#0878D1]"
                  >
                    +
                  </span>
                </summary>
                <div className="border-t border-slate-100 px-4 pb-4 pt-3 text-sm leading-relaxed text-slate-600 sm:px-5 sm:pb-5">
                  {faq.answer}
                </div>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* 9. FINAL ENQUIRY CTA */}
      <section
        aria-labelledby="final-cta-heading"
        className="mx-auto max-w-[1440px] px-4 pb-10 sm:px-6 sm:pb-14 lg:px-8"
      >
        <div className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-gradient-to-br from-[#0B1F33] via-[#0F3557] to-[#0878D1] px-5 py-7 text-white shadow-[0_18px_40px_-20px_rgba(11,31,51,0.45)] sm:px-8 sm:py-10 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-wider text-sky-200">
              Auro Water Support
            </p>
            <h2
              id="final-cta-heading"
              className="mt-1.5 font-display text-xl font-bold leading-snug tracking-tight sm:text-2xl lg:text-3xl"
            >
              Need help choosing a system?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-200 sm:text-base">
              Share your water source, capacity requirement, or spare part model and our team will
              help you find compatible options from the catalogue.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/enquiry"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-[#0B1F33] shadow-sm transition-colors hover:bg-sky-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <span>Get Product Guidance</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              to="/products"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <span>Browse Full Catalogue</span>
            </Link>
            {siteConfig.contactPhone && (
              <a
                href={`tel:${siteConfig.contactPhone.replace(/[^\d+]/g, '')}`}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold text-sky-200 hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <Phone className="h-4 w-4" aria-hidden="true" />
                <span>{siteConfig.contactPhone}</span>
              </a>
            )}
          </div>
        </div>
      </section>

      <BackToTopButton />
    </>
  );
}
