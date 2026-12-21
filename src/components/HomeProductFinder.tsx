import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  Droplets,
  Gauge,
  Home,
  Info,
  RotateCcw,
  Wrench,
} from 'lucide-react';
import type { CategorySummary, ProductCardItem } from '@/lib/types';
import { ProductCard } from './ProductCard';

type UseCaseOption = 'home' | 'office' | 'industrial' | 'spares';
type WaterSourceOption = 'borewell' | 'municipal' | 'mixed';
type CapacityOption = 'small' | 'medium' | 'large' | 'spares_std';

interface HomeProductFinderProps {
  products: ProductCardItem[];
  categories: CategorySummary[];
  loading: boolean;
}

const USE_CASES: Array<{
  id: UseCaseOption;
  label: string;
  hint: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'home', label: 'Home & Family', hint: 'Kitchen drinking water', icon: Home },
  { id: 'office', label: 'Office / School / Clinic', hint: 'Shared drinking water', icon: Building2 },
  { id: 'industrial', label: 'Commercial / Industrial', hint: '100–8000 LPH plants', icon: Gauge },
  { id: 'spares', label: 'Filters & Spares', hint: 'Cartridges, membranes, pumps', icon: Wrench },
];

const WATER_SOURCES: Array<{ id: WaterSourceOption; label: string; hint: string }> = [
  { id: 'borewell', label: 'Borewell / High TDS', hint: 'Typically suited to RO filtration' },
  { id: 'municipal', label: 'Municipal / Low TDS', hint: 'Often suited to UV / UF or RO+UV' },
  { id: 'mixed', label: 'Mixed / Tanker / Not Sure', hint: 'Flexible multi-stage options' },
];

const CAPACITIES_BY_USE: Record<
  UseCaseOption,
  Array<{ id: CapacityOption; label: string; hint: string }>
> = {
  home: [
    { id: 'small', label: '10–15 LPH (1–6 people)', hint: 'Standard household purifiers' },
    { id: 'medium', label: '20–50 LPH (Large home / villa)', hint: 'Higher daily usage' },
  ],
  office: [
    { id: 'small', label: '25–50 LPH (Up to 30 people)', hint: 'Compact commercial units & dispensers' },
    { id: 'medium', label: '100–250 LPH (30–150 people)', hint: 'Commercial RO & coolers' },
    { id: 'large', label: '500+ LPH (Campus / institution)', hint: 'High-output commercial plants' },
  ],
  industrial: [
    { id: 'medium', label: '250–500 LPH', hint: 'Small plant or process line' },
    { id: 'large', label: '1000–8000 LPH', hint: 'Industrial multi-membrane RO' },
  ],
  spares: [
    { id: 'spares_std', label: 'Domestic 10" Spares & Cartridges', hint: 'Sediment, carbon, 1812 RO' },
    { id: 'large', label: 'Commercial / Industrial 20" & 4040/8040', hint: 'Vessels, membranes & pumps' },
  ],
};

