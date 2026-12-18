import React from 'react';
import { Link } from 'react-router-dom';
import { Building2, ClipboardCheck, Factory, Layers, Wrench } from 'lucide-react';
import { B2BServiceForm } from '@/components/B2BServiceForm';
import { usePageMeta } from '@/lib/usePageMeta';

const SERVICES = [
  {
    icon: Factory,
    title: 'Commercial & Industrial RO Sizing',
    description:
      'Configuration guidance for 100 LPH to 8000 LPH reverse osmosis skids, UF plants, and DM systems.',
  },
  {
    icon: Layers,
    title: 'Bulk Spares & Consumables Supply',
    description:
      'Scheduled bulk supply of 10-inch and 20-inch cartridges, 4040/8040 RO membranes, FRP vessels, and pumps.',
  },
  {
    icon: Wrench,
    title: 'Annual Maintenance Contracts (AMC)',
    description:
      'Planned preventative servicing, filter replacement schedules, and membrane cleaning coordination.',
  },
  {
    icon: ClipboardCheck,
    title: 'Raw Water Pre-Treatment Planning',
    description:
      'Matching multi-grade sand filters, activated carbon vessels, iron removal filters, and softeners.',
  },
  {
    icon: Building2,
    title: 'Dealer & Institutional Procurement',
    description:
      'GST-ready B2B proforma invoicing and Cash on Delivery (COD) checkout options for organizations.',
  },
];

export function B2BPage() {
  usePageMeta(
    'B2B Water Treatment Services & Bulk Procurement',
    'Auro Water B2B services for commercial and industrial RO plants, bulk spares, AMC, and institutional procurement.',
    '/b2b'
  );

  return (
    <>
      <section className="water-mesh-bg border-b border-slate-200">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="mb-3 hidden text-xs text-slate-500 md:block">
            <Link to="/" className="hover:text-[#0369A1]">Home</Link>
            <span className="mx-2">/</span>
            <span className="font-medium text-slate-900">B2B Services</span>
          </nav>
          <span className="inline-flex rounded-full bg-[#ECFDF0] px-3 py-1 text-xs font-semibold text-[#007B16]">
            Commercial, Industrial &amp; Dealer Support
          </span>
          <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
            B2B Water Treatment Services
          </h1>
          <p className="mt-3 max-w-3xl text-base leading-relaxed text-slate-600">
            Dedicated support for factories, institutions, offices, hotels, and water-treatment dealers.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map((svc) => {
            const Icon = svc.icon;
            return (
              <div key={svc.title} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-[#E0F2FE] text-[#0369A1]">
                  <Icon className="h-5 w-5" />
                </div>
                <h2 className="font-display text-lg font-bold text-slate-900">{svc.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{svc.description}</p>
              </div>
            );
          })}
        </div>

        <div className="mt-12 grid gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <h2 className="font-display text-2xl font-bold text-slate-950">Need a B2B Account or Bulk Quote?</h2>
            <p className="text-sm leading-relaxed text-slate-600">
              Create a B2B account to store your company name and GSTIN for faster checkout, or submit a request here.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link to="/auth/signup" className="rounded-lg bg-[#009B1C] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#007B16]">
                Create B2B Account
              </Link>
              <Link to="/products?segment=industrial" className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:border-[#0369A1]">
                Filter Industrial Products
              </Link>
            </div>
          </div>
          <div className="lg:col-span-7">
            <B2BServiceForm />
          </div>
        </div>
      </section>
    </>
  );
}
