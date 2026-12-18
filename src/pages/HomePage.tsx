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
import { HOMEPAGE_FAQS } from '@/lib/config';
import { usePageMeta } from '@/lib/usePageMeta';
import { HeroSlider } from '@/components/HeroSlider';
import { ProductCard } from '@/components/ProductCard';
// import { BrandCard } from '@/components/BrandCard';
import { JsonLd } from '@/components/JsonLd';

export function HomePage() {
  usePageMeta(
    'Auro Water | Water Purification, RO Systems & Treatment Catalogue',
    'Browse Auro Water’s structured catalogue of domestic RO systems, water purifiers, commercial and industrial RO plants, water softeners, UF systems, dispensers, and filtration spares.',
    '/'
  );

  const { categories, products, loading, error, reload } = useCatalogue();
  const featuredProducts = products.filter((p) => p.isFeatured).slice(0, 8);

  /* Brand listing temporarily hidden on homepage
  const { brands } = useCatalogue();
  */

  const siteUrl = (import.meta.env.VITE_SITE_URL || 'http://localhost:5172').replace(/\/+$/, '');

  const orgAndSiteJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        name: 'Auro Water',
        url: siteUrl,
        logo: `${siteUrl}/images/hero-water.jpg`,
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

      {/* 2. PRODUCT CATEGORY LISTING */}
      <section className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#0061FE]">
              Browse by Category
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
              Water Treatment Product Categories
            </h2>
          </div>
          <Link
            to="/categories"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0061FE] hover:text-[#004AC4]"
          >
            <span>View all categories</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {loading ? (
          <div className="mt-6 flex items-center justify-center rounded-xl border border-slate-200 bg-white py-12 text-sm text-slate-600">
            <Loader2 className="mr-2 h-5 w-5 animate-spin text-[#0061FE]" aria-hidden="true" />
            Loading categories
          </div>
        ) : error ? (
          <div className="mt-6 rounded-xl border border-orange-200 bg-orange-50 p-6 text-center text-sm text-slate-700">
            <p>{error}</p>
            <button
              type="button"
              onClick={() => void reload()}
              className="mt-3 rounded-lg bg-[#0061FE] px-4 py-2 text-xs font-semibold text-white"
            >
              Retry
            </button>
          </div>
        ) : (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {categories.map((cat) => (
              <Link
                key={cat.slug}
                to={`/categories/${cat.slug}`}
                className="group flex flex-col overflow-hidden rounded-xl border border-slate-200/90 bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0061FE]/40 hover:shadow-card"
              >
                <div className="relative flex h-36 w-full items-center justify-center overflow-hidden border-b border-slate-100 bg-white p-2">
                  <img
                    src={cat.imageUrl || '/images/cat-domestic.jpg'}
                    alt={cat.imageAlt}
                    loading="lazy"
                    className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.04]"
                  />
                  <span className="absolute bottom-2 right-2 rounded-full bg-white/95 px-2 py-0.5 text-[11px] font-semibold text-slate-800 shadow-sm">
                    {cat.productCount} {cat.productCount === 1 ? 'item' : 'items'}
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-3.5">
                  <h3 className="font-display text-sm font-bold text-slate-900 group-hover:text-[#0061FE]">
                    {cat.name}
                  </h3>
                  {cat.shortDescription && (
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600">
                      {cat.shortDescription}
                    </p>
                  )}
                  <span className="mt-auto inline-flex items-center gap-1 pt-2.5 text-xs font-semibold text-[#0061FE]">
                    Explore category <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* 3. BRAND LISTING (temporarily hidden on homepage)
      <section aria-labelledby="browse-by-brand-heading" className="border-y border-[#0061FE]/10 bg-[#F7FAFF]">
        <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 sm:py-9 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#009B1C]">
                BROWSE BY BRAND
              </p>
              <h2
                id="browse-by-brand-heading"
                className="mt-1.5 font-display text-2xl font-bold tracking-tight text-[#172338] sm:text-3xl"
              >
                Brands in the Catalogue
              </h2>
            </div>
            <Link
              to="/brands"
              className="inline-flex w-fit items-center gap-1.5 rounded-lg text-sm font-semibold text-[#0061FE] transition-colors hover:text-[#004AC4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0061FE] focus-visible:ring-offset-2"
            >
              <span>All brands</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {brands.map((brand) => (
              <BrandCard key={brand.slug} brand={brand} />
            ))}
          </div>
        </div>
      </section>
      */}

      {/* 4. FEATURED PRODUCTS PREVIEW */}
      <section className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#0061FE]">
              Featured Catalogue
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
              Popular Water Treatment Products
            </h2>
          </div>
          <Link
            to="/products"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0061FE] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#004AC4]"
          >
            <span>Filter All {products.length} Products</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {loading ? (
          <div className="flex items-center justify-center rounded-xl border border-slate-200 bg-white py-12 text-sm text-slate-600">
            <Loader2 className="mr-2 h-5 w-5 animate-spin text-[#0061FE]" aria-hidden="true" />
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

      {/* 5. BUYING GUIDANCE */}
      <section id="buying-guide" className="scroll-mt-36 mx-auto max-w-[1440px] px-4 py-4 sm:px-6 sm:py-6 lg:px-8">
        <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-6 sm:p-8">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#009B1C]">
              Buying Guidance
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
              How to Choose the Right Water Treatment System
            </h2>
          </div>

          <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-[#EEF4FF] text-[#0061FE]">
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

            <div className="rounded-2xl border border-slate-200 bg-white p-6">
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

            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-[#EEF4FF] text-[#0061FE]">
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

            <div className="rounded-2xl border border-slate-200 bg-white p-6">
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
          </div>

          {/* AEO Quick Selection Matrix */}
          {(() => {
            const matrixRows = [
              {
                source: 'Borewell / Tanker (High TDS > 300 ppm)',
                technology: 'Reverse Osmosis (RO)',
                capacity: '12–15 LPH (Home) / 25–8000 LPH (Commercial)',
                consumables: 'Sediment, Carbon, 80 GPD / 4040 / 8040 Membranes',
              },
              {
                source: 'Municipal Supply (Low TDS < 200 ppm)',
                technology: 'UV / Ultrafiltration (UF) / Gravity',
                capacity: 'Point-of-use & Countertop',
                consumables: 'Hollow-fiber UF membrane, inline carbon',
              },
              {
                source: 'Hard Water Scaling / High Iron',
                technology: 'Water Softener / Iron Removal Vessel',
                capacity: 'Whole-house & Industrial Vessels',
                consumables: 'FRP vessels, softening resin, multiport valves',
              },
              {
                source: 'Workplaces, Schools & Clinics',
                technology: 'Hot/Normal/Cold Dispensers & SS Coolers',
                capacity: '25–150 LPH Storage Coolers',
                consumables: 'LLDPE / SS 304 tanks, inline or RO integration',
              },
            ];

            return (
              <div className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white">
                <div className="border-b border-slate-200 bg-slate-50/80 px-4 py-3.5 sm:px-6">
                  <h3 className="font-display text-base font-bold text-slate-900">
                    Quick Water Treatment Selection Matrix
                  </h3>
                </div>

                {/* Mobile Stacked Card View (no horizontal scrolling) */}
                <div className="divide-y divide-slate-200 md:hidden">
                  {matrixRows.map((row) => (
                    <div key={row.source} className="space-y-2.5 p-4 text-xs">
                      <p className="font-display text-sm font-bold text-slate-900">{row.source}</p>
                      <dl className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                        <div>
                          <dt className="font-semibold uppercase tracking-wide text-[10px] text-slate-500">
                            Recommended Technology
                          </dt>
                          <dd className="mt-0.5 font-medium text-slate-800">{row.technology}</dd>
                        </div>
                        <div>
                          <dt className="font-semibold uppercase tracking-wide text-[10px] text-slate-500">
                            Typical Capacity
                          </dt>
                          <dd className="mt-0.5 font-medium text-slate-800">{row.capacity}</dd>
                        </div>
                        <div>
                          <dt className="font-semibold uppercase tracking-wide text-[10px] text-slate-500">
                            Key Consumables
                          </dt>
                          <dd className="mt-0.5 font-medium text-slate-700">{row.consumables}</dd>
                        </div>
                      </dl>
                    </div>
                  ))}
                </div>

                {/* Tablet & Desktop Table View */}
                <div className="hidden overflow-x-auto md:block">
                  <table className="min-w-full divide-y divide-slate-200 text-left text-xs sm:text-sm">
                    <thead className="bg-slate-50/50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                      <tr>
                        <th className="px-5 py-3">Water Source &amp; Condition</th>
                        <th className="px-5 py-3">Recommended Technology</th>
                        <th className="px-5 py-3">Typical Capacity</th>
                        <th className="px-5 py-3">Key Consumables / Pre-Treatment</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-slate-700">
                      {matrixRows.map((row) => (
                        <tr key={row.source}>
                          <td className="px-5 py-3 font-semibold text-slate-900">{row.source}</td>
                          <td className="px-5 py-3">{row.technology}</td>
                          <td className="px-5 py-3">{row.capacity}</td>
                          <td className="px-5 py-3">{row.consumables}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })()}
        </div>
      </section>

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
                className="inline-flex items-center gap-2 rounded-lg bg-[#0061FE] px-5 py-3 text-sm font-semibold text-white hover:bg-[#004AC4]"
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
      <section id="faq" className="scroll-mt-36 mx-auto max-w-[1440px] px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-4">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#0061FE]">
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
                className="group rounded-2xl border border-slate-200 bg-white p-5 open:border-[#0061FE]/40 open:shadow-sm"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-base font-bold text-slate-900">
                  <span>{faq.question}</span>
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600 transition-transform group-open:rotate-45 group-open:bg-[#EEF4FF] group-open:text-[#0061FE]">
                    +
                  </span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">{faq.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* 8. FINAL CTA */}
      <section className="mx-auto max-w-[1440px] px-4 pb-10 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-[#0061FE] px-6 py-8 text-white shadow-sm sm:px-8 sm:py-10 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
              Not sure which capacity or filtration stage fits your water?
            </h2>
            <p className="mt-2 text-sm text-blue-100 sm:text-base">
              Get practical product guidance from Auro Water or browse the full filtered catalogue.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/enquiry"
              className="inline-flex items-center gap-2 rounded-lg bg-white px-5 py-3 text-sm font-semibold text-[#0061FE] shadow-sm hover:bg-blue-50"
            >
              <span>Get Product Guidance</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              to="/products"
              className="inline-flex items-center gap-2 rounded-lg border border-white/30 bg-white/10 px-5 py-3 text-sm font-semibold text-white hover:bg-white/20"
            >
              <span>Browse Full Catalogue</span>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
