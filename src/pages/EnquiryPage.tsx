import React from 'react';
import { Link } from 'react-router-dom';
import { EnquiryForm } from '@/components/EnquiryForm';
import { usePageMeta } from '@/lib/usePageMeta';

export function EnquiryPage() {
  usePageMeta(
    'Get Product Guidance & Enquiry',
    'Request product guidance from Auro Water for domestic RO, commercial plants, softeners, and spares.',
    '/enquiry'
  );

  return (
    <section className="water-mesh-bg border-b border-slate-200">
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="mb-3 text-xs text-slate-500">
          <Link to="/" className="hover:text-[#0061FE]">Home</Link>
          <span className="mx-2">/</span>
          <span className="font-medium text-slate-900">Get Product Guidance</span>
        </nav>
        <h1 className="font-display text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
          Get Product Guidance from Auro Water
        </h1>
        <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
          Share your water source, city/area, and daily requirement. Our team will recommend suitable systems or spares.
        </p>
        <div className="mt-8">
          <EnquiryForm sourcePage="/enquiry" />
        </div>
      </div>
    </section>
  );
}

export function PolicyPage({ type }: { type: 'privacy' | 'terms' | 'notice' }) {
  const map = {
    privacy: {
      title: 'Privacy Policy',
      body: 'Information submitted through Auro Water enquiry, checkout, B2B, and account forms is stored in PostgreSQL strictly to fulfill your request and provide product guidance. Update this policy with your legal entity details prior to production launch.',
    },
    terms: {
      title: 'Terms of Use',
      body: 'Exact system sizing, pricing, availability, warranty terms, and installation scope are confirmed directly by Auro Water following your order or enquiry.',
    },
    notice: {
      title: 'Catalogue & Sample Data Notice',
      body: 'The catalogue is pre-populated with 64 clearly labelled sample records across 8 categories and 8 sample brands. Replace them with verified inventory using the CSV importer documented in README.md.',
    },
  }[type];

  usePageMeta(map.title, map.body);

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <nav aria-label="Breadcrumb" className="mb-4 text-xs text-slate-500">
        <Link to="/" className="hover:text-[#0061FE]">Home</Link>
        <span className="mx-2">/</span>
        <span className="font-medium text-slate-900">{map.title}</span>
      </nav>
      <h1 className="font-display text-3xl font-bold text-slate-950">{map.title}</h1>
      <p className="mt-5 text-sm leading-relaxed text-slate-700">{map.body}</p>
    </div>
  );
}
