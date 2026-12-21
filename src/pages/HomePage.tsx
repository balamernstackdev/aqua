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
  MessageSquare,
  Phone,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import { BrandLoader } from '@/components/BrandLoader';
import { CategoryCard } from '@/components/CategoryCard';
import { HeroSlider } from '@/components/HeroSlider';
import { HomeBrandStrip } from '@/components/HomeBrandStrip';
import { HomeProductCarousel } from '@/components/HomeProductCarousel';
import { HomeProductFinder } from '@/components/HomeProductFinder';
import { BackToTopButton, HomeSectionJumpBar } from '@/components/HomeScrollControls';
import { JsonLd } from '@/components/JsonLd';
import { ProductCard } from '@/components/ProductCard';
import { useCatalogue } from '@/context/CatalogueContext';
import { HOMEPAGE_FAQS, siteConfig } from '@/lib/config';
import type { ProductCardItem } from '@/lib/types';
import { usePageMeta } from '@/lib/usePageMeta';

export function HomePage() {
  usePageMeta(
    'Auro Water | Domestic RO Purifiers, Commercial RO Plants, Dispensers & Spares',
    'Browse Auro Water’s structured catalogue of domestic RO purifiers, commercial and industrial RO plants, water dispensers, softeners, and genuine filtration spares.',
    '/'
  );

  const { categories, brands, products, loading, error, reload } = useCatalogue();

  // Balanced, non-repeating popular products across domestic, commercial, dispensers, and spares
  const popularProducts = useMemo(() => {
    if (products.length === 0) return [];
    const bucketSlugs = [
      'domestic-ro-systems',
      'commercial-industrial-ro',
      'water-dispensers',
      'domestic-spares-filters',
      'industrial-spares-membranes',
    ];

    const picked: ProductCardItem[] = [];
    const used = new Set<string>();

    const pickFromBucket = (slug: string, count: number) => {
      const candidates = products
        .filter((p) => p.category.slug === slug && !used.has(p.slug))
        .sort((a, b) => {
          const featDiff = Number(b.isFeatured) - Number(a.isFeatured);
          if (featDiff !== 0) return featDiff;
          return Number(b.availabilityStatus === 'in_stock') - Number(a.availabilityStatus === 'in_stock');
        });

      for (const item of candidates.slice(0, count)) {
        picked.push(item);
        used.add(item.slug);
      }
    };

    // Aim for 2 domestic RO, 2 commercial RO, 2 dispensers, 2 spares = 8 balanced cards
    pickFromBucket('domestic-ro-systems', 2);
    pickFromBucket('commercial-industrial-ro', 2);
    pickFromBucket('water-dispensers', 2);
    pickFromBucket('domestic-spares-filters', 2);

    // Fill any remaining slots up to 8 from other buckets / featured items without duplicates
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

  // Deduplicated category carousels so products shown in Popular aren't repeated immediately
  const domesticRoProducts = useMemo(() => {
    const fresh = products.filter(
      (p) => p.category.slug === 'domestic-ro-systems' && !popularSlugSet.has(p.slug)
    );
    return (fresh.length >= 4 ? fresh : products.filter((p) => p.category.slug === 'domestic-ro-systems')).slice(0, 10);
  }, [products, popularSlugSet]);

  const sparesProducts = useMemo(() => {
    const fresh = products.filter(
      (p) => p.category.slug === 'domestic-spares-filters' && !popularSlugSet.has(p.slug)
    );
    return (fresh.length >= 4 ? fresh : products.filter((p) => p.category.slug === 'domestic-spares-filters')).slice(0, 10);
  }, [products, popularSlugSet]);

  const commercialProducts = useMemo(() => {
    const fresh = products.filter(
      (p) =>
        (p.category.slug === 'commercial-industrial-ro' || p.category.slug === 'water-dispensers') &&
        !popularSlugSet.has(p.slug)
    );
    return (
      fresh.length >= 4
        ? fresh
        : products.filter(
            (p) =>
              p.category.slug === 'commercial-industrial-ro' || p.category.slug === 'water-dispensers'
          )
    ).slice(0, 10);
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

      {/* 1. HERO SECTION */}
      <HeroSlider />

      {/* Quick Section Jump Bar */}
      <HomeSectionJumpBar />

      {/* 2. CUSTOMER PATH SELECTOR */}
      <section
        id="customer-paths"
        aria-labelledby="customer-paths-heading"
        className="scroll-mt-32 mx-auto max-w-[1440px] px-4 py-8 sm:px-6 sm:py-10 lg:px-8"
      >
        <div className="mb-5">
          <p className="text-xs font-bold uppercase tracking-wider text-[#0369A1]">
            Start Here
          </p>
          <h2
            id="customer-paths-heading"
            className="mt-1 font-display text-xl font-bold tracking-tight text-[#0F2942] sm:text-3xl"
          >
            Choose Your Water Treatment Path
          </h2>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:gap-6">
          {/* Path A: Home & Small Business */}
          <div className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition-colors hover:border-[#0369A1]/40 sm:p-7">
            <div>
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EBF5FF] text-[#0369A1]">
                  <Home className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#0369A1]">
                    Residential &amp; Small Offices
                  </p>
                  <h3 className="font-display text-lg font-bold text-[#0F2942] sm:text-xl">
                    Home &amp; Small Business
                  </h3>
                </div>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                Countertop and wall-mounted RO/UV/UF purifiers for kitchens, stainless steel water
                dispensers for small teams, and standard 10&quot; filter cartridges and spares.
              </p>

              <div className="mt-4 flex flex-wrap gap-2">
                <Link
                  to="/categories/domestic-ro-systems"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-[#F7FAFF] px-3 py-1.5 text-xs font-semibold text-[#0F2942] transition-colors hover:border-[#0369A1] hover:text-[#0369A1]"
                >
                  <span>Domestic RO Systems</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
                <Link
                  to="/categories/domestic-spares-filters"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-[#F7FAFF] px-3 py-1.5 text-xs font-semibold text-[#0F2942] transition-colors hover:border-[#0369A1] hover:text-[#0369A1]"
                >
                  <span>Spares &amp; Filters</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
                <Link
                  to="/categories/water-dispensers"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-[#F7FAFF] px-3 py-1.5 text-xs font-semibold text-[#0F2942] transition-colors hover:border-[#0369A1] hover:text-[#0369A1]"
                >
                  <span>Water Dispensers</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div className="mt-5 border-t border-slate-100 pt-4">
              <Link
                to="/categories/domestic-ro-systems"
                className="inline-flex items-center gap-2 rounded-xl bg-[#0369A1] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#075985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1] sm:text-sm"
              >
                <span>Shop Home Purifiers</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Path B: Commercial & Industrial */}
          <div className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition-colors hover:border-[#009B1C]/40 sm:p-7">
            <div>
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#ECFDF5] text-[#009B1C]">
                  <Building2 className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#009B1C]">
                    Institutions, Factories &amp; Campuses
                  </p>
                  <h3 className="font-display text-lg font-bold text-[#0F2942] sm:text-xl">
                    Commercial &amp; Industrial
                  </h3>
                </div>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                100–8000 LPH commercial and industrial RO plants, pre-treatment sand and carbon
                vessels, industrial 4040/8040 membranes, high-pressure pumps, and bulk spares.
              </p>

              <div className="mt-4 flex flex-wrap gap-2">
                <Link
                  to="/categories/commercial-industrial-ro"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-[#F7FAFF] px-3 py-1.5 text-xs font-semibold text-[#0F2942] transition-colors hover:border-[#0369A1] hover:text-[#0369A1]"
                >
                  <span>Commercial &amp; Industrial RO</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
                <Link
                  to="/categories/industrial-spares-membranes"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-[#F7FAFF] px-3 py-1.5 text-xs font-semibold text-[#0F2942] transition-colors hover:border-[#0369A1] hover:text-[#0369A1]"
                >
                  <span>Industrial Spares &amp; Membranes</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
                <Link
                  to="/enquiry"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-[#F7FAFF] px-3 py-1.5 text-xs font-semibold text-[#0F2942] transition-colors hover:border-[#009B1C] hover:text-[#009B1C]"
                >
                  <span>Request Plant Sizing</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-2.5 border-t border-slate-100 pt-4">
              <Link
                to="/categories/commercial-industrial-ro"
                className="inline-flex items-center gap-2 rounded-xl bg-[#0F2942] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#0369A1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1] sm:text-sm"
              >
                <span>Explore Commercial RO</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/enquiry"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-[#0F2942] transition-colors hover:border-[#0369A1] hover:text-[#0369A1] sm:text-sm"
              >
                <span>Get Plant Guidance</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 3. INTERACTIVE PRODUCT GUIDANCE FINDER */}
      <HomeProductFinder products={products} categories={categories} loading={loading} />

      {/* 4. PRODUCT CATEGORIES */}
      <section
        id="categories-section"
        aria-labelledby="home-categories-heading"
        className="scroll-mt-32 mx-auto max-w-[1440px] px-4 py-10 sm:px-6 sm:py-12 lg:px-8"
      >
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#0369A1]">
              Browse by Category
            </p>
            <h2
              id="home-categories-heading"
              className="mt-1 font-display text-xl font-bold tracking-tight text-[#0F2942] sm:text-3xl"
            >
              Water Treatment Product Categories
            </h2>
          </div>
          <Link
            to="/categories"
            className="inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-[#0369A1] hover:text-[#075985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1] focus-visible:ring-offset-2"
          >
            <span>View all categories</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {loading ? (
          <BrandLoader label="Loading categories..." compact className="mt-6" />
        ) : error ? (
          <div className="mt-6 rounded-xl border border-orange-200 bg-orange-50 p-6 text-center text-sm text-slate-700">
            <p>{error}</p>
            <button
              type="button"
              onClick={() => void reload()}
              className="mt-3 rounded-lg bg-[#0369A1] px-4 py-2 text-xs font-semibold text-white"
            >
              Retry
            </button>
          </div>
        ) : categories.length === 0 ? (
          <div className="mt-6 rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
            No product categories are currently available.
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-5">
            {categories.map((cat) => (
              <CategoryCard key={cat.slug} category={cat} headingAs="h3" />
            ))}
          </div>
        )}
      </section>

      {/* 5. POPULAR PRODUCTS (BALANCED SELECTION ACROSS CATEGORIES) */}
      <section
        id="popular-products"
        aria-labelledby="home-popular-heading"
        className="scroll-mt-32 border-t border-slate-200/70 bg-white"
      >
        <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
          <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#0369A1]">
                Popular Selections
              </p>
              <h2
                id="home-popular-heading"
                className="mt-1 font-display text-xl font-bold tracking-tight text-[#0F2942] sm:text-3xl"
              >
                Popular Water Treatment Products
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                A balanced selection of domestic purifiers, commercial RO systems, water
                dispensers, and replacement spares from our live catalogue.
              </p>
            </div>
            <Link
              to="/products"
              className="inline-flex w-fit items-center gap-1.5 rounded-xl bg-[#0369A1] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#075985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1] focus-visible:ring-offset-2"
            >
              <span>Browse All Products</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          {loading ? (
            <BrandLoader label="Loading popular products..." compact />
          ) : error ? (
            <div className="rounded-xl border border-orange-200 bg-orange-50 p-6 text-center text-sm text-slate-700">
              <p>{error}</p>
              <button
                type="button"
                onClick={() => void reload()}
                className="mt-3 rounded-lg bg-[#0369A1] px-4 py-2 text-xs font-semibold text-white"
              >
                Retry
              </button>
            </div>
          ) : popularProducts.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
              No products are currently available.
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4">
              {popularProducts.map((product) => (
                <ProductCard key={product.slug} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Deduplicated Category Highlights */}
      {!loading && products.length > 0 && (
        <div className="bg-white py-2">
          <HomeProductCarousel
            id="domestic-ro-carousel"
            eyebrow="Home Purifiers"
            title="More Domestic RO Systems"
            viewAllTo="/categories/domestic-ro-systems"
            viewAllLabel="Explore Domestic RO"
            products={domesticRoProducts}
          />
          <HomeProductCarousel
            id="spares-carousel"
            eyebrow="Maintenance & Filters"
            title="Domestic Spares & Filters"
            viewAllTo="/categories/domestic-spares-filters"
            viewAllLabel="Explore Spares"
            products={sparesProducts}
          />
          <HomeProductCarousel
            id="commercial-carousel"
            eyebrow="Workplaces & Industry"
            title="Commercial RO Plants & Water Dispensers"
            viewAllTo="/categories/commercial-industrial-ro"
            viewAllLabel="Explore Commercial"
            products={commercialProducts}
          />
        </div>
      )}

      {/* 6. BRAND SHOWCASE */}
      {!loading && brands.length > 0 && <HomeBrandStrip brands={brands} />}

      {/* 7. SERVICE & SUPPORT */}
      <section
        id="service-support"
        aria-labelledby="service-support-heading"
        className="scroll-mt-32 mx-auto max-w-[1440px] px-4 py-10 sm:px-6 sm:py-12 lg:px-8"
      >
        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-wider text-[#009B1C]">
                Service &amp; Support
              </p>
              <h2
                id="service-support-heading"
                className="mt-1 font-display text-xl font-bold tracking-tight text-[#0F2942] sm:text-3xl"
              >
                Practical Support from Selection to Maintenance
              </h2>
              <p className="mt-1.5 text-sm text-slate-600">
                Clear guidance, flexible ordering, and transparent confirmation of site
                requirements before installation.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <Link
                to="/enquiry"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0369A1] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#075985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1] sm:text-sm"
              >
                <MessageSquare className="h-4 w-4" aria-hidden="true" />
                <span>Submit an Enquiry</span>
              </Link>
              <Link
                to="/contact"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-[#0F2942] transition-colors hover:border-[#0369A1] hover:text-[#0369A1] sm:text-sm"
              >
                <span>Contact Details</span>
              </Link>
            </div>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                title: 'Product & Sizing Guidance',
                body: 'Share your water source, approximate daily usage, and city/area to receive compatible system or spare recommendations.',
                icon: Droplets,
                tone: 'bg-[#EBF5FF] text-[#0369A1]',
              },
              {
                title: 'COD & Online Ordering',
                body: 'Order listed purifiers and spares with Cash on Delivery (COD) or online payment via Razorpay, or submit an enquiry for custom configurations.',
                icon: CreditCard,
                tone: 'bg-[#ECFDF5] text-[#009B1C]',
              },
              {
                title: 'Installation & Warranty Confirmation',
                body: 'Because water treatment setups depend on raw water quality and site plumbing, installation scope, delivery details, and warranty terms are confirmed directly with your order or enquiry.',
                icon: ShieldCheck,
                tone: 'bg-[#EBF5FF] text-[#0369A1]',
              },
              {
                title: 'Standard Replacement Spares',
                body: 'Source compatible 10" and 20" filter housings, inline sediment/carbon cartridges, RO membranes, and booster pumps for ongoing upkeep.',
                icon: Wrench,
                tone: 'bg-[#ECFDF5] text-[#009B1C]',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex flex-col rounded-xl border border-slate-200/90 bg-white p-4 sm:p-5"
                >
                  <span
                    className={`flex h-10 w-10 items-center justify-center rounded-xl ${item.tone}`}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-3.5 font-display text-sm font-bold text-[#0F2942] sm:text-base">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
                    {item.body}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 8. CUSTOMER PROOF — Omitted because no verified customer reviews or approved project case studies are stored in the database yet. */}

      {/* 9. BUYING GUIDE & FAQs */}
      <section
        id="buying-guide"
        aria-labelledby="buying-guide-heading"
        className="scroll-mt-32 bg-white"
      >
        <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-xs font-bold uppercase tracking-wider text-[#009B1C]">
              Buying Guide
            </p>
            <h2
              id="buying-guide-heading"
              className="mt-1 font-display text-xl font-bold tracking-tight text-[#0F2942] sm:text-3xl"
            >
              How to Choose the Right Water Treatment System
            </h2>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {[
              {
                title: '1. Check Source Water & TDS',
                body: 'Borewell or high-TDS water typically requires RO. Low-TDS municipal water is often better served by UV or UF purifiers.',
                icon: Filter,
                iconBoxClass: 'bg-[#EBF5FF] text-[#0369A1]',
              },
              {
                title: '2. Match LPH Capacity',
                body: 'Homes generally use 12–15 LPH domestic units. Offices and schools use 25–500 LPH, while industrial sites scale from 1000 to 8000+ LPH.',
                icon: Droplets,
                iconBoxClass: 'bg-[#ECFDF5] text-[#009B1C]',
              },
              {
                title: '3. Plan Pre-Treatment',
                body: 'Sand filters, carbon vessels, iron removal filters, or softeners help protect RO membranes from scaling and fouling.',
                icon: ShieldCheck,
                iconBoxClass: 'bg-[#EBF5FF] text-[#0369A1]',
              },
              {
                title: '4. Confirm Spares & Service',
                body: 'Verify standard consumable sizes (10/20-inch cartridges, 1812/4040/8040 membranes) so routine maintenance stays straightforward.',
                icon: CheckCircle2,
                iconBoxClass: 'bg-[#ECFDF5] text-[#009B1C]',
              },
            ].map((step) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.title}
                  className="h-full rounded-xl border border-slate-200/90 bg-white p-4 shadow-xs sm:p-5"
                >
                  <div className="mb-2.5 flex items-center gap-3">
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${step.iconBoxClass}`}
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <h3 className="font-display text-sm font-bold text-[#0F2942] sm:text-base">
                      {step.title}
                    </h3>
                  </div>
                  <p className="text-xs leading-relaxed text-slate-600 sm:text-sm">
                    {step.body}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section
        id="faq"
        aria-labelledby="faq-heading"
        className="scroll-mt-32 mx-auto max-w-[1440px] px-4 py-10 sm:px-6 sm:py-12 lg:px-8"
      >
        <div className="grid gap-6 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-4">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0369A1]">
              <HelpCircle className="h-4 w-4" aria-hidden="true" />
              <span>FAQs</span>
            </div>
            <h2
              id="faq-heading"
              className="mt-1.5 font-display text-xl font-bold tracking-tight text-[#0F2942] sm:text-3xl"
            >
              Frequently Asked Questions
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Straightforward answers on selecting purifiers, commercial RO sizing, replacement
              spares, and order confirmation.
            </p>
            <Link
              to="/help"
              className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0369A1] hover:underline"
            >
              <span>Visit Help Centre</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="space-y-3 lg:col-span-8">
            {HOMEPAGE_FAQS.map((faq) => (
              <details
                key={faq.question}
                className="group rounded-2xl border border-slate-200 bg-white transition-colors hover:border-[#0369A1]/40 open:border-[#0369A1]/45 open:shadow-xs"
              >
                <summary className="flex min-h-[52px] cursor-pointer list-none items-center justify-between gap-4 rounded-2xl px-4 py-3.5 font-display text-sm font-bold text-[#0F2942] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1] sm:px-5 sm:py-4 sm:text-base">
                  <span>{faq.question}</span>
                  <span
                    aria-hidden="true"
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-100 text-base font-semibold text-slate-600 transition-transform group-open:rotate-45 group-open:bg-[#EBF5FF] group-open:text-[#0369A1]"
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

      {/* 10. FINAL ENQUIRY CTA */}
      <section
        aria-labelledby="final-cta-heading"
        className="mx-auto max-w-[1440px] px-4 pb-10 sm:px-6 sm:pb-14 lg:px-8"
      >
        <div className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-gradient-to-br from-[#0B1F33] via-[#0F3557] to-[#0369A1] px-5 py-7 text-white shadow-[0_18px_40px_-20px_rgba(11,31,51,0.45)] sm:px-8 sm:py-10 lg:flex-row lg:items-center">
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

      {/* FLOATING BACK TO TOP BUTTON */}
      <BackToTopButton />
    </>
  );
}