export function HomeProductFinder({
  products,
  categories,
  loading,
}: HomeProductFinderProps) {
  const [useCase, setUseCase] = useState<UseCaseOption>('home');
  const [waterSource, setWaterSource] = useState<WaterSourceOption>('borewell');
  const [capacity, setCapacity] = useState<CapacityOption>('small');

  const capacityOptions = CAPACITIES_BY_USE[useCase];

  function handleSelectUseCase(next: UseCaseOption) {
    setUseCase(next);
    const firstCap = CAPACITIES_BY_USE[next][0]?.id ?? 'small';
    setCapacity(firstCap);
  }

  function handleReset() {
    setUseCase('home');
    setWaterSource('borewell');
    setCapacity('small');
  }

  const { recommendedCategorySlugs, matchingProducts, guidanceSummary } = useMemo(() => {
    let targetSlugs: string[] = [];
    let keywords: string[] = [];
    let summary = '';

    if (useCase === 'home') {
      targetSlugs = ['domestic-ro-systems'];
      if (waterSource === 'municipal') {
        keywords = ['uv', 'uf', 'alkaline', 'ro'];
        summary =
          'For municipal or lower-TDS home water, compare UV/UF purifiers or compact domestic RO + UV units depending on your actual TDS.';
      } else if (waterSource === 'borewell') {
        keywords = ['ro', 'tds', 'copper', 'mineral'];
        summary =
          'For borewell or higher-TDS home water, start with domestic RO systems matched to your household daily usage.';
      } else {
        keywords = ['ro', 'uv', 'domestic'];
        summary =
          'For mixed or tanker water, multi-stage domestic RO + UV purifiers handle varying feed water conditions.';
      }
    } else if (useCase === 'office') {
      targetSlugs =
        capacity === 'small'
          ? ['water-dispensers', 'commercial-industrial-ro']
          : ['commercial-industrial-ro', 'water-dispensers'];
      keywords = ['dispenser', 'cooler', '25 lph', '50 lph', '100 lph', '250 lph', 'commercial', 'ro'];
      summary =
        'For offices, clinics, and schools, pair a commercial RO plant with stainless steel water dispensers or coolers based on daily headcount.';
    } else if (useCase === 'industrial') {
      targetSlugs = ['commercial-industrial-ro', 'industrial-spares-membranes'];
      keywords = ['500', '1000', '2000', 'lph', 'industrial', 'plant', 'ss', 'ms', 'frp'];
      summary =
        'Commercial and industrial RO plants are configured around feed water TDS, hardness, iron, and operating hours.';
    } else {
      targetSlugs =
        capacity === 'large'
          ? ['industrial-spares-membranes', 'domestic-spares-filters']
          : ['domestic-spares-filters', 'industrial-spares-membranes'];
      keywords =
        capacity === 'large'
          ? ['4040', '8040', '20"', 'vessel', 'membrane', 'pump', 'housing']
          : ['10"', 'sediment', 'carbon', 'membrane', 'filter', 'cartridge', 'pump'];
      summary =
        'Match standard cartridge dimensions (10" or 20"), membrane size, and connector fittings to your existing system.';
    }

    const inTargetCategories = products.filter((p) => targetSlugs.includes(p.category.slug));

    const scored = inTargetCategories
      .map((p) => {
        const hay = `${p.name} ${p.shortDescription || ''} ${p.specificationsSummary || ''}`.toLowerCase();
        let score = p.isFeatured ? 3 : 0;
        if (p.availabilityStatus === 'in_stock') score += 2;
        if (p.category.slug === targetSlugs[0]) score += 3;
        for (const kw of keywords) {
          if (hay.includes(kw)) score += 1;
        }
        return { product: p, score };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 4)
      .map((entry) => entry.product);

    return {
      recommendedCategorySlugs: targetSlugs,
      matchingProducts: scored,
      guidanceSummary: summary,
    };
  }, [products, useCase, waterSource, capacity]);

  const recommendedCategories = useMemo(
    () => categories.filter((c) => recommendedCategorySlugs.includes(c.slug)),
    [categories, recommendedCategorySlugs]
  );

  const primaryCategorySlug = recommendedCategorySlugs[0] || 'domestic-ro-systems';

  return (
    <section
      id="product-finder"
      aria-labelledby="product-finder-heading"
      className="scroll-mt-32 bg-white"
    >
      <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0369A1]">
              <Droplets className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Interactive Product Guidance</span>
            </p>
            <h2
              id="product-finder-heading"
              className="mt-1 font-display text-xl font-bold tracking-tight text-[#0F2942] sm:text-3xl"
            >
              Find the Right Water Treatment Category
            </h2>
            <p className="mt-1.5 text-sm text-slate-600">
              Select your application, water source, and approximate capacity to narrow down
              matching products from our live catalogue.
            </p>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex w-fit items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:border-[#0369A1]/40 hover:text-[#0369A1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset selections</span>
          </button>
        </div>

        {/* Interactive 3-step Selector Card */}
        <div className="mt-6 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-sm sm:p-6">
          <div className="grid gap-6 lg:grid-cols-3">
            {/* Step 1: Use Case */}
            <fieldset>
              <legend className="text-xs font-bold uppercase tracking-wider text-[#0F2942]">
                1. Where will it be used?
              </legend>
              <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1">
                {USE_CASES.map((item) => {
                  const Icon = item.icon;
                  const selected = useCase === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => handleSelectUseCase(item.id)}
                      className={`flex items-center gap-3 rounded-xl border px-3.5 py-2.5 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1] ${
                        selected
                          ? 'border-[#0369A1] bg-[#EBF5FF] text-[#0F2942] shadow-xs'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-[#0369A1]/40 hover:bg-slate-50'
                      }`}
                    >
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                          selected ? 'bg-[#0369A1] text-white' : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-xs font-bold sm:text-sm">{item.label}</span>
                        <span className="block text-[11px] text-slate-500">{item.hint}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            {/* Step 2: Water Source */}
            <fieldset>
              <legend className="text-xs font-bold uppercase tracking-wider text-[#0F2942]">
                2. Primary water source
              </legend>
              <div className="mt-2.5 space-y-2">
                {WATER_SOURCES.map((item) => {
                  const selected = waterSource === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setWaterSource(item.id)}
                      className={`flex w-full flex-col rounded-xl border px-3.5 py-2.5 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1] ${
                        selected
                          ? 'border-[#0369A1] bg-[#EBF5FF] text-[#0F2942] shadow-xs'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-[#0369A1]/40 hover:bg-slate-50'
                      }`}
                    >
                      <span className="text-xs font-bold sm:text-sm">{item.label}</span>
                      <span className="mt-0.5 text-[11px] text-slate-500">{item.hint}</span>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            {/* Step 3: Approximate Capacity */}
            <fieldset>
              <legend className="text-xs font-bold uppercase tracking-wider text-[#0F2942]">
                3. Approximate capacity / size
              </legend>
              <div className="mt-2.5 space-y-2">
                {capacityOptions.map((item) => {
                  const selected = capacity === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setCapacity(item.id)}
                      className={`flex w-full flex-col rounded-xl border px-3.5 py-2.5 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1] ${
                        selected
                          ? 'border-[#009B1C] bg-[#ECFDF5] text-[#0F2942] shadow-xs'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-[#0369A1]/40 hover:bg-slate-50'
                      }`}
                    >
                      <span className="text-xs font-bold sm:text-sm">{item.label}</span>
                      <span className="mt-0.5 text-[11px] text-slate-500">{item.hint}</span>
                    </button>
                  );
                })}
              </div>

              {/* Water Testing Disclaimer */}
              <div className="mt-4 flex items-start gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-[11px] leading-relaxed text-slate-600">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0369A1]" aria-hidden="true" />
                <span>
                  Final system sizing and pre-treatment selection may require raw water testing
                  (TDS, hardness, iron, and turbidity).
                </span>
              </div>
            </fieldset>
          </div>

          {/* Recommendation Bar */}
          <div className="mt-6 flex flex-col justify-between gap-4 rounded-xl border border-[#0369A1]/15 bg-[#F4F9FF] p-4 sm:flex-row sm:items-center">
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-[#0F2942] sm:text-sm">{guidanceSummary}</p>
              {recommendedCategories.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 pt-0.5">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Suggested Categories:
                  </span>
                  {recommendedCategories.map((cat) => (
                    <Link
                      key={cat.slug}
                      to={`/categories/${cat.slug}`}
                      className="inline-flex items-center gap-1 rounded-full border border-[#0369A1]/25 bg-white px-2.5 py-0.5 text-xs font-semibold text-[#0369A1] hover:bg-[#0369A1] hover:text-white"
                    >
                      <span>{cat.name}</span>
                      <ArrowRight className="h-3 w-3" aria-hidden="true" />
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <div className="flex shrink-0 flex-wrap gap-2">
              <Link
                to={`/categories/${primaryCategorySlug}`}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0369A1] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#075985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1] sm:text-sm"
              >
                <span>View Matching Category</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/enquiry"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-[#0F2942] transition-colors hover:border-[#0369A1] hover:text-[#0369A1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1] sm:text-sm"
              >
                <span>Need Sizing Help? Enquire</span>
              </Link>
            </div>
          </div>

          {/* Matching Catalogue Products */}
          {!loading && matchingProducts.length > 0 && (
            <div className="mt-6">
              <div className="mb-3 flex items-center justify-between gap-2">
                <h3 className="font-display text-sm font-bold text-[#0F2942] sm:text-base">
                  Suggested Products from Our Catalogue
                </h3>
                <Link
                  to={`/categories/${primaryCategorySlug}`}
                  className="text-xs font-semibold text-[#0369A1] hover:underline"
                >
                  See all in category &rarr;
                </Link>
              </div>
              <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4">
                {matchingProducts.map((product) => (
                  <ProductCard key={product.slug} product={product} />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
