import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, MessageSquare, Phone, Shield, Wrench } from 'lucide-react';
import { siteConfig } from '@/lib/config';

interface InstallationSupportProps {
  productName: string;
  productSlug: string;
  warrantyDetails?: string | null;
  serviceDetails?: string | null;
  maintenanceSpecs: Array<{ label: string; value: string }>;
}

export function InstallationSupport({
  productName,
  productSlug,
  warrantyDetails,
  serviceDetails,
  maintenanceSpecs,
}: InstallationSupportProps) {
  return (
    <div className="pdp-tab-enter space-y-5">
      {/* Verified Warranty & Service Cards (only rendered when available) */}
      {(warrantyDetails || serviceDetails) && (
        <div className="grid gap-4 sm:grid-cols-2">
          {serviceDetails && (
            <div className="rounded-2xl border border-[#D6E8F5] bg-[#F5F9FC] p-4 sm:p-5">
              <div className="flex items-center gap-2 text-sm font-bold text-[#0B2038]">
                <Wrench className="h-4 w-4 text-[#007BFF]" aria-hidden="true" />
                <span>Installation &amp; Service</span>
              </div>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[#334155]">
                {serviceDetails}
              </p>
            </div>
          )}

          {warrantyDetails && (
            <div className="rounded-2xl border border-[#D6E8F5] bg-[#F5F9FC] p-4 sm:p-5">
              <div className="flex items-center gap-2 text-sm font-bold text-[#0B2038]">
                <Shield className="h-4 w-4 text-[#16A34A]" aria-hidden="true" />
                <span>Warranty Details</span>
              </div>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[#334155]">
                {warrantyDetails}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Maintenance & Installation Specs from verified product data */}
      {maintenanceSpecs.length > 0 && (
        <div className="overflow-hidden rounded-2xl border border-[#D6E8F5] bg-white">
          <div className="border-b border-[#D6E8F5] bg-[#EAF7FF]/70 px-4 py-2.5 sm:px-5">
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#0056D6]">
              Installation &amp; Maintenance Reference
            </h3>
          </div>
          <dl className="divide-y divide-[#E8F2FA]">
            {maintenanceSpecs.map((item, idx) => (
              <div
                key={item.label}
                className={`grid gap-1 px-4 py-3 text-sm sm:grid-cols-12 sm:gap-4 sm:px-5 ${
                  idx % 2 === 1 ? 'bg-[#F5F9FC]' : 'bg-white'
                }`}
              >
                <dt className="font-semibold text-[#64748B] sm:col-span-5 md:col-span-4">
                  {item.label}
                </dt>
                <dd className="font-semibold text-[#0B2038] sm:col-span-7 md:col-span-8">
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      )}

      {/* Ultra Groups Support & Guidance CTA */}
      <div
        className="rounded-[12px] border border-[#D6E8F5] p-4"
        style={{
          background:
            'linear-gradient(135deg, #FFFFFF 0%, #F5FAFF 58%, #EAF7FF 100%)',
        }}
      >
        <h3 className="font-display text-[16px] font-semibold text-[#0B2038]">
          Need Installation Guidance or Technical Support?
        </h3>
        <p className="pdp-body mt-1.5 text-[#475569]">
          Connect with the {siteConfig.companyName} team to confirm raw water compatibility,
          site plumbing requirements, spare parts, or AMC service support for{' '}
          <span className="font-semibold text-[#0B2038]">{productName}</span>.
        </p>

        <div className="mt-3.5 flex flex-wrap items-center gap-2.5">
          <Link
            to={`/enquiry?product=${encodeURIComponent(productSlug)}`}
            className="inline-flex h-[38px] items-center gap-2 rounded-[10px] bg-gradient-to-r from-[#007BFF] to-[#0056D6] px-4 text-[13px] font-semibold text-white shadow-[0_6px_14px_-8px_rgba(0,86,214,0.55)] transition-all hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007BFF]"
          >
            <MessageSquare className="h-4 w-4" aria-hidden="true" />
            <span>Request Product Guidance</span>
          </Link>

          <a
            href={`tel:${siteConfig.contactPhone.replace(/[^\d+]/g, '')}`}
            className="inline-flex h-[38px] items-center gap-2 rounded-[10px] border border-[#D6E8F5] bg-white px-3.5 text-[13px] font-semibold text-[#0B2038] transition-colors hover:border-[#007BFF] hover:text-[#0056D6]"
          >
            <Phone className="h-4 w-4 text-[#007BFF]" aria-hidden="true" />
            <span>{siteConfig.contactPhone}</span>
          </a>

          <a
            href={`mailto:${siteConfig.contactEmail}`}
            className="inline-flex h-[38px] items-center gap-2 rounded-[10px] border border-[#D6E8F5] bg-white px-3.5 text-[13px] font-semibold text-[#0B2038] transition-colors hover:border-[#007BFF] hover:text-[#0056D6]"
          >
            <Mail className="h-4 w-4 text-[#007BFF]" aria-hidden="true" />
            <span>{siteConfig.contactEmail}</span>
          </a>
        </div>
      </div>
    </div>
  );
}
