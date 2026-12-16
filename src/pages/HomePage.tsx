import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Compass,
  Droplets,
  Filter,
  HelpCircle,
  Layers,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import { catalogueStore } from '@/lib/catalogueData';
import { HOMEPAGE_FAQS } from '@/lib/config';
import { usePageMeta } from '@/lib/usePageMeta';
import { HeroSlider } from '@/components/HeroSlider';
import { ProductCard } from '@/components/ProductCard';
import { BrandLogo } from '@/components/BrandLogo';
import { JsonLd } from '@/components/JsonLd';

export function HomePage() {
  usePageMeta(
    'Auro Water | Water Purification, RO Systems & Treatment Catalogue',
    'Browse Auro Water’s structured catalogue of domestic RO systems, water purifiers, commercial and industrial RO plants, water softeners, UF systems, dispensers, and filtration spares.',
    '/'
  );

  const { categories, brands, products } = catalogueStore;
  const featuredProducts = products.filter((p) => p.isFeatured).slice(0, 6);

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
      <JsonLd data={faqJsonLd} />

      {/* 1. HERO SLIDING BANNER */}
      <HeroSlider />

      {/* 2. TRUST / SERVICE INFORMATION */}
      <section aria-label="How Auro Water helps" className="border-b border-slate-200/80 bg-white">
        <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-8">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <div className="flex items-start gap-3.5 rounded-xl border border-slate-100 bg-slate-50/60 p-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#0061FE]">
                <Layers className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-display text-sm font-bold text-slate-900">
                  {categories.length} Organized Categories
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  From domestic kitchen purifiers to 8000 LPH industrial RO plants and spare parts.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5 rounded-xl border border-slate-100 bg-slate-50/60 p-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#ECFDF0] text-[#009B1C]">
                <Compass className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-display text-sm font-bold text-slate-900">
                  Requirement-First Guidance
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  Recommendations matched to your water source, daily volume, and installation space.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5 rounded-xl border border-slate-100 bg-slate-50/60 p-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#0061FE]">
                <ClipboardList className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-display text-sm font-bold text-slate-900">
                  Cart &amp; COD Checkout
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  Add systems or spares to cart and check out with Cash on Delivery (COD).
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5 rounded-xl border border-slate-100 bg-slate-50/60 p-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#ECFDF0] text-[#009B1C]">
                <Wrench className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-display text-sm font-bold text-slate-900">
                  Systems &amp; Compatible Spares
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  Complete purification units, replacement cartridges, membranes, and pumps.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. PRODUCT CATEGORY LISTING */}
      <section className="mx-auto max-w-[1440px] px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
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

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((cat) => (
            <Link
              key={cat.slug}
              to={`/categories/${cat.slug}`}
              className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0061FE]/40 hover:shadow-card"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-50">
                <img
                  src={cat.imageUrl || '/images/cat-domestic.jpg'}
                  alt={cat.imageAlt}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                />
                <span className="absolute bottom-2.5 right-2.5 rounded-full bg-white/95 px-2.5 py-0.5 text-xs font-semibold text-slate-800 shadow-sm">
                  {cat.productCount} {cat.productCount === 1 ? 'item' : 'items'}
                </span>
              </div>
              <div className="flex flex-1 flex-col p-4">
                <h3 className="font-display text-base font-bold text-slate-900 group-hover:text-[#0061FE]">
                  {cat.name}
                </h3>
                {cat.shortDescription && (
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600">
                    {cat.shortDescription}
                  </p>
                )}
                <span className="mt-auto inline-flex items-center gap-1 pt-3 text-xs font-semibold text-[#0061FE]">
                  Explore category <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. BRAND LISTING */}
      <section className="border-y border-slate-200/80 bg-slate-50/70">
        <div className="mx-auto max-w-[1440px] px-4 py-14 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#009B1C]">
                Browse by Brand
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
                Brands in the Catalogue
              </h2>
            </div>
            <Link
              to="/brands"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0061FE] hover:text-[#004AC4]"
            >
              <span>All brands</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-7 grid gap-4 sm:grid-cols-2 md:grid-cols-4">
            {brands.map((brand) => (
              <Link
                key={brand.slug}
                to={`/brands/${brand.slug}`}
                className="group flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3.5 transition-all hover:border-[#0061FE]/40 hover:shadow-sm"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <BrandLogo
                    slug={brand.slug}
                    name={brand.name}
                    logoUrl={brand.logoUrl}
                    logoAlt={brand.logoAlt}
                    size="sm"
                  />
                  <div className="min-w-0">
                    <h3 className="truncate font-display text-sm font-bold text-slate-900 group-hover:text-[#0061FE]">
                      {brand.name}
                    </h3>
                    <p className="mt-0.5 text-xs text-[#8B8B8B]">
                      {brand.productCount} {brand.productCount === 1 ? 'product' : 'products'}
                    </p>
                  </div>
                </div>
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#0061FE] transition-colors group-hover:bg-[#0061FE] group-hover:text-white">
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 5. FEATURED PRODUCTS PREVIEW */}
      <section className="mx-auto max-w-[1440px] px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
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

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featuredProducts.map((product) => (
            <ProductCard key={product.slug} product={product} />
          ))}
        </div>
      </section>

      {/* 6. BUYING GUIDANCE */}
      <section id="buying-guide" className="scroll-mt-20 border-y border-slate-200/80 bg-slate-50/70">
        <div className="mx-auto max-w-[1440px] px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#009B1C]">
              Buying Guidance
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
              How to Choose the Right Water Treatment System
            </h2>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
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

      {/* 8. FAQ */}
      <section id="faq" className="scroll-mt-20 mx-auto max-w-[1440px] px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid gap-10 lg:grid-cols-12">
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

      {/* 9. FINAL CTA */}
      <section className="border-t border-slate-200 bg-[#0061FE] text-white">
        <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-6 px-4 py-12 sm:px-6 lg:flex-row lg:items-center lg:px-8">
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
