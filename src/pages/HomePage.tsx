import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Droplets,
  Filter,
  HelpCircle,
  Loader2,
  ShieldCheck,
} from 'lucide-react';
import { useCatalogue } from '@/context/CatalogueContext';
import { HOMEPAGE_FAQS, siteConfig } from '@/lib/config';
import { usePageMeta } from '@/lib/usePageMeta';
import { HeroSlider } from '@/components/HeroSlider';
// import { HomeBrandStrip } from '@/components/HomeBrandStrip';
import { HomeProductCarousel } from '@/components/HomeProductCarousel';
// import { HomeQuickFilterStrip } from '@/components/HomeQuickFilterStrip';
import { BackToTopButton, HomeSectionJumpBar } from '@/components/HomeScrollControls';
// import { WaterPurifier3DShowcase } from '@/components/WaterPurifier3DShowcase';
import { ProductCard } from '@/components/ProductCard';
import { CategoryCard } from '@/components/CategoryCard';
import { Tilt3DCard } from '@/components/Tilt3DCard';
import { ScrollReveal3D } from '@/components/ScrollReveal3D';
// import { BrandCard } from '@/components/BrandCard';
import { JsonLd } from '@/components/JsonLd';

export function HomePage() {
  usePageMeta(
    'Auro Water | Water Purification, RO Systems & Treatment Catalogue',
    'Browse Auro Water’s structured catalogue of domestic RO systems, water purifiers, commercial and industrial RO plants, water softeners, UF systems, dispensers, and filtration spares.',
    '/'
  );

  const { categories, products, loading, error, reload } = useCatalogue();
  /* Brands strip temporarily hidden until brand icons are added
  const { brands } = useCatalogue();
  */
  const featuredProducts = React.useMemo(
    () => products.filter((p) => p.isFeatured).slice(0, 8),
    [products]
  );

  const domesticRoProducts = React.useMemo(
    () => products.filter((p) => p.category.slug === 'domestic-ro-systems').slice(0, 12),
    [products]
  );
  const domesticSparesProducts = React.useMemo(
    () => products.filter((p) => p.category.slug === 'domestic-spares-filters').slice(0, 12),
    [products]
  );
  const commercialAndDispenserProducts = React.useMemo(
    () =>
      products
        .filter(
          (p) =>
            p.category.slug === 'commercial-industrial-ro' ||
            p.category.slug === 'water-dispensers'
        )
        .slice(0, 12),
    [products]
  );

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

      {/* 1. HERO SLIDING BANNER */}
      <HeroSlider />

      {/* 1A. SECTION QUICK JUMP PILLS */}
      <HomeSectionJumpBar />

      {/* 1B. INTERACTIVE SCROLL-SCRUBBED 3D WATER PURIFIER SHOWCASE (hidden for now)
      <WaterPurifier3DShowcase />
      */}

      {/* 2. PRODUCT CATEGORY LISTING */}
      <ScrollReveal3D>
        <section
          id="categories-section"
          aria-labelledby="home-categories-heading"
          className="scroll-mt-36 mx-auto max-w-[1440px] px-4 py-8 sm:px-6 sm:py-10 lg:px-8"
        >
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#0369A1]">
                Browse by Category
              </p>
              <h2
                id="home-categories-heading"
                className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl"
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
            <div className="mt-6 flex items-center justify-center rounded-xl border border-slate-200 bg-white py-12 text-sm text-slate-600">
              <Loader2 className="mr-2 h-5 w-5 animate-spin text-[#0369A1]" aria-hidden="true" />
              Loading categories
            </div>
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
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
              {categories.map((cat) => (
                <CategoryCard key={cat.slug} category={cat} headingAs="h3" />
              ))}
            </div>
          )}
        </section>
      </ScrollReveal3D>

      {/* 2B. SHOP BY WATER SOURCE & CAPACITY HORIZONTAL STRIP (commented out)
      <ScrollReveal3D delayMs={20}>
        <HomeQuickFilterStrip />
      </ScrollReveal3D>
      */}

      {/* 3. HORIZONTAL SCROLLING BRAND STRIP (commented out until brand icons are added)
      <ScrollReveal3D delayMs={30}>
        <HomeBrandStrip brands={brands} />
      </ScrollReveal3D>
      */}

      {/* 4. FEATURED PRODUCTS PREVIEW */}
      <ScrollReveal3D delayMs={40}>
        <section id="featured-products" className="scroll-mt-40 mx-auto max-w-[1440px] px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
          <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#0369A1]">
                Featured Catalogue
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
                Popular Water Treatment Products
              </h2>
            </div>
            <Link
              to="/products"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0369A1] px-4 py-2.5 text-sm font-semibold text-white transition-transform hover:-translate-y-0.5 hover:bg-[#075985]"
            >
              <span>Filter All {products.length} Products</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          {loading ? (
            <div className="flex items-center justify-center rounded-xl border border-slate-200 bg-white py-12 text-sm text-slate-600">
              <Loader2 className="mr-2 h-5 w-5 animate-spin text-[#0369A1]" aria-hidden="true" />
              Loading featured products...
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {featuredProducts.map((product) => (
                <ProductCard key={product.slug} product={product} />
              ))}
            </div>
          )}
        </section>
      </ScrollReveal3D>

      {/* 4B. HORIZONTAL PRODUCT CAROUSELS BY CATEGORY */}
      {!loading && products.length > 0 && (
        <div className="border-y border-slate-200/70 bg-[#F9FBFE] py-2">
          <HomeProductCarousel
            id="domestic-ro-carousel"
            eyebrow="Home Purifiers"
            title="Domestic RO Systems"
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
            products={domesticSparesProducts}
          />
          <HomeProductCarousel
            id="commercial-carousel"
            eyebrow="Workplaces & Industry"
            title="Commercial RO Plants & Water Dispensers"
            viewAllTo="/categories/commercial-industrial-ro"
            viewAllLabel="Explore Commercial"
            products={commercialAndDispenserProducts}
          />
        </div>
      )}

      {/* 5. BUYING GUIDANCE */}
      <ScrollReveal3D delayMs={60}>
        <section id="buying-guide" className="scroll-mt-36 mx-auto max-w-[1440px] px-4 py-4 sm:px-6 sm:py-6 lg:px-8">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 sm:p-8">
            <div className="max-w-3xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#009B1C]">
                Buying Guidance
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
                How to Choose the Right Water Treatment System
              </h2>
            </div>

            <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
              <Tilt3DCard maxTilt={5} scaleOnHover={1.015} className="rounded-2xl">
                <div className="h-full rounded-2xl border border-slate-200 bg-white p-6">
                  <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-[#E0F2FE] text-[#0369A1]">
                    <Filter className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="font-display text-base font-bold text-slate-900">
                    1. Check Source Water &amp; TDS
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    Borewell or high-TDS water typically requires RO. Low-TDS municipal water is often
                    better served by UV or UF purifiers.
                  </p>
                </div>
              </Tilt3DCard>

              <Tilt3DCard maxTilt={5} scaleOnHover={1.015} className="rounded-2xl">
                <div className="h-full rounded-2xl border border-slate-200 bg-white p-6">
                  <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-[#ECFDF0] text-[#009B1C]">
                    <Droplets className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="font-display text-base font-bold text-slate-900">
                    2. Match LPH Capacity
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    Homes generally use 12–15 LPH domestic units. Offices and schools use 25–500 LPH,
                    while industrial sites scale from 1000 to 8000+ LPH.
                  </p>
                </div>
              </Tilt3DCard>

              <Tilt3DCard maxTilt={5} scaleOnHover={1.015} className="rounded-2xl">
                <div className="h-full rounded-2xl border border-slate-200 bg-white p-6">
                  <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-[#E0F2FE] text-[#0369A1]">
                    <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="font-display text-base font-bold text-slate-900">
                    3. Plan Pre-Treatment
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    Sand filters, carbon vessels, iron removal filters, or softeners protect RO
                    membranes from scaling and fouling.
                  </p>
                </div>
              </Tilt3DCard>

              <Tilt3DCard maxTilt={5} scaleOnHover={1.015} className="rounded-2xl">
                <div className="h-full rounded-2xl border border-slate-200 bg-white p-6">
                  <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-[#ECFDF0] text-[#009B1C]">
                    <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="font-display text-base font-bold text-slate-900">
                    4. Confirm Spares &amp; Service
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    Verify standard consumable sizes (10/20-inch cartridges, 1812/4040/8040 membranes)
                    so routine maintenance stays simple.
                  </p>
                </div>
              </Tilt3DCard>
            </div>
          </div>
        </section>
      </ScrollReveal3D>

      {/* 7. B2B SERVICES HIGHLIGHT (temporarily commented out)
      <section className="mx-auto max-w-[1440px] px-4 pt-14 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-slate-200 bg-slate-950 p-8 text-white sm:p-10">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-8">
              <span className="inline-flex items-center rounded-full bg-[#009B1C]/20 px-3 py-1 text-xs font-semibold text-[#6EE787]">
                B2B Services &amp; Institutional Procurement
              </span>
              <h2 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
                Commercial RO Plants, Bulk Spares &amp; AMC Support for Businesses
              </h2>
              <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
                Need 100–8000 LPH RO plant sizing, scheduled bulk spare deliveries, GST-ready
                proforma invoicing, or Cash on Delivery (COD) checkout?
              </p>
            </div>
            <div className="flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
              <Link
                to="/b2b"
                className="inline-flex items-center gap-2 rounded-lg bg-[#0369A1] px-5 py-3 text-sm font-semibold text-white hover:bg-[#075985]"
              >
                <span>Explore B2B Services</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/auth/signup"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-5 py-3 text-sm font-semibold text-white hover:border-slate-500"
              >
                <span>B2B Sign Up</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
      */}

      {/* 7. FAQ */}
      <ScrollReveal3D delayMs={40}>
        <section id="faq" className="scroll-mt-36 mx-auto max-w-[1440px] px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
          <div className="grid gap-6 lg:grid-cols-12 lg:gap-8">
            <div className="lg:col-span-4">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#0369A1]">
                <HelpCircle className="h-4 w-4" aria-hidden="true" />
                <span>FAQ</span>
              </div>
              <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
                Frequently Asked Questions
              </h2>
            </div>

            <div className="space-y-3 lg:col-span-8">
              {HOMEPAGE_FAQS.map((faq) => (
                <details
                  key={faq.question}
                  className="group rounded-2xl border border-slate-200 bg-white p-5 transition-all duration-200 hover:border-[#0369A1]/35 open:border-[#0369A1]/40 open:shadow-sm"
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-base font-bold text-slate-900">
                    <span>{faq.question}</span>
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600 transition-transform group-open:rotate-45 group-open:bg-[#E0F2FE] group-open:text-[#0369A1]">
                      +
                    </span>
                  </summary>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600">{faq.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </ScrollReveal3D>

      {/* 8. FINAL CTA */}
      <ScrollReveal3D delayMs={60}>
        <section className="mx-auto max-w-[1440px] px-4 pb-10 sm:px-6 lg:px-8">
          <div className="relative flex flex-col items-start justify-between gap-6 overflow-hidden rounded-2xl bg-gradient-to-br from-[#0F2942] via-[#0B4A6F] to-[#0369A1] px-6 py-8 text-white shadow-[0_20px_45px_-18px_rgba(3,105,161,0.45)] sm:px-8 sm:py-10 lg:flex-row lg:items-center">
            {/* Subtle 3D floating water-sphere depth */}
            <div
              aria-hidden="true"
              className="animate-water-orb pointer-events-none -right-10 -top-12 absolute h-52 w-52 rounded-full bg-[radial-gradient(circle_at_30%_30%,rgba(255,255,255,0.38),rgba(255,255,255,0.06)_65%,transparent)] blur-[1px]"
            />
            <div
              aria-hidden="true"
              className="animate-water-orb-alt pointer-events-none -bottom-14 left-1/3 absolute h-44 w-44 rounded-full bg-[radial-gradient(circle_at_35%_30%,rgba(0,155,28,0.28),rgba(255,255,255,0.04)_70%,transparent)]"
            />
            <div className="relative z-10 max-w-2xl">
              <h2 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
                Not sure which capacity or filtration stage fits your water?
              </h2>
              <p className="mt-2 text-sm text-blue-100 sm:text-base">
                Get practical product guidance from Auro Water or browse the full filtered catalogue.
              </p>
            </div>
            <div className="relative z-10 flex flex-wrap gap-3">
              <Link
                to="/enquiry"
                className="inline-flex items-center gap-2 rounded-lg bg-white px-5 py-3 text-sm font-semibold text-[#0369A1] shadow-sm transition-transform hover:-translate-y-0.5 hover:bg-blue-50"
              >
                <span>Get Product Guidance</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/products"
                className="inline-flex items-center gap-2 rounded-lg border border-white/30 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition-transform hover:-translate-y-0.5 hover:bg-white/20"
              >
                <span>Browse Full Catalogue</span>
              </Link>
            </div>
          </div>
        </section>
      </ScrollReveal3D>

      {/* 9. FLOATING BACK TO TOP BUTTON */}
      <BackToTopButton />
    </>
  );
}
