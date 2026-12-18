import React from 'react';
import { Link } from 'react-router-dom';
import { EnquiryForm } from '@/components/EnquiryForm';
import { JsonLd } from '@/components/JsonLd';
import { siteConfig } from '@/lib/config';
import { usePageMeta } from '@/lib/usePageMeta';

const ENQUIRY_FAQS = [
  {
    question: 'What details help Auro Water recommend the right water purifier or RO plant?',
    answer:
      'Share your raw water source (borewell, municipal, or tanker), approximate daily water usage or LPH capacity, and city/area so we can match compatible systems and pre-treatment stages.',
  },
  {
    question: 'Can I request replacement spares or membrane sizing guidance?',
    answer:
      'Yes. Mention your existing purifier model or filter housing/membrane size (such as 10-inch, 20-inch, 1812, 4040, or 8040) and our team will confirm compatible spares.',
  },
];

export function EnquiryPage() {
  usePageMeta(
    'Get Product Guidance & Enquiry',
    'Request product guidance from Auro Water for domestic RO, commercial plants, softeners, and spares.',
    '/enquiry'
  );

  const enquiryJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'ContactPage',
        name: 'Get Product Guidance from Auro Water',
        url: `${siteConfig.siteUrl}/enquiry`,
      },
      {
        '@type': 'FAQPage',
        mainEntity: ENQUIRY_FAQS.map((f) => ({
          '@type': 'Question',
          name: f.question,
          acceptedAnswer: { '@type': 'Answer', text: f.answer },
        })),
      },
    ],
  };

  return (
    <section className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <JsonLd data={enquiryJsonLd} />
      <div className="water-mesh-bg rounded-2xl border border-slate-200 px-5 py-8 sm:px-8 sm:py-10">
        <div className="mx-auto max-w-4xl">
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

        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          {ENQUIRY_FAQS.map((faq) => (
            <div key={faq.question} className="rounded-2xl border border-slate-200 bg-white p-5">
              <h2 className="font-display text-sm font-bold text-slate-900">{faq.question}</h2>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{faq.answer}</p>
            </div>
          ))}
        </div>
        </div>
      </div>
    </section>
  );
}

export function PolicyPage({ type }: { type: 'privacy' | 'terms' | 'notice' }) {
  const map = {
    privacy: {
      title: 'Privacy Policy',
      path: '/privacy-policy',
      body: 'Information submitted through Auro Water enquiry, checkout, B2B, and account forms is stored in PostgreSQL strictly to fulfill your request and provide product guidance. Update this policy with your legal entity details prior to production launch.',
    },
    terms: {
      title: 'Terms of Use',
      path: '/terms',
      body: 'Exact system sizing, pricing, availability, warranty terms, and installation scope are confirmed directly by Auro Water following your order or enquiry.',
    },
    notice: {
      title: 'Catalogue & Sample Data Notice',
      path: '/catalogue-notice',
      body: 'The catalogue is pre-populated with clearly labelled sample records alongside verified inventory. Administrators can manage all products, variants, categories, and brands from the Admin Console or CSV importer.',
    },
  }[type];

  usePageMeta(map.title, map.body, map.path);

  const pageJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: map.title,
    description: map.body,
    url: `${siteConfig.siteUrl}${map.path}`,
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <JsonLd data={pageJsonLd} />
      <div className="max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <nav aria-label="Breadcrumb" className="mb-4 text-xs text-slate-500">
          <Link to="/" className="hover:text-[#0061FE]">Home</Link>
          <span className="mx-2">/</span>
          <span className="font-medium text-slate-900">{map.title}</span>
        </nav>
        <h1 className="font-display text-3xl font-bold text-slate-950">{map.title}</h1>
        <p className="mt-5 text-sm leading-relaxed text-slate-700">{map.body}</p>
      </div>
    </div>
  );
}
