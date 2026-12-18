import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  Droplets,
  Factory,
  Filter,
  GlassWater,
  Home,
  Layers,
  Wrench,
} from 'lucide-react';

interface QuickFilterOption {
  eyebrow: string;
  title: string;
  subtitle: string;
  to: string;
  icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;
  tone: 'blue' | 'green';
}

const QUICK_FILTERS: QuickFilterOption[] = [
  {
    eyebrow: 'Borewell / High TDS',
    title: 'Domestic RO (12–15 LPH)',
    subtitle: 'Wall-mount & under-sink home purifiers',
    to: '/categories/domestic-ro-systems',
    icon: Home,
    tone: 'blue',
  },
  {
    eyebrow: 'Municipal / Low TDS',
    title: 'UV & UF Systems',
    subtitle: 'Retains minerals with microbial protection',
    to: '/products?q=UV',
    icon: Droplets,
    tone: 'green',
  },
  {
    eyebrow: 'Offices & Schools',
    title: 'Commercial (25–500 LPH)',
    subtitle: 'Skid-mounted & stainless steel RO units',
    to: '/categories/commercial-industrial-ro',
    icon: Building2,
    tone: 'blue',
  },
  {
    eyebrow: 'Industrial Plants',
    title: 'High-Flow (1000–8000 LPH)',
    subtitle: 'Multi-membrane automated water plants',
    to: '/products?category=commercial-industrial-ro&q=1000',
    icon: Factory,
    tone: 'green',
  },
  {
    eyebrow: 'Routine Maintenance',
    title: 'Domestic Filters & Pumps',
    subtitle: '10" cartridges, inline sets & SMPS',
    to: '/categories/domestic-spares-filters',
    icon: Wrench,
    tone: 'blue',
  },
  {
    eyebrow: 'Plant Consumables',
    title: '4040 / 8040 Membranes',
    subtitle: 'FRP vessels, dosing & high-pressure parts',
    to: '/categories/industrial-spares-membranes',
    icon: Layers,
    tone: 'green',
  },
  {
    eyebrow: 'Workplaces & Clinics',
    title: 'Water Dispensers & Coolers',
    subtitle: 'Hot, cold & normal SS storage dispensers',
    to: '/categories/water-dispensers',
    icon: GlassWater,
    tone: 'blue',
  },
  {
    eyebrow: 'Not Sure Yet?',
    title: 'Browse Full Catalogue',
    subtitle: 'Search & filter by brand, model or TDS',
    to: '/products',
    icon: Filter,
    tone: 'green',
  },
];

export function HomeQuickFilterStrip() {
  return (
    <section
      id="shop-by-need"
      aria-labelledby="shop-by-need-heading"
      className="scroll-mt-40 mx-auto max-w-[1440px] px-4 py-4 sm:px-6 sm:py-6 lg:px-8"
    >
      <div className="mb-4 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#009B1C]">
            Shop by Water Source &amp; Capacity
          </p>
          <h2
            id="shop-by-need-heading"
            className="mt-1 font-display text-xl font-bold tracking-tight text-[#0F172A] sm:text-2xl"
          >
            Jump Straight to What Fits Your Water
          </h2>
        </div>
        <Link
          to="/products"
          className="inline-flex w-fit items-center gap-1.5 text-xs font-semibold text-[#0369A1] hover:underline sm:text-sm"
        >
          <span>Open full filter view</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>

      <div className="no-scrollbar -mx-1 flex snap-x snap-mandatory gap-3 overflow-x-auto px-1 pb-2 scroll-smooth">
        {QUICK_FILTERS.map((item) => {
          const Icon = item.icon;
          const isBlue = item.tone === 'blue';
          return (
            <Link
              key={item.title}
              to={item.to}
              className="group flex w-[235px] shrink-0 snap-start flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:border-[#0369A1]/45 hover:shadow-md sm:w-[250px]"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex h-9 w-9 items-center justify-center rounded-xl ${
                      isBlue ? 'bg-[#E0F2FE] text-[#0369A1]' : 'bg-[#ECFDF0] text-[#009B1C]'
                    }`}
                  >
                    <Icon className="h-4 w-4" aria-hidden={true} />
                  </span>
                  <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                    {item.eyebrow}
                  </span>
                </div>
                <h3 className="mt-3 font-display text-sm font-bold text-slate-900 group-hover:text-[#0369A1]">
                  {item.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">{item.subtitle}</p>
              </div>
              <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#0369A1]">
                <span>Explore</span>
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
