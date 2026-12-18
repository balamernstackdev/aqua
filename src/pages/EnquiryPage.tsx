import React from 'react';
import { Link } from 'react-router-dom';
import { EnquiryForm } from '@/components/EnquiryForm';
import { JsonLd } from '@/components/JsonLd';
import { siteConfig } from '@/lib/config';
import { usePageMeta } from '@/lib/usePageMeta';
import { ContactDetailsCard } from '@/pages/ContactPage';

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
    <section className="mx-auto max-w-[1440px] px-4 pt-1.5 pb-6 sm:px-6 sm:pt-2 sm:pb-8 lg:px-8">
      <JsonLd data={enquiryJsonLd} />
      <div className="water-mesh-bg rounded-2xl border border-slate-200 p-5 sm:p-6 lg:p-8">
        <div className="grid items-start gap-6 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-5">
            <nav aria-label="Breadcrumb" className="mb-2 text-xs text-slate-500">
              <Link to="/" className="hover:text-[#0369A1]">Home</Link>
              <span className="mx-2">/</span>
              <span className="font-medium text-slate-900">Get Product Guidance</span>
            </nav>
            <h1 className="font-display text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl lg:text-[2.1rem]">
              Get Product Guidance from Auro Water
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:text-base">
              Share your water source, city/area, and daily requirement. Our team will recommend suitable systems or spares.
            </p>

            <div className="mt-6 space-y-3.5">
              {ENQUIRY_FAQS.map((faq) => (
                <div key={faq.question} className="rounded-2xl border border-slate-200 bg-white/95 p-4 sm:p-5">
                  <h2 className="font-display text-sm font-bold text-slate-900">{faq.question}</h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{faq.answer}</p>
                </div>
              ))}
            </div>

            <div className="mt-6">
              <ContactDetailsCard />
            </div>
          </div>

          <div className="lg:col-span-7">
            <EnquiryForm sourcePage="/enquiry" />
          </div>
        </div>
      </div>
    </section>
  );
}
export { PolicyPage } from '@/pages/InfoPolicyPages';
