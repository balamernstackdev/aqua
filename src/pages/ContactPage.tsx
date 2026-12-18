import React from 'react';
import { Link } from 'react-router-dom';
import { Building2, Mail, MapPin, Phone } from 'lucide-react';
import { EnquiryForm } from '@/components/EnquiryForm';
import { JsonLd } from '@/components/JsonLd';
import { siteConfig } from '@/lib/config';
import { usePageMeta } from '@/lib/usePageMeta';

export function ContactDetailsCard() {
  return (
    <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-card sm:p-8">
      <div className="divide-y divide-slate-200/80">
        {/* Email */}
        <div className="pb-6">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500">
            Email
          </p>
          <a
            href={`mailto:${siteConfig.contactEmail}`}
            className="mt-2 inline-flex items-center gap-2.5 text-base font-semibold text-slate-950 transition-colors hover:text-[#0369A1] sm:text-lg"
          >
            <Mail className="h-5 w-5 shrink-0 text-[#0369A1]" aria-hidden="true" />
            <span>{siteConfig.contactEmail}</span>
          </a>
        </div>

        {/* Registered Office & Factory */}
        <div className="py-6">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500">
            Registered Office &amp; Factory
          </p>
          <div className="mt-2.5 flex items-start gap-2.5">
            <Building2 className="mt-0.5 h-5 w-5 shrink-0 text-[#0369A1]" aria-hidden="true" />
            <address className="not-italic text-sm leading-relaxed text-slate-700 sm:text-base">
              <p className="font-bold text-slate-950">{siteConfig.companyName}</p>
              <p className="mt-0.5">{siteConfig.businessAddressLine1}</p>
              <p>{siteConfig.businessAddressLine2}</p>
            </address>
          </div>
          <a
            href={`https://maps.google.com/?q=${encodeURIComponent(
              `${siteConfig.companyName}, ${siteConfig.businessAddress}`
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#0369A1] hover:underline"
          >
            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
            <span>View on Google Maps</span>
          </a>
        </div>

        {/* Phone */}
        <div className="pt-6">
          <div className="flex flex-wrap items-center gap-2.5">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500">
              Phone
            </p>
          </div>
          <div className="mt-2.5 space-y-2">
            {siteConfig.contactPhones.map((phone) => (
              <a
                key={phone}
                href={`tel:${phone.replace(/[^\d+]/g, '')}`}
                className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-slate-950 transition-colors hover:text-[#0369A1] sm:text-xl"
              >
                <Phone className="h-5 w-5 shrink-0 text-[#009B1C]" aria-hidden="true" />
                <span>{phone}</span>
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function ContactPage() {
  usePageMeta(
    'Contact Us',
    `Contact ${siteConfig.companyName} (Auro Water) at ${siteConfig.contactEmail} or ${siteConfig.contactPhone}. Located at ${siteConfig.businessAddressShort}.`,
    '/contact'
  );

  const contactJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ContactPage',
    name: 'Contact Us',
    url: `${siteConfig.siteUrl}/contact`,
    mainEntity: {
      '@type': 'Organization',
      name: siteConfig.companyName,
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
    },
  };

  return (
    <section className="mx-auto max-w-[1440px] px-4 pt-1.5 pb-6 sm:px-6 sm:pt-2 sm:pb-10 lg:px-8">
      <JsonLd data={contactJsonLd} />
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 lg:p-8">
        <div className="grid items-start gap-6 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-5">
            <nav aria-label="Breadcrumb" className="mb-2 hidden text-xs text-slate-500 md:block">
              <Link to="/" className="hover:text-[#0369A1]">
                Home
              </Link>
              <span className="mx-2">/</span>
              <span className="font-medium text-slate-900">Contact Us</span>
            </nav>

            <h1 className="font-display text-xl font-bold tracking-tight text-slate-800 sm:text-3xl sm:text-slate-950 lg:text-[2.1rem]">
              Contact Us
            </h1>
            <p className="mt-2 text-xs leading-relaxed text-slate-500 sm:mt-2.5 sm:text-base sm:text-slate-600">
              Reach out to {siteConfig.companyName} for domestic RO systems, commercial purifiers,
              spares, and B2C support.
            </p>

            <div className="mt-6">
              <ContactDetailsCard />
            </div>
          </div>

          <div className="lg:col-span-7">
            <EnquiryForm
              sourcePage="/contact"
              heading="Send Us an Enquiry"
              subheading="Share your requirement or question and our team will get back to you promptly."
            />
          </div>
        </div>
      </div>
    </section>
  );
}
