import React from 'react';
import { Link } from 'react-router-dom';
import { EnquiryForm } from '@/components/EnquiryForm';
import { JsonLd } from '@/components/JsonLd';
import { siteConfig } from '@/lib/config';
import { usePageMeta } from '@/lib/usePageMeta';
import { ContactDetailsCard } from '@/pages/ContactPage';

export function EnquiryPage() {
  usePageMeta(
    'Get Product Guidance & Enquiry',
    'Request product guidance from Auro Water for domestic RO, commercial plants, softeners, and spares.',
    '/enquiry'
  );

  const enquiryJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ContactPage',
    name: 'Get Product Guidance from Auro Water',
    url: `${siteConfig.siteUrl}/enquiry`,
  };

  return (
    <section className="mx-auto max-w-[1440px] px-4 pt-1.5 pb-6 sm:px-6 sm:pt-2 sm:pb-8 lg:px-8">
      <JsonLd data={enquiryJsonLd} />
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 lg:p-8">
        <div className="grid items-start gap-6 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-5">
            <nav aria-label="Breadcrumb" className="mb-2 hidden text-xs text-slate-500 md:block">
              <Link to="/" className="hover:text-[#0369A1]">Home</Link>
              <span className="mx-2">/</span>
              <span className="font-medium text-slate-900">Get Product Guidance</span>
            </nav>
            <h1 className="font-display text-xl font-bold tracking-tight text-slate-800 sm:text-3xl sm:text-slate-950 lg:text-[2.1rem]">
              Get Product Guidance from Auro Water
            </h1>
            <p className="mt-2 text-xs leading-relaxed text-slate-500 sm:mt-2.5 sm:text-base sm:text-slate-600">
              Share your water source, city/area, and daily requirement. Our team will recommend suitable systems or spares.
            </p>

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
