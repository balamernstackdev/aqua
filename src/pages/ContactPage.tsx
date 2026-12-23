import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Building2, Mail, MapPin, Phone } from 'lucide-react';
import { AnimatedWaterWave } from '@/components/AnimatedWaterWave';
import { EnquiryForm } from '@/components/EnquiryForm';
import { JsonLd } from '@/components/JsonLd';
import { siteConfig } from '@/lib/config';
import { usePageMeta } from '@/lib/usePageMeta';

export function ContactDetailsCard() {
  const cardRef = useRef<HTMLDivElement>(null);

  return (
    <div
      ref={cardRef}
      className="relative overflow-hidden rounded-[20px] border border-[#0B4F82]/60 text-white shadow-[0_18px_40px_-20px_rgba(3,27,52,0.58)]"
      style={{
        background:
          'radial-gradient(ellipse at 110% 18%, #07619E, transparent 60%), linear-gradient(130deg, #032952 0%, #031B34 68%, #004B80 100%)',
      }}
    >
      {/* Foreground Contact Content — reserved bottom padding so waves never overlap text or links */}
      <div className="relative z-10 px-6 pt-7 pb-[110px] sm:px-7 sm:pt-8 sm:pb-[132px] lg:pb-[158px]">
        <h2 className="font-display text-[24px] font-bold tracking-tight text-white sm:text-[28px]">
          Get in Touch
        </h2>

        <div className="mt-5 divide-y divide-[#92D7FF]/25">
          {/* Email */}
          <div className="flex items-start gap-3.5 pb-5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] border border-[#77CFFF]/30 bg-white/10 text-[#38E8FF]">
              <Mail className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#A5F3FF]">
                Email
              </p>
              <a
                href={`mailto:${siteConfig.contactEmail}`}
                className="mt-1 inline-block break-all text-[15px] font-bold text-white transition-colors hover:text-[#38E8FF] sm:text-base"
              >
                {siteConfig.contactEmail}
              </a>
            </div>
          </div>

          {/* Registered Office & Factory */}
          <div className="flex items-start gap-3.5 py-5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] border border-[#77CFFF]/30 bg-white/10 text-[#38E8FF]">
              <Building2 className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#A5F3FF]">
                Registered Office &amp; Factory
              </p>
              <address className="mt-1 not-italic text-[14px] leading-relaxed text-[#E1F0FF] sm:text-[15px]">
                <p className="font-bold text-white">{siteConfig.companyName}</p>
                <p className="mt-0.5">{siteConfig.businessAddressLine1}</p>
                <p>{siteConfig.businessAddressLine2}</p>
              </address>
              <a
                href={`https://maps.google.com/?q=${encodeURIComponent(
                  `${siteConfig.companyName}, ${siteConfig.businessAddress}`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex items-center gap-1.5 rounded-[8px] border border-[#99D4F7]/70 bg-white/5 px-3 py-1.5 text-[13px] font-semibold text-white transition-colors hover:border-[#38E8FF] hover:bg-[#00D9FF]/15 hover:text-[#A5F3FF]"
              >
                <MapPin className="h-3.5 w-3.5 text-[#38E8FF]" aria-hidden="true" />
                <span>View on Google Maps</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Phone */}
          <div className="flex items-start gap-3.5 pt-5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] border border-[#77CFFF]/30 bg-white/10 text-[#38E8FF]">
              <Phone className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#A5F3FF]">
                Phone
              </p>
              <div className="mt-1.5 space-y-1.5">
                {siteConfig.contactPhones.map((phone) => (
                  <a
                    key={phone}
                    href={`tel:${phone.replace(/[^\d+]/g, '')}`}
                    className="block text-[16px] font-bold tracking-tight text-white transition-colors hover:text-[#38E8FF] sm:text-[17px]"
                  >
                    {phone}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Programmatic HTML5 Canvas Animated Water Wave anchored at the bottom */}
      <AnimatedWaterWave interactiveContainerRef={cardRef} />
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
